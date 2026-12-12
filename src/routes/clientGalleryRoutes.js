import { Router } from 'express';
import {
  getGalleryMeta,
  unlockGallery,
  listGalleryPhotos,
  servePrivateMedia,
  downloadBatchZip,
} from '../controllers/clientGalleryController.js';
import { requireGallerySession } from '../middleware/authMiddleware.js';
import { galleryAuthLimiter, galleryMediaLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.get('/:galleryId/meta', getGalleryMeta);
router.post('/:galleryId/unlock', galleryAuthLimiter, unlockGallery);
router.get('/:galleryId/photos', requireGallerySession, listGalleryPhotos);
router.get('/:galleryId/media/:photoId', galleryMediaLimiter, servePrivateMedia);
router.post('/:galleryId/download-batch', requireGallerySession, downloadBatchZip);

export default router;
