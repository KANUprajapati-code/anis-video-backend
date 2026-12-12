import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { ensureSeededDatabase } from '../src/seed/seedData.js';
import { createApp } from '../src/app.js';
import env from '../src/config/env.js';

let app;
let adminToken = '';
let createdEnquiryId = '';
let createdGalleryDbId = '';
let createdGallerySlug = '';
let galleryToken = '';
let uploadedPhotoId = '';
let signedViewUrl = '';
let signedDownloadUrl = '';

test.before(async () => {
  await connectDatabase('memory');
  await ensureSeededDatabase();
  app = createApp();
});

test.after(async () => {
  await disconnectDatabase();
});

test('Public site-data & seeded services/albums respond cleanly without fake reviews', async () => {
  const res = await request(app).get('/api/public/site-data');
  assert.equal(res.status, 200);
  assert.equal(res.body.settings.brandName, 'Rajvadi Anish Sinh');
  assert.equal(res.body.services.length, 10);
  assert.equal(res.body.featuredAlbums.length, 7);
  assert.equal(res.body.testimonials.length, 0);
});

test('Enquiry submission validates fields and generates reference code + WhatsApp text', async () => {
  const badRes = await request(app).post('/api/public/enquiries').send({ fullName: 'A' });
  assert.equal(badRes.status, 400);

  const res = await request(app).post('/api/public/enquiries').send({
    fullName: 'Aarav & Meera Patel',
    phoneNumber: '+91 9876543210',
    email: 'aarav.meera@example.com',
    weddingDate: '2027-02-14',
    weddingLocation: 'Ahmedabad, Gujarat',
    eventType: 'Gujarati Traditional Wedding',
    numberOfEvents: 4,
    requiredServices: ['Traditional Wedding Photography', 'Candid Wedding Photography', 'Cinematic Wedding Films'],
    estimatedBudget: 'Custom Quotation Requested',
    additionalMessage: 'Looking for Pithi, Garba, Mandap & Reception coverage.',
  });

  assert.equal(res.status, 201);
  assert.ok(res.body.enquiry.referenceCode.startsWith('RAS-'));
  assert.match(res.body.whatsappMessage, /Aarav & Meera Patel/);
  assert.match(res.body.whatsappMessage, /Ahmedabad, Gujarat/);
  createdEnquiryId = res.body.enquiry.id;
});

test('Admin routes block unauthenticated requests and allow valid JWT login', async () => {
  const unauth = await request(app).get('/api/admin/overview');
  assert.equal(unauth.status, 401);

  const loginRes = await request(app).post('/api/admin/auth/login').send({
    email: env.seedAdminEmail,
    password: env.seedAdminPassword,
  });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.token);
  adminToken = loginRes.body.token;

  const overviewRes = await request(app)
    .get('/api/admin/overview')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(overviewRes.status, 200);
  assert.equal(overviewRes.body.stats.totalEnquiries, 1);
  assert.equal(overviewRes.body.stats.newEnquiries, 1);
});

test('Admin can convert enquiry to confirmed booking', async () => {
  const res = await request(app)
    .post(`/api/admin/enquiries/${createdEnquiryId}/convert`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ coupleNames: 'Aarav & Meera', packageName: 'Premium Wedding Package' });

  assert.equal(res.status, 201);
  assert.ok(res.body.booking.bookingCode.startsWith('BK-'));
  assert.equal(res.body.enquiry.status, 'Booked');
});

test('Private Client Gallery enforces password, signed URLs, download permissions, and revocation', async () => {
  // 1. Admin creates private gallery
  const createRes = await request(app)
    .post('/api/admin/galleries')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      coupleNames: 'Jaymin & Himanshi',
      phoneNumber: '+91 9999988888',
      email: 'jaymin@example.com',
      city: 'Kutch, Gujarat',
      weddingEventName: 'Royal Kutch Wedding',
      weddingLocation: 'Bhuj, Gujarat',
      password: 'RajvadiSecret81',
      allowDownload: true,
      allowBatchDownload: true,
    });

  assert.equal(createRes.status, 201);
  createdGalleryDbId = createRes.body.gallery._id;
  createdGallerySlug = createRes.body.gallery.galleryId;

  // 2. Admin uploads a tiny valid PNG buffer into private gallery
  const tinyPng = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
    'hex'
  );
  const uploadRes = await request(app)
    .post(`/api/admin/galleries/${createdGalleryDbId}/photos`)
    .set('Authorization', `Bearer ${adminToken}`)
    .field('category', 'Wedding')
    .attach('photos', tinyPng, { filename: 'mandap-moment.png', contentType: 'image/png' });

  assert.equal(uploadRes.status, 201);
  assert.equal(uploadRes.body.uploadedCount, 1);
  uploadedPhotoId = uploadRes.body.photos[0]._id;

  // 3. Public metadata sets noindex and hides private file keys
  const metaRes = await request(app).get(`/api/client-gallery/${createdGallerySlug}/meta`);
  assert.equal(metaRes.status, 200);
  assert.match(metaRes.headers['x-robots-tag'], /noindex/);
  assert.equal(metaRes.body.photos, undefined);

  // 4. Wrong password rejected
  const wrongUnlock = await request(app)
    .post(`/api/client-gallery/${createdGallerySlug}/unlock`)
    .send({ password: 'WrongPassword' });
  assert.equal(wrongUnlock.status, 401);

  // 5. Correct password returns galleryToken
  const okUnlock = await request(app)
    .post(`/api/client-gallery/${createdGallerySlug}/unlock`)
    .send({ password: 'RajvadiSecret81' });
  assert.equal(okUnlock.status, 200);
  galleryToken = okUnlock.body.token;

  // 6. Fetch photos with expiring HMAC signed URLs
  const photosRes = await request(app)
    .get(`/api/client-gallery/${createdGallerySlug}/photos`)
    .set('Authorization', `Bearer ${galleryToken}`);
  assert.equal(photosRes.status, 200);
  assert.equal(photosRes.body.photos.length, 1);
  signedViewUrl = photosRes.body.photos[0].signedViewUrl;
  signedDownloadUrl = photosRes.body.photos[0].signedDownloadUrl;

  // 7. Signed view URL serves binary PNG
  const imgRes = await request(app).get(signedViewUrl);
  assert.equal(imgRes.status, 200);
  assert.equal(imgRes.headers['content-type'], 'image/png');

  // 8. Tampered signature rejected
  const tamperedRes = await request(app).get(signedViewUrl.slice(0, -4) + 'abcd');
  assert.equal(tamperedRes.status, 403);

  // 9. Admin disables downloads -> signedDownloadUrl is immediately blocked
  await request(app)
    .patch(`/api/admin/galleries/${createdGalleryDbId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ allowDownload: false });

  const blockedDownload = await request(app).get(signedDownloadUrl);
  assert.equal(blockedDownload.status, 403);

  // 10. Admin revokes gallery -> all view requests blocked
  await request(app)
    .patch(`/api/admin/galleries/${createdGalleryDbId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ isRevoked: true });

  const revokedView = await request(app).get(signedViewUrl);
  assert.equal(revokedView.status, 403);
});

test('Dynamic sitemap.xml and robots.txt disallow private and admin routes', async () => {
  const robots = await request(app).get('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.text, /Disallow: \/client-gallery\//);
  assert.match(robots.text, /Disallow: \/admin/);

  const sitemap = await request(app).get('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.text, /wedding-photographer-gujarat/);
});
