import { connectDatabase } from '../src/config/db.js';
import { ensureSeededDatabase } from '../src/seed/seedData.js';
import { createApp } from '../src/app.js';

const app = createApp();
let initPromise = null;

async function ensureReady() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDatabase();
      await ensureSeededDatabase();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req, res) {
  try {
    await ensureReady();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Init Error]', err);
    return res.status(500).json({
      message: 'Backend initialization failed.',
      error: err.message,
      hint: 'Verify MONGODB_URI and MongoDB Atlas Network Access (0.0.0.0/0) are configured in Vercel Environment Variables.',
    });
  }
}
