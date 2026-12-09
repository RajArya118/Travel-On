# Wanderlust 3D Travel — Backend API

Production REST API built with Node.js, Express, TypeScript, MongoDB/Mongoose, Zod, JWT + HTTP-only cookies, and OpenAPI/Swagger UI.

## Setup

1. Copy `.env.example` to `.env` and set your `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the database (10 destinations, 4 tours, 6 hotels, demo user, and admin account):
   ```bash
   npm run seed
   ```
4. Start development server:
   ```bash
   npm run dev
   ```
   API runs at `http://localhost:5000/api/v1` and Swagger docs at `http://localhost:5000/api/docs`.

## Testing

```bash
npm test
```

## Build

```bash
npm run typecheck
npm run build
```
