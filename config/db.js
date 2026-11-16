const { createClient } = require('@libsql/client/web');

let url = process.env.TURSO_DATABASE_URL || 'file:./data/nomi.db';
const authToken = process.env.TURSO_AUTH_TOKEN;
if (url.startsWith('libsql://')) {
  url = url.replace('libsql://', 'https://');
}
console.log('DB URL present:', !!process.env.TURSO_DATABASE_URL, 'token present:', !!process.env.TURSO_AUTH_TOKEN, 'url:', url);

const client = createClient({ url, authToken });

async function initSchema() {
  console.log('executing admins table...');
  await client.execute(`CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
  console.log('admins table done');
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
  console.log('products table done');
}

initSchema().then(() => console.log('initSchema SUCCESS')).catch(e => console.error('initSchema ERROR:', e && e.message));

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