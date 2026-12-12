import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDatabase } from './config/db.js';
import { ensureSeededDatabase } from './seed/seedData.js';
import env from './config/env.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import clientGalleryRoutes from './routes/clientGalleryRoutes.js';
import { getSitemapXml, getRobotsTxt } from './controllers/publicController.js';
import { PUBLIC_UPLOAD_DIR, RUNTIME_UPLOAD_DIR } from './services/storageService.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

let dbReadyPromise = null;
async function ensureDatabaseReady() {
  if (!dbReadyPromise) {
    dbReadyPromise = (async () => {
      await connectDatabase();
      await ensureSeededDatabase();
    })().catch((err) => {
      dbReadyPromise = null;
      throw err;
    });
  }
  return dbReadyPromise;
}

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = env.clientUrl
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true }));

  const staticCacheOptions = {
    maxAge: '30d',
    etag: true,
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400');
    },
  };

  // Serve ONLY intentionally public uploaded assets (never private_storage)
  app.use('/uploads/public', express.static(PUBLIC_UPLOAD_DIR, staticCacheOptions));
  if (RUNTIME_UPLOAD_DIR !== PUBLIC_UPLOAD_DIR) {
    app.use('/uploads/public', express.static(RUNTIME_UPLOAD_DIR, staticCacheOptions));
  }

  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      brand: 'Rajvadi Anish Sinh API',
      health: '/api/health',
      siteData: '/api/public/site-data',
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      brand: 'Rajvadi Anish Sinh',
      mongoConfigured: Boolean(env.mongodbUri),
    });
  });

  // Ensure MongoDB connection & seed in serverless environments without crashing the runtime
  app.use(async (req, res, next) => {
    if (req.path === '/' || req.path === '/api/health' || req.path.startsWith('/uploads/')) {
      return next();
    }
    try {
      await ensureDatabaseReady();
      return next();
    } catch (err) {
      console.error('[DB Ready Error]', err.message);
      return res.status(500).json({
        message: 'Database connection failed.',
        error: err.message,
        hint: 'Add MONGODB_URI in Vercel Environment Variables and allow 0.0.0.0/0 in MongoDB Atlas Network Access.',
      });
    }
  });

  app.get('/sitemap.xml', getSitemapXml);
  app.get('/robots.txt', getRobotsTxt);

  app.use('/api/public', (req, res, next) => {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=30, stale-while-revalidate=120');
    }
    next();
  }, publicRoutes);
  app.use('/api/client-gallery', clientGalleryRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
