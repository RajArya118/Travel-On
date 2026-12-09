# Wanderlust 3D Travel — Production Deployment Guide (Vercel + Render)

## Step 1: Provision MongoDB Atlas
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write permissions and save the username and password.
3. Under **Network Access**, add `0.0.0.0/0` so Render's dynamic outbound IPs can connect.
4. Copy the connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/wanderlust?retryWrites=true&w=majority`).
5. Seed the initial 10 destinations, 4 tours, 6 hotels, demo member, and admin user from your local machine:
   ```bash
   cd backend
   # Set MONGODB_URI in backend/.env
   npm run seed
   ```

---

## Step 2: Deploy Backend to Render
Deploy using the root `render.yaml` Blueprint or configure a Web Service manually:
- **Root Directory:** `backend`
- **Runtime:** `Node`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`

### Required Backend Environment Variables (Render Dashboard)
| Variable | Example / Notes |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `5000` (Render also injects `PORT` automatically) |
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Random 32+ character secret |
| `JWT_ACCESS_SECRET` | Random 32+ character secret |
| `JWT_REFRESH_SECRET` | Random 32+ character secret |
| `COOKIE_SECRET` | Random 32+ character secret |
| `CLIENT_URL` | `https://your-wanderlust-app.vercel.app` (comma-separate multiple origins or include `https://*.vercel.app`) |
| `EMAIL_HOST` | Optional SMTP host (e.g. `smtp.resend.com` / `smtp.gmail.com`) |
| `EMAIL_PORT` | `587` |
| `EMAIL_USER` | Optional SMTP username |
| `EMAIL_PASSWORD` | Optional SMTP password / app key |
| `EMAIL_FROM` | `noreply@wanderlust.travel` |

---

## Step 3: Deploy Frontend to Vercel
1. Import the repository into [Vercel](https://vercel.com).
2. Configure project settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add the environment variable:
   - `VITE_API_URL` = `https://your-wanderlust-api.onrender.com/api/v1`
4. Deploy. `vercel.json` handles SPA route rewrites and immutable asset caching.

---

## Step 4: Post-Deploy Smoke Test
1. **CORS Sync:** Copy your live Vercel URL (e.g. `https://wanderlust-3d.vercel.app`) into Render's `CLIENT_URL` environment variable and redeploy Render if needed.
2. **Health Check:** Open `https://your-wanderlust-api.onrender.com/api/health` and confirm `{ "status": "ok", "environment": "production" }`.
3. **3D & Catalog Check:** Open your Vercel URL, confirm the Three.js `HeroEarth` and `InteractiveRouteGlobe` render cleanly and destinations load from MongoDB.
4. **Cross-Origin Auth & Cookies:** Register or sign in on the Vercel site, refresh the page, and confirm you remain signed in (verifies `SameSite=None; Secure; HttpOnly` cookies and `X-CSRF-Token` work across Vercel ↔ Render).
