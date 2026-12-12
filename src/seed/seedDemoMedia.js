import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { ensureSeededDatabase } from './seedData.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Service from '../models/Service.js';
import Portfolio from '../models/Portfolio.js';
import Video from '../models/Video.js';
import WeddingStory from '../models/WeddingStory.js';
import Album from '../models/Album.js';

async function seedDemoMedia() {
  await connectDatabase();
  await ensureSeededDatabase();

  // 1. Update Hero & About Portrait visuals with natural wedding photographs
  await WebsiteSettings.findOneAndUpdate(
    { singletonKey: 'primary' },
    {
      $set: {
        'hero.backgroundImageUrl': '/uploads/public/demo/gujarati-kanyadaan.jpg',
        'hero.backgroundVideoUrl': '/uploads/public/demo/demo-royal-mandap-film.mp4',
        'about.portraitUrl': '/uploads/public/demo/indian-bride-groom.jpg',
      },
    }
  );

  // 2. Demo Films built from natural photography
  const demoFilms = [
    {
      title: 'Royal Gujarati Mandap Cinema (Demo)',
      slug: 'demo-royal-gujarati-mandap-cinema',
      category: 'Wedding Film',
      coupleNames: 'Demo Showcase Film',
      location: 'Ahmedabad, Gujarat',
      duration: '0:08',
      description:
        'Temporary demo highlight reel featuring Gujarati Kanyadaan, varmala portraits, and sacred ritual frames. Replace with your client films in Admin.',
      sourceType: 'self_hosted',
      videoUrl: '/uploads/public/demo/demo-royal-mandap-film.mp4',
      embedUrl: '/uploads/public/demo/demo-royal-mandap-film.mp4',
      thumbnailUrl: '/uploads/public/demo/gujarati-kanyadaan.jpg',
      isFeatured: true,
      isPublished: true,
    },
    {
      title: 'Garba Night & Couple Cinema (Demo)',
      slug: 'demo-gujarat-stepwell-prewedding-film',
      category: 'Pre-Wedding Film',
      coupleNames: 'Demo Showcase Film',
      location: 'Kutch & Vadodara, Gujarat',
      duration: '0:08',
      description:
        'Temporary demo highlight film celebrating Gujarati Garba joy, candid couple details, and traditional ceremony warmth.',
      sourceType: 'self_hosted',
      videoUrl: '/uploads/public/demo/demo-prewedding-kutch-film.mp4',
      embedUrl: '/uploads/public/demo/demo-prewedding-kutch-film.mp4',
      thumbnailUrl: '/uploads/public/demo/couple-portrait.jpg',
      isFeatured: true,
      isPublished: true,
    },
    {
      title: 'Sunlit Haldi & Bridal Mehndi Teaser (Demo)',
      slug: 'demo-pithi-mehndi-highlight-teaser',
      category: 'Highlight Teaser',
      coupleNames: 'Demo Showcase Teaser',
      location: 'Surat, Gujarat',
      duration: '0:08',
      description:
        'Temporary demo teaser celebrating traditional Haldi turmeric rituals, bridal mehndi art, and family dance.',
      sourceType: 'self_hosted',
      videoUrl: '/uploads/public/demo/demo-haldi-mehndi-teaser.mp4',
      embedUrl: '/uploads/public/demo/demo-haldi-mehndi-teaser.mp4',
      thumbnailUrl: '/uploads/public/demo/haldi-ceremony.jpg',
      isFeatured: true,
      isPublished: true,
    },
  ];

  const filmDocs = [];
  for (const film of demoFilms) {
    const doc = await Video.findOneAndUpdate({ slug: film.slug }, { $set: film }, { upsert: true, new: true });
    filmDocs.push(doc);
  }

  // 3. Assign natural photo covers to Services
  const serviceCoverMap = {
    'traditional-wedding-photography': '/uploads/public/demo/gujarati-kanyadaan.jpg',
    'candid-wedding-photography': '/uploads/public/demo/gujarati-garba.jpg',
    'cinematic-wedding-films': '/uploads/public/demo/indian-bride-groom.jpg',
    'pre-wedding-photography': '/uploads/public/demo/couple-portrait.jpg',
    'engagement-photography': '/uploads/public/demo/couple-portrait.jpg',
    'haldi-mehndi-photography': '/uploads/public/demo/haldi-ceremony.jpg',
    'reception-photography': '/uploads/public/demo/indian-bride-groom.jpg',
    'drone-wedding-coverage': '/uploads/public/demo/baraat-groom.jpg',
    'wedding-albums-prints': '/uploads/public/demo/bridal-mehndi.jpg',
    'destination-wedding-photography': '/uploads/public/demo/gujarati-kanyadaan.jpg',
  };

  for (const [slug, url] of Object.entries(serviceCoverMap)) {
    await Service.findOneAndUpdate(
      { slug },
      {
        $set: {
          coverImage: { url, alt: `${slug.replace(/-/g, ' ')} showcase` },
          featuredVideoId: filmDocs[0]._id,
        },
      }
    );
  }

  // 4. Assign natural photo covers to Albums
  const albumCoverMap = {
    'royal-heritage-luxury-album': '/uploads/public/demo/gujarati-kanyadaan.jpg',
    'parampara-traditional-wedding-album': '/uploads/public/demo/indian-bride-groom.jpg',
    'sovereign-premium-leather-album': '/uploads/public/demo/couple-portrait.jpg',
    'lumina-acrylic-cover-album': '/uploads/public/demo/haldi-ceremony.jpg',
    'intimate-couple-photo-book': '/uploads/public/demo/bridal-mehndi.jpg',
    'parivaar-family-keepsake-albums': '/uploads/public/demo/gujarati-garba.jpg',
    'archival-wedding-frames': '/uploads/public/demo/indian-bride-groom.jpg',
  };

  const firstAlbum = await Album.findOne({ slug: 'royal-heritage-luxury-album' });
  for (const [slug, url] of Object.entries(albumCoverMap)) {
    await Album.findOneAndUpdate(
      { slug },
      {
        $set: {
          coverImage: { url, alt: `${slug.replace(/-/g, ' ')} cover` },
          sampleSpreads: [
            { url: '/uploads/public/demo/haldi-ceremony.jpg', caption: 'Haldi Ceremony Spread' },
            { url: '/uploads/public/demo/gujarati-kanyadaan.jpg', caption: 'Kanyadaan Ritual Spread' },
          ],
        },
      }
    );
  }

  // 5. Update Wedding Stories with natural photography
  const demoStories = [
    {
      title: 'Royal Gujarati Mandap & Kanyadaan (Demo Story)',
      slug: 'demo-royal-twilight-mandap',
      coupleNames: 'Demo Showcase — Gujarati Mandap & Rituals',
      weddingLocation: 'Ahmedabad, Gujarat',
      eventDate: new Date('2026-11-24'),
      eventType: 'Gujarati Traditional Wedding (Demo)',
      summary:
        'Temporary demo wedding story showcasing natural Kanyadaan, Haldi, Mehndi, Garba, and Varmala frames paired with film and heirloom album.',
      storyNarrative:
        'This temporary demo chronicle demonstrates how multi-day Gujarati wedding celebrations—from sunlit Haldi and bridal Mehndi to sacred Kanyadaan rituals and Garba joy—are presented alongside cinematic film and album pairings.',
      coverImage: { url: '/uploads/public/demo/indian-bride-groom.jpg', alt: 'Demo Indian Bride & Groom' },
      galleryImages: [
        { url: '/uploads/public/demo/gujarati-kanyadaan.jpg', alt: 'Gujarati Kanyadaan Ceremony', category: 'Wedding' },
        { url: '/uploads/public/demo/indian-bride-groom.jpg', alt: 'Bride and Groom Varmala', category: 'Wedding' },
        { url: '/uploads/public/demo/haldi-ceremony.jpg', alt: 'Haldi Ceremony Blessings', category: 'Haldi' },
        { url: '/uploads/public/demo/bridal-mehndi.jpg', alt: 'Bridal Mehndi Art', category: 'Mehndi' },
        { url: '/uploads/public/demo/gujarati-garba.jpg', alt: 'Gujarati Garba Celebration', category: 'Reception' },
      ],
      cinematicFilmId: filmDocs[0]._id,
      albumId: firstAlbum?._id || null,
      isFeatured: true,
      isPublished: true,
    },
    {
      title: 'Sacred Promises & Garba Celebration (Demo Story)',
      slug: 'demo-heritage-stepwell-prewedding',
      coupleNames: 'Demo Showcase — Sacred Threads & Garba',
      weddingLocation: 'Vadodara & Kutch, Gujarat',
      eventDate: new Date('2026-10-18'),
      eventType: 'Gujarati Sangeet & Ceremony (Demo)',
      summary: 'Temporary demo story demonstrating intimate ritual details and monochrome Garba energy.',
      storyNarrative:
        'A demo story highlighting traditional wrist-thread rituals and expressive black-and-white Garba moments. Upload your client’s real couple stories directly in the Studio Admin Dashboard.',
      coverImage: { url: '/uploads/public/demo/gujarati-garba.jpg', alt: 'Gujarati Garba Dance' },
      galleryImages: [
        { url: '/uploads/public/demo/couple-portrait.jpg', alt: 'Sacred Thread Ritual Detail', category: 'Wedding' },
        { url: '/uploads/public/demo/gujarati-garba.jpg', alt: 'Gujarati Garba Monochrome', category: 'Reception' },
      ],
      cinematicFilmId: filmDocs[1]._id,
      albumId: firstAlbum?._id || null,
      isFeatured: true,
      isPublished: true,
    },
  ];

  const storyDocs = [];
  for (const st of demoStories) {
    const doc = await WeddingStory.findOneAndUpdate({ slug: st.slug }, { $set: st }, { upsert: true, new: true });
    storyDocs.push(doc);
  }

  // 6. Replace old demo portfolio items with natural photography
  await Portfolio.deleteMany({ title: /\(Demo\)$/i });

  const demoPortfolio = [
    {
      title: 'Gujarati Kanyadaan Ceremony (Demo)',
      category: 'Wedding',
      location: 'Ahmedabad, Gujarat',
      imageUrl: '/uploads/public/demo/gujarati-kanyadaan.jpg',
      altText: 'Traditional Gujarati Hindu wedding Kanyadaan ritual',
      aspectRatio: 'landscape',
      isFeatured: true,
      storyId: storyDocs[0]._id,
      displayOrder: 1,
    },
    {
      title: 'Royal Varmala Bride & Groom (Demo)',
      category: 'Wedding',
      location: 'Vadodara, Gujarat',
      imageUrl: '/uploads/public/demo/indian-bride-groom.jpg',
      altText: 'Indian bride and groom wearing floral varmala garlands',
      aspectRatio: 'landscape',
      isFeatured: true,
      storyId: storyDocs[0]._id,
      displayOrder: 2,
    },
    {
      title: 'Sacred Thread Ceremony Detail (Demo)',
      category: 'Pre-Wedding',
      location: 'Kutch, Gujarat',
      imageUrl: '/uploads/public/demo/couple-portrait.jpg',
      altText: 'Bride tying sacred red thread on groom wrist',
      aspectRatio: 'landscape',
      isFeatured: true,
      storyId: storyDocs[1]._id,
      displayOrder: 3,
    },
    {
      title: 'Sunlit Haldi Family Blessings (Demo)',
      category: 'Haldi',
      location: 'Surat, Gujarat',
      imageUrl: '/uploads/public/demo/haldi-ceremony.jpg',
      altText: 'Indian bride surrounded by turmeric Haldi hands',
      aspectRatio: 'portrait',
      isFeatured: true,
      storyId: storyDocs[0]._id,
      displayOrder: 4,
    },
    {
      title: 'Bridal Henna Mehndi Art (Demo)',
      category: 'Mehndi',
      location: 'Rajkot, Gujarat',
      imageUrl: '/uploads/public/demo/bridal-mehndi.jpg',
      altText: 'Intricate bridal mehndi henna hands detail',
      aspectRatio: 'landscape',
      isFeatured: true,
      storyId: storyDocs[0]._id,
      displayOrder: 5,
    },
    {
      title: 'Gujarati Garba Joy Monochrome (Demo)',
      category: 'Reception',
      location: 'Ahmedabad, Gujarat',
      imageUrl: '/uploads/public/demo/gujarati-garba.jpg',
      altText: 'Joyful Gujarati Garba celebration in monochrome',
      aspectRatio: 'portrait',
      isFeatured: true,
      storyId: storyDocs[1]._id,
      displayOrder: 6,
    },
    {
      title: 'Royal Baraat Groom Procession (Demo)',
      category: 'Engagement',
      location: 'Gandhinagar, Gujarat',
      imageUrl: '/uploads/public/demo/baraat-groom.jpg',
      altText: 'Indian groom arriving on white horse in Baraat procession',
      aspectRatio: 'portrait',
      isFeatured: false,
      storyId: storyDocs[0]._id,
      displayOrder: 7,
    },
  ];

  for (const item of demoPortfolio) {
    await Portfolio.create(item);
  }

  console.log('[DemoSeed] Natural wedding photos, videos, stories & album spreads saved to MongoDB!');
  await disconnectDatabase();
}

seedDemoMedia().catch((err) => {
  console.error('[DemoSeed] Error:', err);
  process.exit(1);
});
