import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PUBLIC_UPLOAD_DIR = path.resolve(__dirname, '../../uploads/public');
export const RUNTIME_UPLOAD_DIR = process.env.VERCEL
  ? '/tmp/rajvadi_public_uploads'
  : PUBLIC_UPLOAD_DIR;
export const PRIVATE_STORAGE_DIR = process.env.VERCEL
  ? '/tmp/rajvadi_private_storage'
  : path.resolve(__dirname, '../../private_storage');

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

function getSafeExtension(originalName = '', mimeType = '') {
  const extFromName = path.extname(originalName).toLowerCase();
  if (/^\.(jpg|jpeg|png|webp|mp4|mov|webm)$/.test(extFromName)) {
    return extFromName;
  }
  if (mimeType === 'image/png') return '.png';
  if (mimeType === 'image/webp') return '.webp';
  if (mimeType === 'video/mp4') return '.mp4';
  if (mimeType === 'video/webm') return '.webm';
  return '.jpg';
}

export async function savePublicMedia(file, folder = 'portfolio') {
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');

  if (isCloudinaryConfigured()) {
    const isVideo = file.mimetype.startsWith('video/');
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `rajvadi-anish-sinh/${safeFolder}`,
          resource_type: isVideo ? 'video' : 'image',
          transformation: isVideo ? undefined : [{ quality: 'auto', fetch_format: 'auto' }],
        },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      storageType: 'cloudinary',
    };
  }

  const targetDir = path.join(RUNTIME_UPLOAD_DIR, safeFolder);
  await ensureDir(targetDir);
  const ext = getSafeExtension(file.originalname, file.mimetype);
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(targetDir, filename);
  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/public/${safeFolder}/${filename}`,
    publicId: `local:${safeFolder}/${filename}`,
    storageType: 'local',
  };
}

/**
 * Stores private client gallery photos outside all public web roots.
 * Never returns a public static URL.
 */
export async function savePrivateGalleryPhoto(file, galleryId) {
  const safeGalleryId = galleryId.replace(/[^a-zA-Z0-9_-]/g, '');

  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `rajvadi-private-galleries/${safeGalleryId}`,
          type: 'authenticated',
          resource_type: 'image',
        },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });

    return {
      storageType: 'cloudinary_authenticated',
      privateKey: result.public_id,
    };
  }

  const galleryDir = path.join(PRIVATE_STORAGE_DIR, safeGalleryId);
  await ensureDir(galleryDir);
  const ext = getSafeExtension(file.originalname, file.mimetype);
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  const fullPath = path.join(galleryDir, filename);
  await fs.writeFile(fullPath, file.buffer);

  return {
    storageType: 'local_private',
    privateKey: path.join(safeGalleryId, filename),
  };
}

export async function readPrivateGalleryPhotoStream(photo) {
  if (photo.storageType === 'cloudinary_authenticated') {
    const signedUrl = cloudinary.url(photo.privateKey, {
      type: 'authenticated',
      sign_url: true,
      secure: true,
      expires_at: Math.floor(Date.now() / 1000) + 120,
    });
    return { kind: 'redirect', url: signedUrl };
  }

  const resolvedPath = path.resolve(PRIVATE_STORAGE_DIR, photo.privateKey);
  if (!resolvedPath.startsWith(PRIVATE_STORAGE_DIR)) {
    throw new Error('Invalid private storage path');
  }

  await fs.access(resolvedPath);
  return { kind: 'file', filePath: resolvedPath };
}

export async function deletePrivateGalleryPhotoFile(photo) {
  if (photo.storageType === 'cloudinary_authenticated') {
    if (isCloudinaryConfigured()) {
      await cloudinary.uploader.destroy(photo.privateKey, {
        type: 'authenticated',
        resource_type: 'image',
      });
    }
    return;
  }

  const resolvedPath = path.resolve(PRIVATE_STORAGE_DIR, photo.privateKey);
  if (resolvedPath.startsWith(PRIVATE_STORAGE_DIR)) {
    await fs.unlink(resolvedPath).catch(() => {});
  }
}
