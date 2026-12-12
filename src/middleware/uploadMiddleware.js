import multer from 'multer';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_MEDIA_TYPES = new Set([
  ...ALLOWED_IMAGE_TYPES,
  'video/mp4',
  'video/quicktime',
  'video/webm',
]);

export const uploadPublicMedia = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max for public image/video upload
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MEDIA_TYPES.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Unsupported file format. Allowed: JPG, PNG, WEBP, MP4, MOV, WEBM.'));
  },
});

export const uploadPrivateGalleryImages = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB per wedding photograph
    files: 30,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Only JPG, PNG, and WEBP images are allowed in private client galleries.'));
  },
});
