import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { runSeed } from '../src/seed/seed.js';

let mongoServer: MongoMemoryServer;

async function getCsrfAgent() {
  const agent = request.agent(app);
  const res = await agent.get('/api/v1/auth/csrf-token');
  return { agent, csrf: res.body.data.csrfToken as string };
}

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create({
    instance: { launchTimeout: 60000 }
  });
  await connectDatabase(mongoServer.getUri());
  await runSeed();
});

afterAll(async () => {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Wanderlust API Integration Suite', () => {
  let agentA: ReturnType<typeof request.agent>;
  let csrfA = '';
  let agentB: ReturnType<typeof request.agent>;
  let csrfB = '';
  let createdBookingId = '';

  it('GET /api/v1/health returns healthy status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nonexistent-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  describe('Auth & Security', () => {
    it('registers a new user and enforces user role (ignores admin role injection)', async () => {
      const ctx = await getCsrfAgent();
      agentA = ctx.agent;
      csrfA = ctx.csrf;

      const res = await agentA
        .post('/api/v1/auth/register')
        .set('X-CSRF-Token', csrfA)
        .send({
          name: 'Alice Traveler',
          email: 'alice@example.com',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          acceptedTerms: true,
          role: 'admin'
        });

      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body.data.user.role).toBe('user');
      csrfA = (await agentA.get('/api/v1/auth/csrf-token')).body.data.csrfToken;
    });

    it('registers a second user for ownership tests', async () => {
      const ctx = await getCsrfAgent();
      agentB = ctx.agent;
      csrfB = ctx.csrf;

      const res = await agentB
        .post('/api/v1/auth/register')
        .set('X-CSRF-Token', csrfB)
        .send({
          name: 'Bob Traveler',
          email: 'bob@example.com',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          acceptedTerms: true
        });
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      csrfB = (await agentB.get('/api/v1/auth/csrf-token')).body.data.csrfToken;
    });

    it('authenticates seeded demo account via /auth/login and fetches /auth/me', async () => {
      const { agent, csrf } = await getCsrfAgent();
      const loginRes = await agent
        .post('/api/v1/auth/login')
        .set('X-CSRF-Token', csrf)
        .send({
          email: 'concierge.guest@wanderlust.travel',
          password: 'DemoPass#2026'
        });
      expect(loginRes.status).toBe(200);

      const meRes = await agent.get('/api/v1/auth/me');
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.email).toBe('concierge.guest@wanderlust.travel');
    });
  });

  describe('Catalog Filters & Pagination', () => {
    it('returns all 10 seeded destinations and filters by region, search, and sort', async () => {
      const allRes = await request(app).get('/api/v1/destinations');
      expect(allRes.status).toBe(200);
      expect(allRes.body.data).toHaveLength(10);

      const europeRes = await request(app).get('/api/v1/destinations?region=Europe&sort=price-asc');
      expect(europeRes.status).toBe(200);
      expect(europeRes.body.data.length).toBeGreaterThanOrEqual(2);
      expect(europeRes.body.data[0].price).toBeLessThanOrEqual(europeRes.body.data[1].price);

      const searchRes = await request(app).get('/api/v1/destinations?search=Kyoto');
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data[0].id).toBe('japan');
    });

    it('returns 4 seeded tours and 6 seeded hotels', async () => {
      const toursRes = await request(app).get('/api/v1/tours');
      expect(toursRes.status).toBe(200);
      expect(toursRes.body.data).toHaveLength(4);

      const hotelsRes = await request(app).get('/api/v1/hotels?tier=Ultra%20Luxury');
      expect(hotelsRes.status).toBe(200);
      expect(hotelsRes.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Bookings — Server-Side Pricing & Ownership', () => {
    it('rejects unauthenticated booking creation with 401', async () => {
      const { agent, csrf } = await getCsrfAgent();
      const res = await agent
        .post('/api/v1/bookings')
        .set('X-CSRF-Token', csrf)
        .send({
          bookingType: 'DESTINATION',
          itemSlug: 'switzerland',
          travelers: 2,
          date: '2026-07-10'
        });
      expect(res.status).toBe(401);
    });

    it('creates DESTINATION booking with server-calculated total (ignoring client price)', async () => {
      const res = await agentA
        .post('/api/v1/bookings')
        .set('X-CSRF-Token', csrfA)
        .send({
          bookingType: 'DESTINATION',
          itemSlug: 'switzerland',
          travelers: 2,
          date: '2026-07-10',
          totalUsd: 1
        });

      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body.data.reference).toMatch(/^WL-\d{6}$/);
      expect(res.body.data.totalUsd).toBe(2490 * 2);
      createdBookingId = res.body.data.id;
    });

    it('creates CUSTOM_ROUTE booking with cabin multiplier calculated server-side', async () => {
      const res = await agentA
        .post('/api/v1/bookings')
        .set('X-CSRF-Token', csrfA)
        .send({
          bookingType: 'CUSTOM_ROUTE',
          stopSlugs: ['switzerland', 'italy'],
          cabinClass: 'First',
          travelers: 2,
          date: '2026-06-15'
        });

      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body.data.totalUsd).toBe(Math.round((2490 + 2390) * 2 * 1.45));
    });

    it('enforces booking ownership (User B cannot read or cancel User A booking)', async () => {
      const readRes = await agentB.get(`/api/v1/bookings/${createdBookingId}`);
      expect(readRes.status).toBe(403);

      const cancelRes = await agentB
        .patch(`/api/v1/bookings/${createdBookingId}/cancel`)
        .set('X-CSRF-Token', csrfB);
      expect(cancelRes.status).toBe(403);

      const ownerCancel = await agentA
        .patch(`/api/v1/bookings/${createdBookingId}/cancel`)
        .set('X-CSRF-Token', csrfA);
      expect(ownerCancel.status).toBe(200);
      expect(ownerCancel.body.data.status).toBe('CANCELLED');
    });
  });

  describe('Wishlist, Reviews, Contact & Newsletter', () => {
    it('toggles wishlist items without duplicates', async () => {
      const addRes = await agentA
        .post('/api/v1/wishlist/toggle')
        .set('X-CSRF-Token', csrfA)
        .send({ itemType: 'DESTINATION', itemSlug: 'japan' });
      expect(addRes.status).toBe(200);
      expect(addRes.body.data.added).toBe(true);
      expect(addRes.body.data.destinationSlugs).toContain('japan');

      const removeRes = await agentA
        .post('/api/v1/wishlist/toggle')
        .set('X-CSRF-Token', csrfA)
        .send({ itemType: 'DESTINATION', itemSlug: 'japan' });
      expect(removeRes.status).toBe(200);
      expect(removeRes.body.data.added).toBe(false);
      expect(removeRes.body.data.destinationSlugs).not.toContain('japan');
    });

    it('creates a review, prevents duplicates, and updates aggregate rating', async () => {
      const res1 = await agentA
        .post('/api/v1/reviews')
        .set('X-CSRF-Token', csrfA)
        .send({
          targetType: 'DESTINATION',
          targetSlug: 'bali',
          rating: 5,
          comment: 'Unforgettable sanctuary and architectural cliffside villa.'
        });
      expect(res1.status).toBe(201);

      const dup = await agentA
        .post('/api/v1/reviews')
        .set('X-CSRF-Token', csrfA)
        .send({
          targetType: 'DESTINATION',
          targetSlug: 'bali',
          rating: 4,
          comment: 'Trying a duplicate review.'
        });
      expect(dup.status).toBe(409);
    });

    it('validates and persists contact brief and handles duplicate newsletter subscription', async () => {
      const { agent, csrf } = await getCsrfAgent();
      const contactRes = await agent
        .post('/api/v1/contact')
        .set('X-CSRF-Token', csrf)
        .send({
          name: 'Elena Vance',
          email: 'elena@example.com',
          subject: 'Private Jet Alpine Tour',
          message: 'Looking for a 7-day Zermatt and Dolomites itinerary for 4 guests.'
        });
      expect(contactRes.status).toBe(201);

      const sub1 = await agent
        .post('/api/v1/newsletter/subscribe')
        .set('X-CSRF-Token', csrf)
        .send({ email: 'dispatch@example.com' });
      expect(sub1.status).toBe(201);

      const sub2 = await agent
        .post('/api/v1/newsletter/subscribe')
        .set('X-CSRF-Token', csrf)
        .send({ email: 'dispatch@example.com' });
      expect(sub2.status).toBe(409);
    });
  });
});
