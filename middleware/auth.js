const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'nomi_admin';
const JWT_SECRET = process.env.SESSION_SECRET || 'dev-secret';

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
}

function verifyToken(token) {
  try { return jwt.verify(token, JWT_SECRET); }
  catch { return null; }
}

function getToken(req) {
  const cookies = req.cookies || {};
  if (cookies[COOKIE_NAME]) return cookies[COOKIE_NAME];
  // fallback parse
  const raw = req.headers.cookie || '';
  const match = raw.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE_NAME + '='));
  if (match) return decodeURIComponent(match.split('=').slice(1).join('='));
  return null;
}

function requireAdmin(req, res, next) {
  const token = getToken(req);
  const decoded = token ? verifyToken(token) : null;
  if (decoded && decoded.admin === true) {
    req.admin = decoded;
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
}

function setAuthCookie(res, token) {
  const secure = process.env.NODE_ENV === 'production';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 8,
    path: '/'
  });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

module.exports = { requireAdmin, signToken, verifyToken, getToken, setAuthCookie, clearAuthCookie, COOKIE_NAME };