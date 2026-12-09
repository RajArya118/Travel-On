# Wanderlust 3D Travel — System Architecture Document

## 1. High-Level Architecture Overview

Wanderlust 3D Travel is a modular full-stack web application split into two deployable units within a single repository:

1. **Frontend SPA (`./`):** React 18 + TypeScript + Vite + Tailwind CSS + Three.js (`HeroEarth.tsx`, `InteractiveRouteGlobe.tsx`) hosted on **Vercel** (`vercel.json`).
   - Renders 3D WebGL globes, destination cards (`DestinationCard.tsx`), and multi-view travel flows (`PageRoute` state in `src/App.tsx`).
   - Communicates with the backend via `src/services/api.ts` (`credentials: 'include'`) and falls back gracefully to static data (`src/data/travelData.ts`) and `localStorage` (`wanderlust_favorites`, `wanderlust_bookings`) when unauthenticated or offline.
2. **Backend REST API (`backend/`):** Node.js + Express + TypeScript + Mongoose hosted on **Render** (`render.yaml`, `rootDir: backend`).
   - Exposes `/api/health` for Render health monitoring, `/api/docs` for OpenAPI/Swagger UI, and `/api/v1/*` for authentication, user management, travel catalog, bookings, payments, wishlists, reviews, inquiries, and admin operations.
3. **Database:** **MongoDB Atlas** accessed via Mongoose (`backend/src/config/database.ts`) with `strictQuery: true` and `sanitizeFilter: true`.

---

## 2. System & Request Flow Diagrams

### 2.1 Production Request Pipeline

```mermaid
flowchart LR
  Client["Browser Client"] --> Vercel["Vercel SPA (dist/)"]
  Client -->|"HTTPS + Credentials"| Render["Render HTTPS Proxy (trust proxy = 1)"]
  Render --> Webhook["Raw-Body Webhook (/api/v1/payments/webhook)"]
  Render --> Middleware["Express Middleware (helmet, cors, json, cookieParser, globalRateLimiter)"]
  Middleware --> Csrf["verifyCsrf (X-CSRF-Token vs wl_csrf)"]
  Csrf --> Routes["/api/v1/* Routers"]
  Routes --> Auth["authenticate & authorize"]
  Auth --> Controllers["Controllers & Services"]
  Controllers --> Mongoose["Mongoose Models (sanitizeFilter = true)"]
  Mongoose --> Mongo["MongoDB Atlas"]
```

### 2.2 Authentication, CSRF & Session Revocation Sequence

```mermaid
sequenceDiagram
  participant U as User Browser
  participant API as Express API (/api/v1)
  participant DB as MongoDB (User)

  U->>API: GET /api/v1/auth/csrf-token
  API-->>U: Set-Cookie wl_csrf (SameSite=None in prod) + JSON csrfToken

  U->>API: POST /api/v1/auth/login (X-CSRF-Token + credentials)
  API->>API: verifyCsrf (timingSafeEqual)
  API->>DB: Find User (+passwordHash) & bcrypt.compare
  DB-->>API: Valid User (role, tokenVersion)
  API-->>U: Set-Cookie wl_session (HttpOnly, Secure, SameSite=None) + rotate wl_csrf

  U->>API: POST /api/v1/bookings (wl_session + X-CSRF-Token)
  API->>API: verifyCsrf -> authenticate (verifySessionToken)
  API->>DB: Verify user.tokenVersion === payload.tokenVersion
  DB-->>API: Active User
  API-->>U: 201 Created (WL-XXXXXX booking)

  U->>API: POST /api/v1/auth/logout
  API->>DB: Increment user.tokenVersion ($inc: 1)
  API-->>U: Clear wl_session cookie (prior JWTs invalidated)
```

---

## 3. Database Schema & Relationships

All models reside in `backend/src/models/`:

| Model (`File`) | Key Fields | Indexes & Sensitive-Field Protection |
| :--- | :--- | :--- |
| **`User`** (`User.ts`) | `name`, `email`, `phone`, `passwordHash`, `role` (`user` \| `admin`), `isEmailVerified`, `emailVerificationTokenHash`, `emailVerificationExpiresAt`, `passwordResetTokenHash`, `passwordResetExpiresAt`, `tokenVersion`, `refreshTokenHash`, `isActive` | Unique `email`; sparse indexes on `passwordResetTokenHash` and `emailVerificationTokenHash`; `select: false` + `toJSON` transform strips `passwordHash`, all token hashes/expiries, and `__v`. |
| **`Destination`** (`Destination.ts`) | `slug`, `name`, `country`, `region`, `category`, `price`, `rating`, `reviews`, `lat`, `lng`, `airportCode`, `gallery`, `highlights`, `itinerary`, `isActive` | Unique `slug`; text index on `name`, `country`, `tagline`. |
| **`Tour`** (`Tour.ts`) | `slug`, `title`, `destination`, `country`, `category`, `durationDays`, `groupSize`, `price`, `rating`, `reviews`, `included`, `schedule`, `isActive` | Unique `slug`; text index on `title`, `destination`, `country`, `summary`. |
| **`Hotel`** (`Hotel.ts`) | `slug`, `name`, `city`, `country`, `tier`, `pricePerNight`, `rating`, `reviews`, `amenities`, `suiteType`, `isActive` | Unique `slug`; text index on `name`, `city`, `country`, `suiteType`. |
| **`Booking`** (`Booking.ts`) | `user` (ref `User`), `reference` (`WL-XXXXXX`), `bookingType`, `itemSlug`, `stopSlugs`, `cabinClass`, `nights`, `travelers`, `date`, `totalUsd`, `status`, `paymentStatus` (`UNPAID` \| `PAID` \| `FAILED` \| `REFUNDED`) | Indexed on `user`; unique `reference`. |
| **`Payment`** (`Payment.ts`) | `bookingId` (ref `Booking`), `userId` (ref `User`), `provider` (`razorpay` \| `stripe`), `orderId`, `paymentId`, `signature`, `amountUsd`, `status`, `webhookEventId` | Indexed on `bookingId`, `userId`; unique `orderId`; sparse index on `webhookEventId`; `signature` has `select: false`. |
| **`Wishlist`** (`Wishlist.ts`) | `user` (ref `User`), `items` (`itemType`: `DESTINATION` \| `TOUR`, `itemSlug`, `addedAt`) | Unique `user` (one wishlist document per user). |
| **`Review`** (`Review.ts`) | `user` (ref `User`), `userName`, `targetType`, `targetSlug`, `rating` (1–5), `comment` | Compound unique index on `{ user, targetType, targetSlug }` to prevent duplicate reviews. |
| **`Inquiry`** (`Inquiry.ts`) | `type` (`CONTACT` \| `NEWSLETTER`), `name`, `email`, `subject`, `message`, `resolved` | Compound index on `{ type, email }`. |
| **`Contact`** / **`Newsletter`** | `Contact.ts` (`name`, `email`, `subject`, `message`, `status`), `Newsletter.ts` (`email`, `subscribedAt`, `isActive`) | Unique `email` on `Newsletter`. |

---

## 4. API & Security Architecture (`/api/v1`)

### 4.1 Route Groups
- **Health & Docs:** `GET /api/health` (Render health check), `GET /api/v1/health`, `GET /api/docs` (Swagger UI).
- **Auth (`/api/v1/auth`):** `GET /csrf-token`, `POST /register` (forces `role: 'user'`), `POST /login`, `POST /logout`, `GET /me`, `POST /forgot-password`, `POST /reset-password`, `POST /verify-email`, `POST /resend-verification`.
- **Users (`/api/v1/users`):** `PATCH /profile`, `PATCH /change-password` (increments `tokenVersion` and rotates `wl_session`), `GET /admin/overview` (`authorize('admin')`).
- **Catalog (`/api/v1/destinations`, `/tours`, `/hotels`):** Public read endpoints supporting `search`, `region`, `category`, `tier`, price/rating filters, `sort`, and pagination.
- **Bookings & Wishlist (`/api/v1/bookings`, `/api/v1/wishlist`):**
  - Protected by `authenticate` and `verifyCsrf`.
  - **Server-Side Pricing (`booking.service.ts`):** Ignores client-supplied totals. Reads current prices from MongoDB for `DESTINATION`, `TOUR`, `HOTEL`, and `CUSTOM_ROUTE` (applying cabin multipliers: `Business = 1`, `First = 1.45`, `Private Jet = 2.3`), generates unique `WL-XXXXXX` references, and enforces `booking.user === req.user.id` on read/cancel.
- **Payments (`/api/v1/payments`):**
  - `POST /create-order` & `POST /verify`: Protected + CSRF; reads `Booking.totalUsd` from MongoDB, returns `503` if gateway keys are unconfigured, and verifies HMAC-SHA256 signatures with `crypto.timingSafeEqual`.
  - `POST /webhook`: Mounted with `express.raw({ type: 'application/json' })` prior to `express.json()` and `verifyCsrf`, verifying `x-razorpay-signature` and deduplicating via `webhookEventId`.
- **Inquiries, Reviews & Admin (`/api/v1/inquiries`, `/contact`, `/newsletter`, `/reviews`, `/admin`):**
  - Public forms protected by `publicFormRateLimiter` and Zod schemas.
  - Admin routes (`/api/v1/admin/*`) enforce `authenticate` + `authorize('admin')` for `/stats`, `/bookings`, `/bookings/:id/status`, `/inquiries`, `/inquiries/:id/resolve`, and catalog CRUD/soft-deactivation.

### 4.2 Security Controls & Guest Fallback
- **Cookies & CSRF:** `wl_session` (`HttpOnly`) and `wl_csrf` (`SameSite=None; Secure` in production, `Lax` in development) paired with double-submit `X-CSRF-Token` validation (`csrf.ts`).
- **Rate Limiting (`rateLimiter.ts`):** `globalRateLimiter` (`300` req / 15m), `authSensitiveLimiter` (`25` req / 15m), and `publicFormRateLimiter` (`20` req / 15m).
- **CORS Allowlist (`app.ts`):** Validates `CLIENT_URL` / `FRONTEND_URL` origins (supporting comma-separated lists and `https://*.vercel.app`) with `credentials: true`.
- **Frontend Guest Fallback (`src/App.tsx`):** When unauthenticated or offline, catalog views fall back to `src/data/travelData.ts` and wishlist/booking state persists in `localStorage` (`wanderlust_favorites`, `wanderlust_bookings`).

---

## 5. Deployment & Scalability Notes

- **Reverse Proxy & Cross-Origin Sessions:** `app.set('trust proxy', 1)` in `backend/src/app.ts` ensures Render's HTTPS load balancer forwards client IPs to `express-rate-limit` and allows `Secure` cookies over TLS termination.
- **Frontend Bundle Splitting (`vite.config.ts`):** `manualChunks` separates `three` (`477.58 kB`), `react-vendor` (`134.65 kB`), `icons` (`20.88 kB`), and `motion` (`1.00 kB`) from the main `index` bundle (`169.23 kB`) for parallel caching on Vercel's edge CDN (`vercel.json` sets immutable `Cache-Control` on `/assets/*` and SPA rewrites to `/index.html`).
- **CI/CD (`.github/workflows/ci.yml`):** Runs `tsc --noEmit`, ESLint, Vitest unit/integration tests, and production builds for both `backend/` and `./` on push/PR.
- **Extension Points:**
  - **Caching:** Add Redis-backed read caching in `destination.controller.ts`, `tour.controller.ts`, and `hotel.controller.ts` for high-traffic catalog queries.
  - **Multi-Provider Payments:** `Payment.provider` already supports `'razorpay' | 'stripe'` for adding Stripe PaymentIntents alongside Razorpay.
  - **Distributed Rate Limiting:** Swap `express-rate-limit` default memory store for a Redis store if scaling `backend/` horizontally across multiple Render instances.
