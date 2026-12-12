import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Admin from '../models/Admin.js';
import ClientGallery from '../models/ClientGallery.js';
import GalleryAccessLog from '../models/GalleryAccessLog.js';

export async function requireAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

    if (!token) {
      return res.status(401).json({ message: 'Admin authentication required.' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const admin = await Admin.findById(decoded.sub);
    if (!admin) {
      return res.status(401).json({ message: 'Admin account no longer exists.' });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired admin session.' });
  }
}

export async function requireGallerySession(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const { galleryId } = req.params;

    if (!token) {
      return res.status(401).json({ message: 'Private gallery password verification required.' });
    }

    const decoded = jwt.verify(token, env.galleryJwtSecret);
    if (decoded.galleryId !== galleryId) {
      return res.status(403).json({ message: 'Token does not match this gallery.' });
    }

    const gallery = await ClientGallery.findOne({ galleryId }).select('+accessTokenSecret');
    if (!gallery) {
      return res.status(404).json({ message: 'Private gallery not found.' });
    }

    if (gallery.isRevoked) {
      await GalleryAccessLog.create({
        galleryRef: gallery._id,
        galleryId: gallery.galleryId,
        action: 'access_denied',
        ipAddress: req.ip,
        userAgent: req.get('user-agent') || '',
        details: 'Attempted access to revoked gallery',
      }).catch(() => {});
      return res.status(403).json({ message: 'Access to this gallery has been revoked.' });
    }

    if (gallery.expiresAt && new Date(gallery.expiresAt).getTime() < Date.now()) {
      return res.status(410).json({ message: 'This private wedding gallery has expired.' });
    }

    req.gallery = gallery;
    return next();
  } catch {
    return res.status(401).json({ message: 'Gallery session expired. Please re-enter the gallery password.' });
  }
}
