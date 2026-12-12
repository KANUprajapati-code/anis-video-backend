# Rajvadi Anish Sinh — Backend API

Node.js, Express, and MongoDB Atlas API powering the Rajvadi Anish Sinh wedding photography platform, Admin Dashboard, and Private Client Gallery delivery system.

## Render Deployment

1. Connect `KANUprajapati-code/anis-video-backend` to **Render** as a Web Service (uses `render.yaml`).
2. Set the required environment variables in Render Dashboard:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas connection string>`
   - `CLIENT_URL=https://<your-vercel-domain>`
   - `SERVER_PUBLIC_URL=https://<your-render-service>.onrender.com`
   - `SEED_ADMIN_EMAIL=admin@rajvadianishsinh.in`
   - `SEED_ADMIN_PASSWORD=<strong password>`
   - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (recommended for persistent uploads on Render)
   - Optional: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL_TO`
3. Deploy and verify `GET /api/health`.
