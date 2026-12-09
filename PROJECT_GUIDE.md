# Wanderlust 3D Travel — Complete Project Guide

## 1. Project Overview & Tech Stack

**Wanderlust 3D Travel** is a full-stack luxury travel platform combining an interactive 3D WebGL frontend with a security-hardened REST API and MongoDB persistence.

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend (`./`)** | React 18, TypeScript, Vite 6, Tailwind CSS, Three.js (`HeroEarth.tsx`, `InteractiveRouteGlobe.tsx`), Framer Motion, GSAP, `lucide-react`, Axios |
| **Backend (`backend/`)** | Node.js, Express 4, TypeScript (`tsx` for dev), Mongoose 8, Zod, Swagger UI (`/api/docs`) |
| **Database** | MongoDB Atlas (production/dev) + `mongodb-memory-server` (automated test suite) |
| **Auth & Security** | `jsonwebtoken` (HTTP-only `wl_session`), `bcryptjs`, `cookie-parser`, double-submit CSRF (`wl_csrf` + `X-CSRF-Token`), `helmet`, `cors` (`credentials: true`), `express-rate-limit`, `nodemailer`, `mongoose.set('sanitizeFilter', true)` |
| **Payments** | Razorpay REST Orders API + HMAC-SHA256 signature verification + raw-body webhook with `webhookEventId` idempotency |
| **Testing & CI/CD** | Vitest + React Testing Library + `jsdom` (frontend), Vitest + Supertest (backend), GitHub Actions (`.github/workflows/ci.yml`) |
| **Deployment** | Vercel (Frontend SPA via `vercel.json`) + Render (Backend API via `render.yaml`) |

---

## 2. Folder Structure

```text
wanderlust-3d-travel/
├── .env.example
├── .github/workflows/ci.yml
├── DEPLOYMENT.md
├── PROJECT_GUIDE.md
├── docs/SYSTEM_ARCHITECTURE.md
├── eslint.config.js
├── index.html
├── package.json
├── render.yaml
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
├── vite.config.ts
├── vitest.config.ts
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── vite-env.d.ts
│   ├── __tests__/
│   │   └── auth.components.test.tsx
│   ├── components/
│   │   ├── DestinationCard.tsx
│   │   ├── admin/
│   │   │   └── AdminDashboard.tsx
│   │   └── auth/
│   │       ├── AuthPages.tsx
│   │       └── ProtectedRoute.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── data/
│   │   └── travelData.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── booking.service.ts
│   │   ├── contact.service.ts
│   │   ├── destination.service.ts
│   │   ├── hotel.service.ts
│   │   ├── tour.service.ts
│   │   └── wishlist.service.ts
│   ├── three/
│   │   ├── HeroEarth.tsx
│   │   └── InteractiveRouteGlobe.tsx
│   └── types/
│       ├── auth.ts
│       └── travel.ts
└── backend/
    ├── .env.example
    ├── README.md
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── src/
    │   ├── app.ts
    │   ├── server.ts
    │   ├── config/
    │   │   ├── database.ts
    │   │   └── env.ts
    │   ├── controllers/
    │   │   ├── admin.controller.ts
    │   │   ├── auth.controller.ts
    │   │   ├── booking.controller.ts
    │   │   ├── contact.controller.ts
    │   │   ├── destination.controller.ts
    │   │   ├── hotel.controller.ts
    │   │   ├── inquiries.controller.ts
    │   │   ├── newsletter.controller.ts
    │   │   ├── payment.controller.ts
    │   │   ├── review.controller.ts
    │   │   ├── tour.controller.ts
    │   │   ├── user.controller.ts
    │   │   └── wishlist.controller.ts
    │   ├── middleware/
    │   │   ├── authenticate.ts
    │   │   ├── authorize.ts
    │   │   ├── csrf.ts
    │   │   ├── errorHandler.ts
    │   │   ├── notFound.ts
    │   │   ├── rateLimiter.ts
    │   │   └── validate.ts
    │   ├── models/
    │   │   ├── Booking.ts
    │   │   ├── Contact.ts
    │   │   ├── Destination.ts
    │   │   ├── Hotel.ts
    │   │   ├── Inquiry.ts
    │   │   ├── Newsletter.ts
    │   │   ├── Payment.ts
    │   │   ├── Review.ts
    │   │   ├── Tour.ts
    │   │   ├── User.ts
    │   │   └── Wishlist.ts
    │   ├── routes/
    │   │   ├── admin.routes.ts
    │   │   ├── auth.routes.ts
    │   │   ├── booking.routes.ts
    │   │   ├── contact.routes.ts
    │   │   ├── destination.routes.ts
    │   │   ├── hotel.routes.ts
    │   │   ├── index.ts
    │   │   ├── inquiries.routes.ts
    │   │   ├── newsletter.routes.ts
    │   │   ├── payment.routes.ts
    │   │   ├── review.routes.ts
    │   │   ├── tour.routes.ts
    │   │   ├── user.routes.ts
    │   │   └── wishlist.routes.ts
    │   ├── seed/
    │   │   ├── seed.ts
    │   │   ├── seedData.ts
    │   │   └── seedTravelData.ts
    │   ├── services/
    │   │   ├── auth.service.ts
    │   │   ├── booking.service.ts
    │   │   ├── email.service.ts
    │   │   └── wishlist.service.ts
    │   ├── types/express.d.ts
    │   ├── utils/
    │   │   ├── ApiError.ts
    │   │   ├── ApiResponse.ts
    │   │   ├── asyncHandler.ts
    │   │   ├── crypto.ts
    │   │   ├── generateToken.ts
    │   │   └── jwt.ts
    │   └── validators/
    │       ├── auth.schema.ts
    │       ├── auth.validator.ts
    │       ├── booking.validator.ts
    │       ├── catalog.validator.ts
    │       ├── contact.validator.ts
    │       ├── payment.schema.ts
    │       ├── review.validator.ts
    │       └── travel.schema.ts
    └── tests/
        ├── api.integration.test.ts
        ├── auth.test.ts
        ├── payments-admin.test.ts
        └── travel.test.ts
```

---

## 3. Architecture & Request Flow

```mermaid
flowchart LR
  User["Browser Client"] --> Vercel["Vercel SPA (dist/)"]
  User -->|"HTTPS + Credentials"| Render["Render HTTPS Proxy (trust proxy = 1)"]
  Render --> Webhook["Raw-Body Webhook (/api/v1/payments/webhook)"]
  Render --> Core["helmet + cors + json + cookieParser + globalRateLimiter"]
  Core --> Csrf["verifyCsrf (wl_csrf vs X-CSRF-Token)"]
  Csrf --> Router["/api/v1/* Routers"]
  Router --> Auth["authenticate & authorize"]
  Auth --> Ctrl["Controllers & Services"]
  Ctrl --> DB["MongoDB Atlas (Mongoose)"]
```

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Express API
  participant M as MongoDB

  B->>S: GET /api/v1/auth/csrf-token
  S-->>B: Set-Cookie wl_csrf + JSON csrfToken
  B->>S: POST /api/v1/auth/login (X-CSRF-Token)
  S->>M: Lookup User + bcrypt.compare
  S-->>B: Set-Cookie wl_session (HttpOnly, Secure, SameSite=None in prod)
  B->>S: POST /api/v1/bookings (wl_session + X-CSRF-Token)
  S->>M: Verify tokenVersion & compute price from catalog
  S-->>B: 201 Created (WL-XXXXXX)
```

---

## 4. Database Models (`backend/src/models/`)

- **`User` (`User.ts`):** `name`, `email` (unique, normalized), `phone`, `passwordHash` (`select: false`), `role` (`'user' | 'admin'`), `isEmailVerified`, `emailVerificationTokenHash` / `ExpiresAt`, `passwordResetTokenHash` / `ExpiresAt`, `tokenVersion`, `refreshTokenHash`, `isActive`. `toJSON` strips all hashes, token fields, and `__v`.
- **`Destination` (`Destination.ts`):** `slug` (unique), `name`, `country`, `region`, `category`, `tagline`, `description`, `price`, `rating`, `reviews`, `duration`, `bestSeason`, `flightTime`, `airportCode`, `lat`, `lng`, `image`, `gallery`, `highlights`, `itinerary`, `isActive`. Text index on `name`, `country`, `tagline`.
- **`Tour` (`Tour.ts`):** `slug` (unique), `title`, `destination`, `country`, `category`, `durationDays`, `groupSize`, `price`, `rating`, `reviews`, `image`, `summary`, `included`, `schedule`, `isActive`.
- **`Hotel` (`Hotel.ts`):** `slug` (unique), `name`, `city`, `country`, `tier`, `pricePerNight`, `rating`, `reviews`, `image`, `amenities`, `suiteType`, `isActive`.
- **`Booking` (`Booking.ts`):** `user` (ref `User`), `reference` (unique `WL-XXXXXX`), `bookingType` (`DESTINATION | TOUR | HOTEL | CUSTOM_ROUTE`), `itemSlug`, `stopSlugs`, `cabinClass`, `nights`, `title`, `subtitle`, `travelers`, `date`, `totalUsd`, `status` (`CONFIRMED | CANCELLED`), `paymentStatus` (`UNPAID | PAID | FAILED | REFUNDED`).
- **`Payment` (`Payment.ts`):** `bookingId` (ref `Booking`), `userId` (ref `User`), `provider`, `orderId` (unique), `paymentId`, `signature` (`select: false`), `amountUsd`, `status`, `webhookEventId` (sparse index).
- **`Wishlist` (`Wishlist.ts`):** Unique `user` with `items` (`itemType`: `DESTINATION | TOUR`, `itemSlug`, `addedAt`).
- **`Review` (`Review.ts`):** Compound unique `{ user, targetType, targetSlug }`, `rating` (1–5), `comment`.
- **`Inquiry` (`Inquiry.ts`), `Contact` (`Contact.ts`), `Newsletter` (`Newsletter.ts`):** Contact briefs and newsletter subscriptions (`resolved` flag on `Inquiry`).

---

## 5. Complete REST API Reference

| Group | Method & Path | Auth / CSRF | Purpose |
| :--- | :--- | :--- | :--- |
| **System** | `GET /api/health` | Public | Render health monitor (`status`, `uptime`, `environment`) |
| **System** | `GET /api/v1/health`, `GET /api/docs` | Public | API v1 health check & OpenAPI Swagger UI |
| **Auth** | `GET /api/v1/auth/csrf-token` | Public | Issues `wl_csrf` cookie + token |
| **Auth** | `POST /api/v1/auth/register` | CSRF + Rate Limit | Registers `'user'`, sends verification email, sets `wl_session` |
| **Auth** | `POST /api/v1/auth/login` | CSRF + Rate Limit | Authenticates user (`rememberMe` extends cookie maxAge) |
| **Auth** | `POST /api/v1/auth/logout` | Auth + CSRF | Increments `tokenVersion` & clears `wl_session` |
| **Auth** | `GET /api/v1/auth/me` | Auth | Returns current user & refreshes `wl_csrf` |
| **Auth** | `POST /api/v1/auth/forgot-password`, `/reset-password` | CSRF + Rate Limit | Enumeration-safe reset link; SHA-256 single-use token + `tokenVersion` bump |
| **Auth** | `POST /api/v1/auth/verify-email`, `/resend-verification` | CSRF (+ Rate Limit) | Verifies SHA-256 email token or resends verification |
| **Users** | `PATCH /api/v1/users/profile`, `/change-password` | Auth + CSRF | Updates `name`/`phone` or rotates password + `tokenVersion` |
| **Users** | `GET /api/v1/users/admin/overview` | Auth + `admin` | Returns admin email and total user count |
| **Catalog** | `GET /api/v1/destinations`, `/:slug` | Public | Filter by `search`, `region`, `category`, `minPrice`/`maxPrice`, `rating`, `sort`, pagination |
| **Catalog** | `GET /api/v1/tours`, `/:slug` | Public | Filter by `search`, `category`, price/rating, `sort`, pagination |
| **Catalog** | `GET /api/v1/hotels`, `/:slug` | Public | Filter by `search`, `tier`, price/rating, `sort`, pagination |
| **Wishlist** | `GET /api/v1/wishlist`, `POST /:destinationId`, `POST /toggle` | Auth (+ CSRF) | Syncs saved destination/tour slugs |
| **Bookings** | `GET /api/v1/bookings`, `GET /:id`, `POST /`, `PATCH /:id/cancel`, `DELETE /:id` | Auth (+ CSRF) | Server-side pricing, `WL-XXXXXX` ref, owner-only read/cancel |
| **Payments** | `POST /api/v1/payments/create-order`, `POST /verify` | Auth + CSRF | Reads `Booking.totalUsd` from DB; verifies HMAC-SHA256 (`503` if unconfigured) |
| **Payments** | `POST /api/v1/payments/webhook` | Raw Body + HMAC | Verifies `x-razorpay-signature` with `webhookEventId` deduplication |
| **Inquiries** | `POST /api/v1/inquiries`, `/contact`, `/newsletter/subscribe` | CSRF + Rate Limit | Persists contact briefs and newsletter signups |
| **Reviews** | `GET /api/v1/reviews`, `POST /api/v1/reviews` | Public / Auth+CSRF | Lists reviews; creates 1–5 review & updates aggregate rating |
| **Admin** | `GET /api/v1/admin/stats`, `/bookings`, `PATCH /bookings/:id/status`, `GET /inquiries`, `PATCH /inquiries/:id/resolve`, `/destinations`, `/tours`, `/hotels` | Auth + `admin` (+ CSRF) | Telemetry, booking/inquiry management, catalog CRUD & soft deactivation |

---

## 6. Security & Auth Design

- **HTTP-Only Session Cookies:** `wl_session` stores the signed JWT (`{ userId, role, tokenVersion }`). No tokens or passwords are stored in `localStorage`.
- **Cross-Origin Production Cookies:** In `NODE_ENV=production`, both `wl_session` and `wl_csrf` use `secure: true` and `sameSite: 'none'` (with `app.set('trust proxy', 1)` for Render).
- **Double-Submit CSRF:** `verifyCsrf` checks `wl_csrf` cookie against the `X-CSRF-Token` header using `crypto.timingSafeEqual` on all mutating `/api/v1/*` routes.
- **Token Version Revocation:** Logout, password reset, and password change increment `User.tokenVersion`, immediately invalidating prior JWT sessions.
- **Server-Side Pricing:** `booking.service.ts` ignores client totals and computes `totalUsd` from MongoDB catalog records (`Business: 1x`, `First: 1.45x`, `Private Jet: 2.3x`).
- **Rate Limiting & Sanitization:** `express-rate-limit` (`globalRateLimiter`, `authSensitiveLimiter`, `publicFormRateLimiter`), `helmet`, strict CORS allowlist, and `mongoose.set('sanitizeFilter', true)`.

---

## 7. Local Setup, Seeding & Testing Commands

```bash
# 1. Install dependencies
npm install
cd backend && npm install

# 2. Configure environment variables
# Copy .env.example -> .env (root) and backend/.env.example -> backend/.env

# 3. Seed MongoDB (10 destinations, 4 tours, 6 hotels, demo & admin users)
cd backend && npm run seed

# 4. Run development servers
# Terminal 1 (backend on :5000): cd backend && npm run dev
# Terminal 2 (frontend on :5173): npm run dev

# 5. Run typecheck, lint, tests & production builds
cd backend && npm run typecheck && npm run build && npm test
cd .. && npx tsc --noEmit && npm run lint && npm test && npm run build
```

---

## 8. Production Deployment Summary

1. **MongoDB Atlas:** Provision M0 cluster, create DB user, allow `0.0.0.0/0` in Network Access, and run `npm run seed` from `backend/`.
2. **Render (`render.yaml`):** Web Service with `rootDir: backend`, `buildCommand: npm install && npm run build`, `startCommand: npm start`, `healthCheckPath: /api/health`, `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `COOKIE_SECRET`, `CLIENT_URL`.
3. **Vercel (`vercel.json`):** Vite preset, `rootDir: ./`, `npm run build`, output `dist`, and `VITE_API_URL=https://<your-render-app>.onrender.com/api/v1`.
4. **Post-Deploy:** Set Render's `CLIENT_URL` to your live Vercel URL, verify `GET /api/health`, and test cross-origin login/booking persistence.
