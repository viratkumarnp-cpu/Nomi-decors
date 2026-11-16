require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const { all, get, run, initSchema } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static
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

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Bad request' });
});

// Startup promise
const ready = (async () => {
  console.log('Starting initSchema...');
  await initSchema();
  console.log('initSchema done');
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

if (require.main === module) {
  ready.then(() => {
    app.listen(PORT, () => {
      console.log(`Nomi Decors running at http://localhost:${PORT}`);
    });
  }).catch(e => { console.error('Startup error:', e); process.exit(1); });
}

module.exports = app;
module.exports.ready = ready;