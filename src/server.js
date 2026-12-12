import env from './config/env.js';
import { connectDatabase } from './config/db.js';
import { ensureSeededDatabase } from './seed/seedData.js';
import { createApp } from './app.js';

async function startServer() {
  await connectDatabase();
  await ensureSeededDatabase();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[Server] Rajvadi Anish Sinh API running on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Startup error:', err);
  process.exit(1);
});
