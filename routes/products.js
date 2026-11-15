const express = require('express');
const { db } = require('../config/db');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { category, search, featured } = req.query;
    let sql = 'SELECT * FROM products WHERE visible = 1';
    const params = [];
    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q);
    }
    if (featured === '1') {
      sql += ' AND featured = 1';
    }
    sql += ' ORDER BY featured DESC, created_at DESC';
    const rows = db.prepare(sql).all(...params);
    res.json(rows.map(normalize));
  } catch (e) {
    res.status(500).json({ error: 'Failed to load products' });
  }
});

router.get('/categories', (_req, res) => {
  try {
    const rows = db.prepare("SELECT DISTINCT category FROM products WHERE visible = 1 ORDER BY category").all();
    res.json(rows.map(r => r.category));
  } catch (e) {
    res.status(500).json({ error: 'Failed to load categories' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM products WHERE id = ? AND visible = 1').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(normalize(row));
  } catch (e) {
    res.status(500).json({ error: 'Failed to load product' });
  }
});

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