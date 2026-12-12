import jwt from 'jsonwebtoken';
import archiver from 'archiver';
import fs from 'fs';
import { z } from 'zod';
import env from '../config/env.js';
import ClientGallery from '../models/ClientGallery.js';
import GalleryPhoto from '../models/GalleryPhoto.js';
import GalleryAccessLog from '../models/GalleryAccessLog.js';
import { signPrivateMediaToken, verifyPrivateMediaToken } from '../utils/mediaSigner.js';
import { readPrivateGalleryPhotoStream } from '../services/storageService.js';

const unlockSchema = z.object({
  password: z.string().min(1, 'Gallery password is required'),
});

const batchDownloadSchema = z.object({
  photoIds: z.array(z.string().min(1)).min(1, 'Select at least one photo').max(50, 'Maximum 50 photos per batch'),
});

function setNoIndexHeaders(res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
}

export async function getGalleryMeta(req, res, next) {
  try {
    setNoIndexHeaders(res);
    const gallery = await ClientGallery.findOne({ galleryId: req.params.galleryId }).lean();
    if (!gallery) {
      return res.status(404).json({ message: 'Private wedding gallery not found.' });
    }

    const isExpired = Boolean(gallery.expiresAt && new Date(gallery.expiresAt).getTime() < Date.now());

    return res.json({
      gallery: {
        galleryId: gallery.galleryId,
        weddingEventName: gallery.weddingEventName,
        coupleNames: gallery.coupleNames,
        weddingLocation: gallery.weddingLocation,
        eventDate: gallery.eventDate,
        welcomeNote: gallery.welcomeNote,
        isRevoked: gallery.isRevoked,
        isExpired,
        expiresAt: gallery.expiresAt,
        photoCount: gallery.photoCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function unlockGallery(req, res, next) {
  try {
    setNoIndexHeaders(res);
    const { password } = unlockSchema.parse(req.body);
    const gallery = await ClientGallery.findOne({ galleryId: req.params.galleryId }).select(
      '+passwordHash +accessTokenSecret'
    );

    if (!gallery) {
      return res.status(404).json({ message: 'Private wedding gallery not found.' });
    }

    if (gallery.isRevoked) {
      await GalleryAccessLog.create({
        galleryRef: gallery._id,
        galleryId: gallery.galleryId,
        action: 'access_denied',
        ipAddress: req.ip,
        userAgent: req.get('user-agent') || '',
        details: 'Gallery revoked',
      });
      return res.status(403).json({ message: 'Access to this gallery has been revoked by the studio.' });
    }

    if (gallery.expiresAt && new Date(gallery.expiresAt).getTime() < Date.now()) {
      return res.status(410).json({ message: 'This private wedding gallery has expired.' });
    }

    const isValid = await gallery.comparePassword(password);
    if (!isValid) {
      await GalleryAccessLog.create({
        galleryRef: gallery._id,
        galleryId: gallery.galleryId,
        action: 'login_failed',
        ipAddress: req.ip,
        userAgent: req.get('user-agent') || '',
      });
      return res.status(401).json({ message: 'Incorrect gallery password.' });
    }

    const token = jwt.sign(
      {
        galleryId: gallery.galleryId,
        galleryRef: gallery._id.toString(),
      },
      env.galleryJwtSecret,
      { expiresIn: '6h' }
    );

    await GalleryAccessLog.create({
      galleryRef: gallery._id,
      galleryId: gallery.galleryId,
      action: 'login_success',
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || '',
    });

    return res.json({
      token,
      gallery: {
        galleryId: gallery.galleryId,
        weddingEventName: gallery.weddingEventName,
        coupleNames: gallery.coupleNames,
        weddingLocation: gallery.weddingLocation,
        eventDate: gallery.eventDate,
        welcomeNote: gallery.welcomeNote,
        allowDownload: gallery.allowDownload,
        allowBatchDownload: gallery.allowBatchDownload,
        expiresAt: gallery.expiresAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listGalleryPhotos(req, res, next) {
  try {
    setNoIndexHeaders(res);
    const gallery = req.gallery;
    const filter = { galleryRef: gallery._id };
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }

    const photos = await GalleryPhoto.find(filter)
      .sort({ category: 1, displayOrder: 1, createdAt: 1 })
      .lean();

    await GalleryAccessLog.create({
      galleryRef: gallery._id,
      galleryId: gallery.galleryId,
      action: 'view_gallery',
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || '',
      details: `Category: ${req.query.category || 'All'}`,
    });

    const signedPhotos = photos.map((photo) => {
      const viewSig = signPrivateMediaToken({
        galleryId: gallery.galleryId,
        photoId: photo._id.toString(),
        action: 'view',
        gallerySecret: gallery.accessTokenSecret,
      });

      const downloadSig = gallery.allowDownload
        ? signPrivateMediaToken({
            galleryId: gallery.galleryId,
            photoId: photo._id.toString(),
            action: 'download',
            gallerySecret: gallery.accessTokenSecret,
          })
        : null;

      return {
        _id: photo._id,
        category: photo.category,
        caption: photo.caption,
        originalFilename: photo.originalFilename,
        signedViewUrl: `/api/client-gallery/${gallery.galleryId}/media/${photo._id}?${viewSig.queryString}`,
        signedDownloadUrl: downloadSig
          ? `/api/client-gallery/${gallery.galleryId}/media/${photo._id}?${downloadSig.queryString}`
          : null,
        urlExpiresAt: viewSig.expiresAt,
      };
    });

    res.json({
      gallery: {
        galleryId: gallery.galleryId,
        weddingEventName: gallery.weddingEventName,
        coupleNames: gallery.coupleNames,
        weddingLocation: gallery.weddingLocation,
        eventDate: gallery.eventDate,
        welcomeNote: gallery.welcomeNote,
        allowDownload: gallery.allowDownload,
        allowBatchDownload: gallery.allowBatchDownload,
        expiresAt: gallery.expiresAt,
      },
      photos: signedPhotos,
    });
  } catch (err) {
    next(err);
  }
}

export async function servePrivateMedia(req, res, next) {
  try {
    setNoIndexHeaders(res);
    const { galleryId, photoId } = req.params;
    const { exp, act = 'view', sig } = req.query;
    const action = act === 'download' ? 'download' : 'view';

    const gallery = await ClientGallery.findOne({ galleryId }).select('+accessTokenSecret');
    if (!gallery) {
      return res.status(404).json({ message: 'Gallery not found.' });
    }
    if (gallery.isRevoked) {
      return res.status(403).json({ message: 'Gallery access has been revoked.' });
    }
    if (gallery.expiresAt && new Date(gallery.expiresAt).getTime() < Date.now()) {
      return res.status(410).json({ message: 'Gallery has expired.' });
    }

    if (action === 'download' && !gallery.allowDownload) {
      return res.status(403).json({ message: 'Downloads are disabled for this gallery by the administrator.' });
    }

    const check = verifyPrivateMediaToken({
      galleryId,
      photoId,
      action,
      exp,
      sig,
      gallerySecret: gallery.accessTokenSecret,
    });

    if (!check.valid) {
      return res.status(403).json({ message: check.reason });
    }

    const photo = await GalleryPhoto.findOne({ _id: photoId, galleryRef: gallery._id });
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found in this gallery.' });
    }

    if (action === 'download') {
      await GalleryAccessLog.create({
        galleryRef: gallery._id,
        galleryId: gallery.galleryId,
        action: 'download_photo',
        photoId: photo._id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent') || '',
      }).catch(() => {});
    }

    const source = await readPrivateGalleryPhotoStream(photo);
    if (source.kind === 'redirect') {
      return res.redirect(source.url);
    }

    res.setHeader('Content-Type', photo.mimeType || 'image/jpeg');
    if (action === 'download') {
      const safeName = photo.originalFilename.replace(/[^a-zA-Z0-9._-]/g, '_');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    } else {
      res.setHeader('Content-Disposition', 'inline');
    }

    return fs.createReadStream(source.filePath).pipe(res);
  } catch (err) {
    return next(err);
  }
}

export async function downloadBatchZip(req, res, next) {
  try {
    setNoIndexHeaders(res);
    const gallery = req.gallery;

    if (!gallery.allowDownload || !gallery.allowBatchDownload) {
      return res.status(403).json({ message: 'Batch downloads are disabled for this gallery.' });
    }

    const { photoIds } = batchDownloadSchema.parse(req.body);
    const photos = await GalleryPhoto.find({
      _id: { $in: photoIds },
      galleryRef: gallery._id,
    });

    if (!photos.length) {
      return res.status(404).json({ message: 'No matching photos found for download.' });
    }

    await GalleryAccessLog.create({
      galleryRef: gallery._id,
      galleryId: gallery.galleryId,
      action: 'download_batch',
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || '',
      details: `${photos.length} photos`,
    });

    const safeCouple = gallery.coupleNames.replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${safeCouple}-wedding-photos.zip"`);

    const archive = archiver('zip', { zlib: { level: 6 } });
    archive.on('error', (err) => next(err));
    archive.pipe(res);

    for (const photo of photos) {
      const source = await readPrivateGalleryPhotoStream(photo);
      const entryName = `${photo.category}/${photo.originalFilename}`;
      if (source.kind === 'file') {
        archive.file(source.filePath, { name: entryName });
      }
    }

    await archive.finalize();
    return undefined;
  } catch (err) {
    return next(err);
  }
}
