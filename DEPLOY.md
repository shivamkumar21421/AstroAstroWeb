# Deployment Guide

## Backend (Render)

1. Create a new **Web Service** on Render connected to this repository.
2. Configure the service settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add the following **Environment Variables** in Render:
   - `MONGODB_URI` — MongoDB Atlas connection string
   - `JWT_SECRET` — strong random secret for signing admin JWTs
   - `ADMIN_USERNAME` — admin login username
   - `ADMIN_PASSWORD` — admin login password
   - `CORS_ORIGIN` — comma-separated allowed frontend origins, e.g.:
     ```
     http://localhost:5173,https://spiffy-narwhal-d29328.netlify.app
     ```
   *(Render sets `PORT` automatically. If `CORS_ORIGIN` is omitted, the backend falls back to `http://localhost:5173`.)*
4. Seed the production database once (from your local machine with the production `MONGODB_URI`, or via Render Shell):
   ```bash
   cd backend
   npm run seed
   ```
5. Verify the backend is live at `https://<your-render-service>.onrender.com/api/health`.

## Frontend (Netlify)

1. Connect this repository to Netlify (`netlify.toml` already configures the build and SPA redirect for `/admin` and `/productDetails/:id`):
   - **Base directory:** `Frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
2. Add the **Environment Variable** in Netlify:
   - `VITE_API_URL` — your deployed Render backend URL (no trailing slash needed), e.g.:
     ```
     https://<your-render-service>.onrender.com
     ```
   *(When `VITE_API_URL` is not set locally, the frontend falls back to `http://localhost:5000`.)*
3. Trigger a redeploy after adding or changing `VITE_API_URL` (Vite embeds env vars at build time).
