const multer = require('multer');
const path = require('path');
const fs = require('fs');

let uploadDir;
if (process.env.VERCEL) {
  uploadDir = '/tmp/uploads';
} else {
  uploadDir = path.join(__dirname, '..', 'public', 'uploads');
}
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safe = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, safe);
  }
});

const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];
const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('Unsupported file type'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 100 }
});

module.exports = { upload, uploadDir };