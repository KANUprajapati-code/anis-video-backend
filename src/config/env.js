import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  serverPublicUrl: process.env.SERVER_PUBLIC_URL || `http://localhost:${Number(process.env.PORT) || 5000}`,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-in-production-jwt-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  galleryJwtSecret: process.env.GALLERY_JWT_SECRET || 'dev-only-change-in-production-gallery-secret',
  mediaSigningSecret: process.env.MEDIA_SIGNING_SECRET || 'dev-only-change-in-production-media-hmac',
  mediaUrlTtlSeconds: Number(process.env.MEDIA_URL_TTL_SECONDS) || 900,
  seedAdminName: process.env.SEED_ADMIN_NAME || 'Anish Sinh',
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@rajvadianishsinh.in',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@Rajvadi2026!',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    notifyTo: process.env.NOTIFY_EMAIL_TO || '',
  },
  defaultWhatsappNumber: process.env.DEFAULT_WHATSAPP_NUMBER || '',
  defaultInstagramUrl:
    process.env.DEFAULT_INSTAGRAM_URL || 'https://www.instagram.com/rajvadi__anish_sinh__81/',
};

export default env;
