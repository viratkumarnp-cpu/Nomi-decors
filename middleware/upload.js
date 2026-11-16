const multer = require('multer');
let cloudinary = null;
function getCloudinary() {
  if (cloudinary) return cloudinary;
  try { cloudinary = require('cloudinary').v2; } catch (e) { cloudinary = null; }
  if (cloudinary) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });
  }
  return cloudinary;
}

// Configure Cloudinary from env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Memory storage; files uploaded to Cloudinary in routes
const storage = multer.memoryStorage();

const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];
const fileFilter = (_req, file, cb) => {
  const ext = (file.originalname || '').toLowerCase().slice(file.originalname.lastIndexOf('.'));
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('Unsupported file type'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 100 }
});

async function uploadToCloudinary(file) {
  // Fallback to local storage if Cloudinary not configured
  const cld = getCloudinary();
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET || !cld) {
    const fs = require('fs');
    const path = require('path');
    let dir;
    if (process.env.VERCEL) {
      dir = '/tmp/uploads';
    } else {
      dir = path.join(__dirname, '..', 'public', 'uploads');
    }
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const ext = (file.originalname || '').slice(file.originalname.lastIndexOf('.'));
    const filename = Date.now() + '-' + Math.round(Math.random() * 1e9) + (ext || '');
    const filepath = path.join(dir, filename);
    fs.writeFileSync(filepath, file.buffer);
    return '/uploads/' + filename;
  }
  return new Promise((resolve, reject) => {
    const stream = cld.uploader.upload_stream(
      { folder: 'nomi-decors', resource_type: 'image' },
      (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });
}

// Export uploadDir for static serving
let uploadDir;
if (process.env.VERCEL) {
  uploadDir = '/tmp/uploads';
} else {
  const path = require('path');
  uploadDir = path.join(__dirname, '..', 'public', 'uploads');
}
if (!require('fs').existsSync(uploadDir)) require('fs').mkdirSync(uploadDir, { recursive: true });

module.exports = { upload, uploadToCloudinary, uploadDir };