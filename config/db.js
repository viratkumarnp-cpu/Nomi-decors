const TURSO_URL = process.env.TURSO_DATABASE_URL || '';
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN || '';

let baseUrl = TURSO_URL;
if (baseUrl.startsWith('libsql://')) baseUrl = baseUrl.replace('libsql://', 'https://');
baseUrl = baseUrl.replace(/\/$/, '');
const PIPELINE_URL = baseUrl ? baseUrl + '/v2/pipeline' : null;

const useTurso = !!PIPELINE_URL && !!TURSO_TOKEN;

async function tursoExecute(sql, args = []) {
  const body = {
    requests: [
      { type: 'execute', stmt: { sql, args: args.map(a => ({ type: inferType(a), value: String(a) })) } },
      { type: 'close' }
    ]
  };
  const res = await fetch(PIPELINE_URL, {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + TURSO_TOKEN,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error('Turso HTTP ' + res.status + ': ' + text);
  }
  const data = await res.json();
  const result = data.results && data.results[0] && data.results[0].response && data.results[0].response.result;
  if (!result) {
    const err = data.results && data.results[0] && data.results[0].error;
    if (err) throw new Error('Turso error: ' + JSON.stringify(err));
    return { rows: [], rowsAffected: 0, lastInsertRowid: 0 };
  }
  const cols = result.cols || [];
  const rows = (result.rows || []).map(row => {
    const obj = {};
    row.forEach((cell, i) => {
      const name = cols[i] && cols[i].name ? cols[i].name : ('col' + i);
      obj[name] = cellValue(cell);
    });
    return obj;
  });
  return {
    rows,
    rowsAffected: result.affected_row_count || 0,
    lastInsertRowid: result.last_insert_rowid ? Number(result.last_insert_rowid) : 0
  };
}

function inferType(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') {
    if (Number.isInteger(v)) return 'integer';
    return 'float';
  }
  if (typeof v === 'boolean') return 'integer';
  return 'text';
}

function cellValue(cell) {
  if (!cell) return null;
  if (cell.type === 'null') return null;
  if (cell.type === 'integer') return Number(cell.value);
  if (cell.type === 'float') return Number(cell.value);
  return cell.value;
}

// Local fallback using node:sqlite
let localDb = null;
function getLocalDb() {
  if (localDb) return localDb;
  const { DatabaseSync } = require('node:sqlite');
  const fs = require('fs');
  const path = require('path');
  const dbPath = process.env.DB_PATH || './data/nomi.db';
  const resolved = path.resolve(__dirname, '..', dbPath.replace(/^\.\//, ''));
  const dir = path.dirname(resolved);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  localDb = new DatabaseSync(resolved);
  localDb.exec('PRAGMA journal_mode = WAL;');
  return localDb;
}

function localExecute(sql, args = []) {
  const db = getLocalDb();
  const isSelect = /^\s*(SELECT|PRAGMA)/i.test(sql);
  if (isSelect) {
    const stmt = db.prepare(sql);
    const rows = stmt.all(...args);
    return { rows, rowsAffected: 0, lastInsertRowid: 0 };
  } else {
    const stmt = db.prepare(sql);
    const info = stmt.run(...args);
    return { rows: [], rowsAffected: info.changes, lastInsertRowid: Number(info.lastInsertRowid) };
  }
}

async function execute(sql, args = []) {
  if (useTurso) {
    return await tursoExecute(sql, args);
  }
  return localExecute(sql, args);
}

async function initSchema() {
  const stmts = [
    `CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '', price REAL NOT NULL, category TEXT DEFAULT 'General', image TEXT DEFAULT '', images TEXT DEFAULT '[]', stock INTEGER NOT NULL DEFAULT 0, featured INTEGER NOT NULL DEFAULT 0, visible INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`
  ];
  for (const s of stmts) {
    await execute(s, []);
  }
}

async function initSchema() {
  const stmts = [
    `CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '', price REAL NOT NULL, category TEXT DEFAULT 'General', image TEXT DEFAULT '', images TEXT DEFAULT '[]', stock INTEGER NOT NULL DEFAULT 0, featured INTEGER NOT NULL DEFAULT 0, visible INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`
  ];
  for (const s of stmts) {
    await execute(s, []);
  }
}

async function all(sql, args = []) {
  const res = await execute(sql, args);
  return res.rows;
}
async function get(sql, args = []) {
  const res = await execute(sql, args);
  return res.rows[0] || null;
}
async function run(sql, args = []) {
  const res = await execute(sql, args);
  return { changes: res.rowsAffected, lastInsertRowid: res.lastInsertRowid };
}

// initSchema called by server.js

module.exports = { all, get, run, initSchema };