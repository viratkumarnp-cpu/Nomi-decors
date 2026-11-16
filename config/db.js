const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

let dbPath = process.env.DB_PATH || './data/nomi.db';
// Vercel serverless: use ephemeral /tmp for writable storage
if (process.env.VERCEL) {
  dbPath = '/tmp/nomi.db';
}
const resolved = path.resolve(__dirname, '..', dbPath.replace(/^\.\//, ''));
const dir = path.dirname(resolved);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new DatabaseSync(resolved);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      price REAL NOT NULL,
      category TEXT DEFAULT 'General',
      image TEXT DEFAULT '',
      images TEXT DEFAULT '[]',
      stock INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      visible INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Migrate: add images column if missing
  try {
    const cols = db.prepare("PRAGMA table_info(products)").all().map(c => c.name);
    if (!cols.includes('images')) {
      db.exec("ALTER TABLE products ADD COLUMN images TEXT DEFAULT '[]'");
    }
  } catch (e) {}
}

initSchema();

// Sync helpers wrapping sync db in async for route compatibility
async function all(sql, args = []) {
  const stmt = db.prepare(sql);
  return stmt.all(...args);
}
async function get(sql, args = []) {
  const stmt = db.prepare(sql);
  return stmt.get(...args) || null;
}
async function run(sql, args = []) {
  const stmt = db.prepare(sql);
  const info = stmt.run(...args);
  return { changes: info.changes, lastInsertRowid: Number(info.lastInsertRowid) };
}

module.exports = { db, all, get, run, initSchema };