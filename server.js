require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const { db } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Seed admin if none exists
(function seedAdmin() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM admins').get().c;
  if (count === 0) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const hash = bcrypt.hashSync(password, 10);
    db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(username, hash);
    console.log(`Seeded admin user: ${username}`);
  }
})();

// (Demo products removed; admin adds products manually.)

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 8
  }
}));

const { uploadDir } = require('./middleware/upload');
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
app.get('/adminpanel/{*path}', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'adminpanel', 'index.html'));
});

// SPA-ish fallback for root
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Bad request' });
});

// Export app for serverless platforms (e.g. Vercel)
module.exports = app;

// Only listen when run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Nomi Decors running at http://localhost:${PORT}`);
  });
}