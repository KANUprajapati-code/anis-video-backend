import { z } from 'zod';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Service from '../models/Service.js';
import Portfolio from '../models/Portfolio.js';
import WeddingStory from '../models/WeddingStory.js';
import Video from '../models/Video.js';
import Album from '../models/Album.js';
import Testimonial from '../models/Testimonial.js';
import Enquiry from '../models/Enquiry.js';
import { generateReferenceCode } from '../utils/helpers.js';
import { sendEnquiryNotifications } from '../services/emailService.js';

const enquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  phoneNumber: z.string().trim().min(7, 'Valid phone number is required').max(30),
  email: z.string().trim().email('Valid email address is required'),
  weddingDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid wedding date is required'),
  weddingLocation: z.string().trim().min(2, 'Wedding location is required').max(200),
  eventType: z.string().trim().min(2, 'Event type is required').max(120),
  numberOfEvents: z.coerce.number().int().min(1).max(20),
  requiredServices: z.array(z.string().trim()).min(1, 'Select at least one required service'),
  estimatedBudget: z.string().trim().optional().default('To be discussed'),
  additionalMessage: z.string().trim().max(2500).optional().default(''),
  source: z
    .enum(['contact_form', 'package_quote', 'service_page', 'album_enquiry', 'whatsapp'])
    .optional()
    .default('contact_form'),
});

export async function getSiteData(_req, res, next) {
  try {
    const [settings, services, featuredPortfolio, featuredStories, featuredVideos, featuredAlbums, testimonials] =
      await Promise.all([
        WebsiteSettings.findOne({ singletonKey: 'primary' }).lean(),
        Service.find({ isConfirmed: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
        Portfolio.find({ isClientApproved: true, isFeatured: true })
          .sort({ displayOrder: 1, createdAt: -1 })
          .limit(12)
          .lean(),
        WeddingStory.find({ isPublished: true, isFeatured: true })
          .populate('cinematicFilmId')
          .sort({ createdAt: -1 })
          .limit(6)
          .lean(),
        Video.find({ isPublished: true, isFeatured: true }).sort({ createdAt: -1 }).limit(6).lean(),
        Album.find({ isPublished: true }).sort({ isFeatured: -1, createdAt: -1 }).limit(8).lean(),
        Testimonial.find({ isPublished: true, isVerifiedRealReview: true })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean(),
      ]);

    res.json({
      settings,
      services,
      featuredPortfolio,
      featuredStories,
      featuredVideos,
      featuredAlbums,
      testimonials,
    });
  } catch (err) {
    next(err);
  }
}

export async function getServices(_req, res, next) {
  try {
    const services = await Service.find({ isConfirmed: true })
      .populate('featuredVideoId')
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    res.json({ services });
  } catch (err) {
    next(err);
  }
}

export async function getServiceBySlug(req, res, next) {
  try {
    const service = await Service.findOne({ slug: req.params.slug, isConfirmed: true })
      .populate('featuredVideoId')
      .lean();
    if (!service) {
      return res.status(404).json({ message: 'Service not found.' });
    }
    return res.json({ service });
  } catch (err) {
    return next(err);
  }
}

export async function getPortfolio(req, res, next) {
  try {
    const filter = { isClientApproved: true };
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    const items = await Portfolio.find(filter)
      .populate('storyId', 'title slug coupleNames weddingLocation')
      .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
      .lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function getWeddingStories(_req, res, next) {
  try {
    const stories = await WeddingStory.find({ isPublished: true })
      .populate('cinematicFilmId')
      .populate('albumId')
      .sort({ isFeatured: -1, eventDate: -1, createdAt: -1 })
      .lean();
    res.json({ stories });
  } catch (err) {
    next(err);
  }
}

export async function getWeddingStoryBySlug(req, res, next) {
  try {
    const story = await WeddingStory.findOne({ slug: req.params.slug, isPublished: true })
      .populate('cinematicFilmId')
      .populate('albumId')
      .lean();
    if (!story) {
      return res.status(404).json({ message: 'Wedding story not found.' });
    }
    return res.json({ story });
  } catch (err) {
    return next(err);
  }
}

export async function getVideos(req, res, next) {
  try {
    const filter = { isPublished: true };
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    const videos = await Video.find(filter).sort({ isFeatured: -1, createdAt: -1 }).lean();
    res.json({ videos });
  } catch (err) {
    next(err);
  }
}

export async function getVideoBySlug(req, res, next) {
  try {
    const video = await Video.findOne({ slug: req.params.slug, isPublished: true }).lean();
    if (!video) {
      return res.status(404).json({ message: 'Wedding film not found.' });
    }
    return res.json({ video });
  } catch (err) {
    return next(err);
  }
}

export async function getAlbums(req, res, next) {
  try {
    const filter = { isPublished: true };
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    const albums = await Album.find(filter).sort({ isFeatured: -1, createdAt: -1 }).lean();
    res.json({ albums });
  } catch (err) {
    next(err);
  }
}

export async function submitEnquiry(req, res, next) {
  try {
    const parsed = enquirySchema.parse(req.body);
    const referenceCode = generateReferenceCode('RAS');

    const enquiry = await Enquiry.create({
      ...parsed,
      weddingDate: new Date(parsed.weddingDate),
      referenceCode,
    });

    const settings = await WebsiteSettings.findOne({ singletonKey: 'primary' }).lean();
    await sendEnquiryNotifications(enquiry, settings?.contact?.businessEmail || '');

    const dateFormatted = new Date(enquiry.weddingDate).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const whatsappMessage = [
      `Namaste Rajvadi Anish Sinh!`,
      `Wedding Enquiry Ref: ${enquiry.referenceCode}`,
      `Name: ${enquiry.fullName}`,
      `Phone: ${enquiry.phoneNumber}`,
      `Email: ${enquiry.email}`,
      `Wedding Date: ${dateFormatted}`,
      `Location: ${enquiry.weddingLocation}`,
      `Event Type: ${enquiry.eventType} (${enquiry.numberOfEvents} event${enquiry.numberOfEvents > 1 ? 's' : ''})`,
      `Required Services: ${enquiry.requiredServices.join(', ')}`,
      `Estimated Budget: ${enquiry.estimatedBudget}`,
      enquiry.additionalMessage ? `Message: ${enquiry.additionalMessage}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const rawWhatsapp = (settings?.contact?.whatsappNumber || '').replace(/[^0-9]/g, '');
    const whatsappUrl = rawWhatsapp
      ? `https://wa.me/${rawWhatsapp}?text=${encodeURIComponent(whatsappMessage)}`
      : '';

    res.status(201).json({
      message: 'Your wedding enquiry has been submitted successfully.',
      enquiry: {
        id: enquiry._id,
        referenceCode: enquiry.referenceCode,
        fullName: enquiry.fullName,
        weddingDate: enquiry.weddingDate,
        weddingLocation: enquiry.weddingLocation,
      },
      whatsappMessage,
      whatsappUrl,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSitemapXml(_req, res, next) {
  try {
    const [settings, services, stories, videos] = await Promise.all([
      WebsiteSettings.findOne({ singletonKey: 'primary' }).lean(),
      Service.find({ isConfirmed: true }).select('slug updatedAt').lean(),
      WeddingStory.find({ isPublished: true }).select('slug updatedAt').lean(),
      Video.find({ isPublished: true }).select('slug updatedAt').lean(),
    ]);

    const baseUrl = (settings?.seo?.canonicalBaseUrl || 'https://rajvadianishsinh.in').replace(/\/$/, '');
    const staticPaths = [
      '/',
      '/about',
      '/services',
      '/portfolio',
      '/films',
      '/albums',
      '/packages',
      '/contact',
      '/wedding-photographer-gujarat',
      '/wedding-photographer-ahmedabad',
      '/gujarati-wedding-photography',
      '/destination-wedding-kutch',
    ];

    const urls = [
      ...staticPaths.map((p) => ({ loc: `${baseUrl}${p}`, lastmod: new Date().toISOString() })),
      ...services.map((s) => ({
        loc: `${baseUrl}/services/${s.slug}`,
        lastmod: (s.updatedAt || new Date()).toISOString(),
      })),
      ...stories.map((st) => ({
        loc: `${baseUrl}/stories/${st.slug}`,
        lastmod: (st.updatedAt || new Date()).toISOString(),
      })),
      ...videos.map((v) => ({
        loc: `${baseUrl}/films/${v.slug}`,
        lastmod: (v.updatedAt || new Date()).toISOString(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
}

export async function getRobotsTxt(_req, res, next) {
  try {
    const settings = await WebsiteSettings.findOne({ singletonKey: 'primary' }).lean();
    const baseUrl = (settings?.seo?.canonicalBaseUrl || 'https://rajvadianishsinh.in').replace(/\/$/, '');
    const content = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /client-gallery/',
      'Disallow: /api/admin',
      'Disallow: /api/client-gallery',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n');

    res.setHeader('Content-Type', 'text/plain');
    res.send(content);
  } catch (err) {
    next(err);
  }
}
