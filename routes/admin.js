const express = require('express');
const bcrypt = require('bcrypt');
const { db } = require('../config/db');
const { requireAdmin, signToken, setAuthCookie, clearAuthCookie, getToken, verifyToken } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
    const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
    if (!admin) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, admin.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken({ admin: true, id: admin.id, username: admin.username });
    setAuthCookie(res, token);
    res.json({ success: true, username: admin.username });
  } catch (e) {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true });
});

router.get('/me', (req, res) => {
  const token = getToken(req);
  const decoded = token ? verifyToken(token) : null;
  if (decoded && decoded.admin === true) {
    return res.json({ authenticated: true, username: decoded.username });
  }
  res.json({ authenticated: false });
});

// Stats
router.get('/stats', requireAdmin, (_req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
    const visible = db.prepare('SELECT COUNT(*) AS c FROM products WHERE visible = 1').get().c;
    const hidden = db.prepare('SELECT COUNT(*) AS c FROM products WHERE visible = 0').get().c;
    const featured = db.prepare('SELECT COUNT(*) AS c FROM products WHERE featured = 1').get().c;
    res.json({ total, visible, hidden, featured });
  } catch (e) {
    res.status(500).json({ error: 'Failed to load stats' });
  }
});

// List all products
router.get('/products', requireAdmin, (_req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
    res.json(rows.map(normalize));
  } catch (e) {
    res.status(500).json({ error: 'Failed to load products' });
  }
});

// Create product
router.post('/products', requireAdmin, upload.array('images', 100), (req, res) => {
  try {
    const { name, description, price, category, stock, featured, visible, image: imageUrl } = req.body;
    const v = validateProduct({ name, price });
    if (v) return res.status(400).json({ error: v });
    let adjPrice = Number(price);
    if (adjPrice > 0 && adjPrice % 10 === 0) adjPrice = adjPrice - 1;
    const files = req.files || [];
    let images = [];
    if (files.length) images = files.map(f => '/uploads/' + f.filename);
    else if (imageUrl && String(imageUrl).trim() !== '') images = [String(imageUrl).trim()];
    const image = images[0] || '';
    const stmt = db.prepare(`INSERT INTO products (name, description, price, category, image, images, stock, featured, visible, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`);
    const info = stmt.run(
      String(name).trim(),
      String(description || '').trim(),
      adjPrice,
      String(category || 'General').trim() || 'General',
      image,
      JSON.stringify(images),
      parseInt(stock, 10) || 0,
      featured === 'true' || featured === '1' || featured === true ? 1 : 0,
      visible === 'false' || visible === '0' ? 0 : 1
    );
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(normalize(row));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Update product
router.put('/products/:id', requireAdmin, upload.array('images', 100), (req, res) => {
  try {
    const id = req.params.id;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    const { name, description, price, category, stock, featured, visible, image: imageUrl } = req.body;
    if (name !== undefined && !String(name).trim()) return res.status(400).json({ error: 'Name required' });
    if (price !== undefined && (isNaN(Number(price)) || Number(price) < 0)) return res.status(400).json({ error: 'Invalid price' });

    const newName = name !== undefined ? String(name).trim() : existing.name;
    const newDesc = description !== undefined ? String(description).trim() : existing.description;
    let newPrice = price !== undefined ? Number(price) : existing.price;
    if (price !== undefined && newPrice > 0 && newPrice % 10 === 0) newPrice = newPrice - 1;
    const newCat = category !== undefined ? (String(category).trim() || 'General') : existing.category;

    // Images
    const files = req.files || [];
    let newImages;
    if (files.length) {
      newImages = files.map(f => '/uploads/' + f.filename);
    } else if (imageUrl !== undefined && String(imageUrl).trim() !== '') {
      newImages = [String(imageUrl).trim()];
    } else {
      try { newImages = JSON.parse(existing.images || '[]'); } catch { newImages = existing.image ? [existing.image] : []; }
    }
    if (!Array.isArray(newImages)) newImages = [];
    const newImage = newImages[0] || existing.image || '';

    const newStock = stock !== undefined ? (parseInt(stock, 10) || 0) : existing.stock;
    const newFeatured = featured !== undefined ? (featured === 'true' || featured === '1' || featured === true ? 1 : 0) : existing.featured;
    const newVisible = visible !== undefined ? (visible === 'false' || visible === '0' ? 0 : 1) : existing.visible;

    db.prepare(`UPDATE products SET name=?, description=?, price=?, category=?, image=?, images=?, stock=?, featured=?, visible=?, updated_at=datetime('now') WHERE id=?`)
      .run(newName, newDesc, newPrice, newCat, newImage, JSON.stringify(newImages), newStock, newFeatured, newVisible, id);
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json(normalize(row));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product
router.delete('/products/:id', requireAdmin, (req, res) => {
  try {
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

function validateProduct({ name, price }) {
  if (!name || !String(name).trim()) return 'Product name is required';
  if (price === undefined || price === '' || isNaN(Number(price)) || Number(price) < 0) return 'Valid price is required';
  return null;
}

function normalize(p) {
  let images = [];
  try { images = JSON.parse(p.images || '[]'); } catch { images = []; }
  if (!images.length && p.image) images = [p.image];
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
    image: images[0] || p.image || '',
    images,
    stock: p.stock,
    featured: !!p.featured,
    visible: !!p.visible,
    createdAt: p.created_at,
    updatedAt: p.updated_at
  };
}

module.exports = router;