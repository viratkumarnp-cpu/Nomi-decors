const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const { all, get, run, initSchema } = require('./config/db');
// Load env only in development
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static uploads dir
let uploadDir;
if (process.env.VERCEL) {
  uploadDir = '/tmp/uploads';
} else {
  uploadDir = path.join(__dirname, 'public', 'uploads');
}
const fs = require('fs');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
// Static
app.use('/uploads', express.static(uploadDir));
app.use(express.static(path.join(__dirname, 'public')));

// Config endpoint
app.get('/api/config', (_req, res) => {
  res.json({ instagramUsername: process.env.INSTAGRAM_USERNAME || 'nomidecors' });
});

// Routes
app.use('/api/products', require('./routes/products'));
app.use('/api/admin', require('./routes/admin'));

// Admin panel page
app.get('/adminpanel', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'adminpanel', 'index.html'));
});
app.get('/adminpanel/*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'adminpanel', 'index.html'));
});

// Catch-all for SPA to handle /product/ID
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Bad request' });
});

// Async init
const ready = (async () => {
  await initSchema();
  const row = await get('SELECT COUNT(*) AS c FROM admins');
  const count = row ? row.c : 0;
  if (count === 0) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const hash = bcrypt.hashSync(password, 10);
    await run('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [username, hash]);
    console.log(`Seeded admin user: ${username}`);
  }
})();

module.exports = async (req, res) => {
  try {
    await ready;
    app(req, res);
  } catch (e) {
    console.error('Handler error:', e && e.message);
    if (!res.headersSent) res.status(500).send('Error: ' + (e && e.message));
  }
};

if (require.main === module) {
  ready.then(() => {
    app.listen(PORT, () => {
      console.log(`Steady Store running at http://localhost:${PORT}`);
    });
  }).catch(e => { console.error('Startup error:', e); process.exit(1); });
}