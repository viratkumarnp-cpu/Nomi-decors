const { createClient } = require('@libsql/client/web');

let url = process.env.TURSO_DATABASE_URL || 'file:./data/nomi.db';
// Convert libsql:// to https:// for web client compatibility
if (url.startsWith('libsql://')) {
  url = url.replace('libsql://', 'https://');
}
const authToken = process.env.TURSO_AUTH_TOKEN;
console.log('DB URL present:', !!process.env.TURSO_DATABASE_URL, 'token present:', !!process.env.TURSO_AUTH_TOKEN);

const client = createClient({ url, authToken });

async function initSchema() {
  await client.execute(`CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
  await client.execute(`CREATE TABLE IF NOT EXISTS products (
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
  )`);
}

// Run schema init (best-effort, non-blocking for module load)
initSchema().catch(e => console.error('Schema init error:', e));

async function all(sql, args = []) {
  const res = await client.execute({ sql, args });
  return res.rows;
}
async function get(sql, args = []) {
  const res = await client.execute({ sql, args });
  return res.rows[0] || null;
}
async function run(sql, args = []) {
  const res = await client.execute({ sql, args });
  return { changes: res.rowsAffected, lastInsertRowid: Number(res.lastInsertRowid) };
}

module.exports = { client, all, get, run, initSchema };