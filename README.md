# Rajvadi Anish Sinh — Backend API

Node.js, Express, and MongoDB Atlas API powering the Rajvadi Anish Sinh wedding photography platform, Admin Dashboard, and Private Client Gallery delivery system.

## Deployment (Vercel Serverless or Render)

### Required Environment Variables
Set these in your hosting dashboard (**Vercel Project Settings → Environment Variables** or **Render Environment**):
- `NODE_ENV=production`
- `MONGODB_URI=<your MongoDB Atlas connection string with /rajvadi_anish_sinh?retryWrites=true&w=majority>`
- `CLIENT_URL=https://<your-vercel-frontend-domain>`
- `JWT_SECRET=<strong random secret>`
- `GALLERY_JWT_SECRET=<strong random secret>`
- `MEDIA_SIGNING_SECRET=<strong random secret>`
- `SEED_ADMIN_EMAIL=admin@rajvadianishsinh.in`
- `SEED_ADMIN_PASSWORD=<strong password>`
- Recommended for persistent media uploads: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

> **Important:** In **MongoDB Atlas → Network Access**, add `0.0.0.0/0` so Vercel/Render serverless IPs can connect to your database.

### Vercel Serverless Deployment
- `vercel.json` + `api/index.js` are pre-configured (`includeFiles: "uploads/public/demo/**"`).
- After deploying, verify `GET /api/health` returns `{"status":"ok","brand":"Rajvadi Anish Sinh"}`.

### Render Deployment
- `render.yaml` is pre-configured (`npm install` → `npm start`, health check `/api/health`).
