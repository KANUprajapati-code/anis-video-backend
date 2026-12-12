import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import env from '../config/env.js';
import Admin from '../models/Admin.js';
import Enquiry from '../models/Enquiry.js';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import Portfolio from '../models/Portfolio.js';
import WeddingStory from '../models/WeddingStory.js';
import Video from '../models/Video.js';
import Album from '../models/Album.js';
import Testimonial from '../models/Testimonial.js';
import Client from '../models/Client.js';
import ClientGallery from '../models/ClientGallery.js';
import GalleryPhoto from '../models/GalleryPhoto.js';
import GalleryAccessLog from '../models/GalleryAccessLog.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import { generateGallerySlugId, generateReferenceCode, slugify } from '../utils/helpers.js';
import { parseVideoSource } from '../utils/videoParser.js';
import {
  savePublicMedia,
  savePrivateGalleryPhoto,
  deletePrivateGalleryPhotoFile,
} from '../services/storageService.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function adminLogin(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn,
    });

    return res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminProfile(req, res) {
  res.json({
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
}

export async function changeAdminPassword(req, res, next) {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    });
    const { currentPassword, newPassword } = schema.parse(req.body);

    const admin = await Admin.findById(req.admin._id).select('+passwordHash');
    if (!admin || !(await admin.comparePassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    admin.passwordHash = await Admin.hashPassword(newPassword);
    await admin.save();

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
}

export async function getOverviewStats(_req, res, next) {
  try {
    const now = new Date();
    const [
      totalEnquiries,
      newEnquiries,
      confirmedBookings,
      upcomingWeddings,
      completedProjects,
      activeClientGalleries,
      recentEnquiries,
      upcomingBookingsList,
    ] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'New' }),
      Booking.countDocuments({ status: { $in: ['Confirmed', 'In Progress'] } }),
      Booking.countDocuments({ weddingDate: { $gte: now }, status: { $in: ['Confirmed', 'In Progress'] } }),
      Booking.countDocuments({ status: 'Completed' }),
      ClientGallery.countDocuments({
        isRevoked: false,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
      }),
      Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
      Booking.find({ weddingDate: { $gte: now }, status: { $ne: 'Cancelled' } })
        .sort({ weddingDate: 1 })
        .limit(6)
        .lean(),
    ]);

    res.json({
      stats: {
        totalEnquiries,
        newEnquiries,
        confirmedBookings,
        upcomingWeddings,
        completedProjects,
        activeClientGalleries,
      },
      recentEnquiries,
      upcomingBookings: upcomingBookingsList,
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadMediaFile(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }
    const folder = req.body.folder || 'portfolio';
    const saved = await savePublicMedia(req.file, folder);
    return res.status(201).json(saved);
  } catch (err) {
    return next(err);
  }
}

/* -------------------- Enquiries & Bookings -------------------- */
export async function listEnquiries(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const schema = z.object({
      status: z.enum(['New', 'Contacted', 'Quoted', 'Booked', 'Completed', 'Archived']).optional(),
      conversionStatus: z.enum(['Pending', 'Converted', 'Lost']).optional(),
      internalNotes: z.string().optional(),
      followUpDate: z.string().nullable().optional(),
    });
    const data = schema.parse(req.body);
    const updatePayload = { ...data };
    if (data.followUpDate !== undefined) {
      updatePayload.followUpDate = data.followUpDate ? new Date(data.followUpDate) : null;
    }

    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, updatePayload, { new: true });
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
    return res.json({ enquiry });
  } catch (err) {
    return next(err);
  }
}

export async function convertEnquiryToBooking(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });

    const coupleNames = req.body.coupleNames || enquiry.fullName;
    const packageName = req.body.packageName || 'Custom Wedding Package';

    const client = await Client.create({
      coupleNames,
      primaryContactName: enquiry.fullName,
      phoneNumber: enquiry.phoneNumber,
      email: enquiry.email,
      city: enquiry.weddingLocation,
      weddingDate: enquiry.weddingDate,
    });

    const booking = await Booking.create({
      bookingCode: generateReferenceCode('BK'),
      enquiryId: enquiry._id,
      clientId: client._id,
      coupleNames,
      phoneNumber: enquiry.phoneNumber,
      email: enquiry.email,
      weddingDate: enquiry.weddingDate,
      weddingLocation: enquiry.weddingLocation,
      packageName,
      services: enquiry.requiredServices,
      status: 'Confirmed',
      notes: enquiry.internalNotes || enquiry.additionalMessage,
    });

    enquiry.status = 'Booked';
    enquiry.conversionStatus = 'Converted';
    enquiry.convertedBookingId = booking._id;
    await enquiry.save();

    return res.status(201).json({ booking, client, enquiry });
  } catch (err) {
    return next(err);
  }
}

export async function listBookings(_req, res, next) {
  try {
    const bookings = await Booking.find().sort({ weddingDate: 1 }).lean();
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

export async function updateBooking(req, res, next) {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    return res.json({ booking });
  } catch (err) {
    return next(err);
  }
}

/* -------------------- Portfolio & Stories & Videos -------------------- */
export async function listPortfolioAdmin(_req, res, next) {
  try {
    const items = await Portfolio.find().sort({ isFeatured: -1, createdAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function createPortfolioItem(req, res, next) {
  try {
    const item = await Portfolio.create(req.body);
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

export async function updatePortfolioItem(req, res, next) {
  try {
    const item = await Portfolio.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Portfolio item not found.' });
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
}

export async function deletePortfolioItem(req, res, next) {
  try {
    await Portfolio.findByIdAndDelete(req.params.id);
    res.json({ message: 'Portfolio item removed.' });
  } catch (err) {
    next(err);
  }
}

export async function listStoriesAdmin(_req, res, next) {
  try {
    const stories = await WeddingStory.find().sort({ createdAt: -1 }).lean();
    res.json({ stories });
  } catch (err) {
    next(err);
  }
}

export async function createStory(req, res, next) {
  try {
    const slug = req.body.slug || `${slugify(req.body.coupleNames || req.body.title)}-${Date.now().toString().slice(-4)}`;
    const story = await WeddingStory.create({ ...req.body, slug });
    res.status(201).json({ story });
  } catch (err) {
    next(err);
  }
}

export async function updateStory(req, res, next) {
  try {
    const story = await WeddingStory.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!story) return res.status(404).json({ message: 'Story not found.' });
    return res.json({ story });
  } catch (err) {
    return next(err);
  }
}

export async function deleteStory(req, res, next) {
  try {
    await WeddingStory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Wedding story deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function listVideosAdmin(_req, res, next) {
  try {
    const videos = await Video.find().sort({ createdAt: -1 }).lean();
    res.json({ videos });
  } catch (err) {
    next(err);
  }
}

export async function createVideo(req, res, next) {
  try {
    const slug = req.body.slug || `${slugify(req.body.title)}-${Date.now().toString().slice(-4)}`;
    const parsed = parseVideoSource(req.body.sourceType, req.body.videoUrl, req.body.thumbnailUrl);
    const video = await Video.create({
      ...req.body,
      slug,
      embedUrl: parsed.embedUrl,
      thumbnailUrl: parsed.thumbnailUrl,
    });
    res.status(201).json({ video });
  } catch (err) {
    next(err);
  }
}

export async function updateVideo(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.sourceType && payload.videoUrl) {
      const parsed = parseVideoSource(payload.sourceType, payload.videoUrl, payload.thumbnailUrl);
      payload.embedUrl = parsed.embedUrl;
      if (!payload.thumbnailUrl) payload.thumbnailUrl = parsed.thumbnailUrl;
    }
    const video = await Video.findByIdAndUpdate(req.params.id, payload, { new: true });
    if (!video) return res.status(404).json({ message: 'Video not found.' });
    return res.json({ video });
  } catch (err) {
    return next(err);
  }
}

export async function deleteVideo(req, res, next) {
  try {
    await Video.findByIdAndDelete(req.params.id);
    res.json({ message: 'Video deleted.' });
  } catch (err) {
    next(err);
  }
}

/* -------------------- Albums -------------------- */
export async function listAlbumsAdmin(_req, res, next) {
  try {
    const albums = await Album.find().sort({ createdAt: -1 }).lean();
    res.json({ albums });
  } catch (err) {
    next(err);
  }
}

export async function createAlbum(req, res, next) {
  try {
    const slug = req.body.slug || `${slugify(req.body.title)}-${Date.now().toString().slice(-4)}`;
    const album = await Album.create({ ...req.body, slug });
    res.status(201).json({ album });
  } catch (err) {
    next(err);
  }
}

export async function updateAlbum(req, res, next) {
  try {
    const album = await Album.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!album) return res.status(404).json({ message: 'Album not found.' });
    return res.json({ album });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAlbum(req, res, next) {
  try {
    await Album.findByIdAndDelete(req.params.id);
    res.json({ message: 'Album deleted.' });
  } catch (err) {
    next(err);
  }
}

/* -------------------- Services, Testimonials & Settings -------------------- */
export async function listServicesAdmin(_req, res, next) {
  try {
    const services = await Service.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
    res.json({ services });
  } catch (err) {
    next(err);
  }
}

export async function upsertService(req, res, next) {
  try {
    if (req.params.id) {
      const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!service) return res.status(404).json({ message: 'Service not found.' });
      return res.json({ service });
    }
    const slug = req.body.slug || slugify(req.body.title);
    const service = await Service.create({ ...req.body, slug });
    return res.status(201).json({ service });
  } catch (err) {
    return next(err);
  }
}

export async function listTestimonialsAdmin(_req, res, next) {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 }).lean();
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
}

export async function createTestimonial(req, res, next) {
  try {
    const testimonial = await Testimonial.create(req.body);
    res.status(201).json({ testimonial });
  } catch (err) {
    next(err);
  }
}

export async function updateTestimonial(req, res, next) {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!testimonial) return res.status(404).json({ message: 'Testimonial not found.' });
    return res.json({ testimonial });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTestimonial(req, res, next) {
  try {
    await Testimonial.findByIdAndDelete(req.params.id);
    res.json({ message: 'Testimonial removed.' });
  } catch (err) {
    next(err);
  }
}

export async function getWebsiteSettingsAdmin(_req, res, next) {
  try {
    const settings = await WebsiteSettings.findOne({ singletonKey: 'primary' }).lean();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

export async function updateWebsiteSettingsAdmin(req, res, next) {
  try {
    const settings = await WebsiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

/* -------------------- Clients & Private Client Galleries -------------------- */
export async function listClientsAdmin(_req, res, next) {
  try {
    const clients = await Client.find().sort({ createdAt: -1 }).lean();
    res.json({ clients });
  } catch (err) {
    next(err);
  }
}

export async function listClientGalleriesAdmin(_req, res, next) {
  try {
    const galleries = await ClientGallery.find()
      .populate('clientId', 'coupleNames phoneNumber email city')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ galleries });
  } catch (err) {
    next(err);
  }
}

export async function createClientGallery(req, res, next) {
  try {
    const schema = z.object({
      coupleNames: z.string().trim().min(2),
      phoneNumber: z.string().trim().min(5),
      email: z.string().trim().optional().default(''),
      city: z.string().trim().optional().default('Gujarat'),
      weddingEventName: z.string().trim().min(2),
      weddingLocation: z.string().trim().optional().default('Gujarat, India'),
      eventDate: z.string().nullable().optional(),
      welcomeNote: z.string().trim().optional(),
      password: z.string().min(4, 'Gallery password must be at least 4 characters'),
      allowDownload: z.boolean().optional().default(true),
      allowBatchDownload: z.boolean().optional().default(true),
      expiresAt: z.string().nullable().optional(),
    });
    const data = schema.parse(req.body);

    const client = await Client.create({
      coupleNames: data.coupleNames,
      phoneNumber: data.phoneNumber,
      email: data.email,
      city: data.city,
      weddingDate: data.eventDate ? new Date(data.eventDate) : null,
    });

    const galleryId = generateGallerySlugId(data.coupleNames);
    const passwordHash = await ClientGallery.hashPassword(data.password);
    const accessTokenSecret = crypto.randomBytes(24).toString('hex');

    const gallery = await ClientGallery.create({
      galleryId,
      clientId: client._id,
      weddingEventName: data.weddingEventName,
      coupleNames: data.coupleNames,
      weddingLocation: data.weddingLocation,
      eventDate: data.eventDate ? new Date(data.eventDate) : null,
      welcomeNote:
        data.welcomeNote || 'Your private collection captured by Rajvadi Anish Sinh.',
      passwordHash,
      accessTokenSecret,
      allowDownload: data.allowDownload,
      allowBatchDownload: data.allowBatchDownload,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
    });

    res.status(201).json({
      gallery: {
        ...gallery.toObject(),
        passwordHash: undefined,
        accessTokenSecret: undefined,
      },
      sharePath: `/client-gallery/${gallery.galleryId}`,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateClientGallery(req, res, next) {
  try {
    const gallery = await ClientGallery.findById(req.params.id);
    if (!gallery) return res.status(404).json({ message: 'Client gallery not found.' });

    const {
      weddingEventName,
      coupleNames,
      weddingLocation,
      welcomeNote,
      allowDownload,
      allowBatchDownload,
      expiresAt,
      isRevoked,
      newPassword,
    } = req.body;

    if (weddingEventName !== undefined) gallery.weddingEventName = weddingEventName;
    if (coupleNames !== undefined) gallery.coupleNames = coupleNames;
    if (weddingLocation !== undefined) gallery.weddingLocation = weddingLocation;
    if (welcomeNote !== undefined) gallery.welcomeNote = welcomeNote;
    if (allowDownload !== undefined) gallery.allowDownload = Boolean(allowDownload);
    if (allowBatchDownload !== undefined) gallery.allowBatchDownload = Boolean(allowBatchDownload);
    if (expiresAt !== undefined) gallery.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (isRevoked !== undefined) gallery.isRevoked = Boolean(isRevoked);
    if (newPassword && String(newPassword).length >= 4) {
      gallery.passwordHash = await ClientGallery.hashPassword(String(newPassword));
      gallery.accessTokenSecret = crypto.randomBytes(24).toString('hex');
    }

    await gallery.save();
    return res.json({ gallery });
  } catch (err) {
    return next(err);
  }
}

export async function uploadPhotosToClientGallery(req, res, next) {
  try {
    const gallery = await ClientGallery.findById(req.params.id);
    if (!gallery) return res.status(404).json({ message: 'Client gallery not found.' });

    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ message: 'Please upload at least one image.' });
    }

    const category = req.body.category || 'Wedding';
    const createdPhotos = [];

    for (const file of files) {
      const stored = await savePrivateGalleryPhoto(file, gallery.galleryId);
      const photo = await GalleryPhoto.create({
        galleryRef: gallery._id,
        galleryId: gallery.galleryId,
        category,
        originalFilename: file.originalname,
        mimeType: file.mimetype,
        fileSizeBytes: file.size,
        storageType: stored.storageType,
        privateKey: stored.privateKey,
        caption: req.body.caption || '',
      });
      createdPhotos.push(photo);
    }

    gallery.photoCount = await GalleryPhoto.countDocuments({ galleryRef: gallery._id });
    await gallery.save();

    return res.status(201).json({
      uploadedCount: createdPhotos.length,
      totalPhotos: gallery.photoCount,
      photos: createdPhotos,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listGalleryPhotosAdmin(req, res, next) {
  try {
    const gallery = await ClientGallery.findById(req.params.id).lean();
    if (!gallery) return res.status(404).json({ message: 'Client gallery not found.' });

    const [photos, logs] = await Promise.all([
      GalleryPhoto.find({ galleryRef: gallery._id }).sort({ category: 1, createdAt: -1 }).lean(),
      GalleryAccessLog.find({ galleryRef: gallery._id }).sort({ createdAt: -1 }).limit(40).lean(),
    ]);

    return res.json({ gallery, photos, logs });
  } catch (err) {
    return next(err);
  }
}

export async function deleteGalleryPhotoAdmin(req, res, next) {
  try {
    const photo = await GalleryPhoto.findById(req.params.photoId);
    if (!photo) return res.status(404).json({ message: 'Gallery photo not found.' });

    await deletePrivateGalleryPhotoFile(photo);
    await photo.deleteOne();

    const remaining = await GalleryPhoto.countDocuments({ galleryRef: photo.galleryRef });
    await ClientGallery.findByIdAndUpdate(photo.galleryRef, { photoCount: remaining });

    return res.json({ message: 'Photo deleted from private gallery.', remaining });
  } catch (err) {
    return next(err);
  }
}
