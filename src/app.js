import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import env from './config/env.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import clientGalleryRoutes from './routes/clientGalleryRoutes.js';
import { getSitemapXml, getRobotsTxt } from './controllers/publicController.js';
import { PUBLIC_UPLOAD_DIR, RUNTIME_UPLOAD_DIR } from './services/storageService.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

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

  // Serve ONLY intentionally public uploaded assets (never private_storage)
  app.use('/uploads/public', express.static(PUBLIC_UPLOAD_DIR));
  if (RUNTIME_UPLOAD_DIR !== PUBLIC_UPLOAD_DIR) {
    app.use('/uploads/public', express.static(RUNTIME_UPLOAD_DIR));
  }

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', brand: 'Rajvadi Anish Sinh' });
  });

  app.get('/sitemap.xml', getSitemapXml);
  app.get('/robots.txt', getRobotsTxt);

  app.use('/api/public', publicRoutes);
  app.use('/api/client-gallery', clientGalleryRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
