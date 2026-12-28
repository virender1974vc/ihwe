const path = require("path");

const ALLOWED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const ALLOWED_DOC_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf", ".doc", ".docx", ".xls", ".xlsx"]);

const createSafeFileFilter = (allowedExts = ALLOWED_DOC_EXTS) => (_req, file, cb) => {
  const ext = path.extname(String(file.originalname || "")).toLowerCase();
  const mime = String(file.mimetype || "").toLowerCase();
  if (!allowedExts.has(ext) || mime.includes("html") || mime.includes("svg") || mime.includes("javascript")) {
    return cb(new Error(`Unsupported or unsafe file type: ${ext || mime}`), false);
  }
  cb(null, true);
};

module.exports = {
  ALLOWED_IMAGE_EXTS,
  ALLOWED_DOC_EXTS,
  createSafeFileFilter,
  DEFAULT_UPLOAD_LIMITS: { fileSize: 10 * 1024 * 1024 },
};
