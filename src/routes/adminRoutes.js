import { Router } from 'express';
import {
  adminLogin,
  getAdminProfile,
  changeAdminPassword,
  getOverviewStats,
  uploadMediaFile,
  listEnquiries,
  updateEnquiry,
  convertEnquiryToBooking,
  listBookings,
  updateBooking,
  listPortfolioAdmin,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  listStoriesAdmin,
  createStory,
  updateStory,
  deleteStory,
  listVideosAdmin,
  createVideo,
  updateVideo,
  deleteVideo,
  listAlbumsAdmin,
  createAlbum,
  updateAlbum,
  deleteAlbum,
  listServicesAdmin,
  upsertService,
  listTestimonialsAdmin,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getWebsiteSettingsAdmin,
  updateWebsiteSettingsAdmin,
  listClientsAdmin,
  listClientGalleriesAdmin,
  createClientGallery,
  updateClientGallery,
  uploadPhotosToClientGallery,
  listGalleryPhotosAdmin,
  deleteGalleryPhotoAdmin,
} from '../controllers/adminController.js';
import { requireAdminAuth } from '../middleware/authMiddleware.js';
import { adminAuthLimiter } from '../middleware/rateLimiters.js';
import { uploadPublicMedia, uploadPrivateGalleryImages } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/auth/login', adminAuthLimiter, adminLogin);

router.use(requireAdminAuth);

router.get('/auth/me', getAdminProfile);
router.post('/auth/change-password', changeAdminPassword);
router.get('/overview', getOverviewStats);
router.post('/upload', uploadPublicMedia.single('file'), uploadMediaFile);

// Enquiries & Bookings
router.get('/enquiries', listEnquiries);
router.patch('/enquiries/:id', updateEnquiry);
router.post('/enquiries/:id/convert', convertEnquiryToBooking);
router.get('/bookings', listBookings);
router.patch('/bookings/:id', updateBooking);

// Portfolio
router.get('/portfolio', listPortfolioAdmin);
router.post('/portfolio', createPortfolioItem);
router.patch('/portfolio/:id', updatePortfolioItem);
router.delete('/portfolio/:id', deletePortfolioItem);

// Wedding Stories
router.get('/stories', listStoriesAdmin);
router.post('/stories', createStory);
router.patch('/stories/:id', updateStory);
router.delete('/stories/:id', deleteStory);

// Videos / Films
router.get('/videos', listVideosAdmin);
router.post('/videos', createVideo);
router.patch('/videos/:id', updateVideo);
router.delete('/videos/:id', deleteVideo);

// Albums
router.get('/albums', listAlbumsAdmin);
router.post('/albums', createAlbum);
router.patch('/albums/:id', updateAlbum);
router.delete('/albums/:id', deleteAlbum);

// Services
router.get('/services', listServicesAdmin);
router.post('/services', upsertService);
router.patch('/services/:id', upsertService);

// Testimonials
router.get('/testimonials', listTestimonialsAdmin);
router.post('/testimonials', createTestimonial);
router.patch('/testimonials/:id', updateTestimonial);
router.delete('/testimonials/:id', deleteTestimonial);

// Website Settings
router.get('/settings', getWebsiteSettingsAdmin);
router.put('/settings', updateWebsiteSettingsAdmin);

// Clients & Private Galleries
router.get('/clients', listClientsAdmin);
router.get('/galleries', listClientGalleriesAdmin);
router.post('/galleries', createClientGallery);
router.patch('/galleries/:id', updateClientGallery);
router.get('/galleries/:id', listGalleryPhotosAdmin);
router.post(
  '/galleries/:id/photos',
  uploadPrivateGalleryImages.array('photos', 30),
  uploadPhotosToClientGallery
);
router.delete('/galleries/photos/:photoId', deleteGalleryPhotoAdmin);

export default router;
