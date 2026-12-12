import { Router } from 'express';
import {
  getSiteData,
  getServices,
  getServiceBySlug,
  getPortfolio,
  getWeddingStories,
  getWeddingStoryBySlug,
  getVideos,
  getVideoBySlug,
  getAlbums,
  submitEnquiry,
} from '../controllers/publicController.js';
import { enquiryLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.get('/site-data', getSiteData);
router.get('/services', getServices);
router.get('/services/:slug', getServiceBySlug);
router.get('/portfolio', getPortfolio);
router.get('/stories', getWeddingStories);
router.get('/stories/:slug', getWeddingStoryBySlug);
router.get('/films', getVideos);
router.get('/films/:slug', getVideoBySlug);
router.get('/albums', getAlbums);
router.post('/enquiries', enquiryLimiter, submitEnquiry);

export default router;
