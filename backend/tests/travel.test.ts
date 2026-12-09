import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-at-least-16-chars';
process.env.COOKIE_SECRET = 'test-cookie-secret-key-at-least-16-chars';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/wanderlust_travel_test';

import { createApp } from '../src/app.js';
import { Booking } from '../src/models/Booking.js';
import { Inquiry } from '../src/models/Inquiry.js';
import { User } from '../src/models/User.js';
import { seedTravelData } from '../src/seed/seedTravelData.js';

let mongoServer: MongoMemoryServer;
const app = createApp();
const STRONG_PASS = 'Wanderlust!2026';

async function registerAuthenticatedAgent(email = 'traveler@wanderlust.travel') {
  const agent = request.agent(app);
  const csrf1 = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;
  await agent
    .post('/api/v1/auth/register')
    .set('X-CSRF-Token', csrf1)
    .send({
      name: 'Traveler One',
      email,
      password: STRONG_PASS,
      confirmPassword: STRONG_PASS,
      acceptedTerms: true
    });
  const csrfToken = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;
  return { agent, csrfToken };
}

describe('Wanderlust Travel Domain APIs', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
      instance: { launchTimeout: 60000 }
    });
    await mongoose.connect(mongoServer.getUri());
    await seedTravelData();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Booking.deleteMany({});
    await Inquiry.deleteMany({});
  });

  it('returns seeded destinations, tours, and hotels with filtering and 404 handling', async () => {
    const allDest = await request(app).get('/api/v1/destinations');
    expect(allDest.status).toBe(200);
    expect(allDest.body.data).toHaveLength(10);

    const europeDest = await request(app).get('/api/v1/destinations?region=Europe');
    expect(europeDest.status).toBe(200);
    expect(europeDest.body.data.length).toBe(3);

    const searchKyoto = await request(app).get('/api/v1/destinations?search=Kyoto');
    expect(searchKyoto.status).toBe(200);
    expect(searchKyoto.body.data[0].id).toBe('japan');

    const missingDest = await request(app).get('/api/v1/destinations/atlantis');
    expect(missingDest.status).toBe(404);

    const tours = await request(app).get('/api/v1/tours');
    expect(tours.status).toBe(200);
    expect(tours.body.data).toHaveLength(4);

    const hotels = await request(app).get('/api/v1/hotels?tier=Ultra%20Luxury');
    expect(hotels.status).toBe(200);
    expect(hotels.body.data).toHaveLength(2);
  });

  it('blocks unauthenticated access to wishlist and bookings', async () => {
    const agent = request.agent(app);
    const csrf = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;

    const wlRes = await agent.get('/api/v1/wishlist');
    expect(wlRes.status).toBe(401);

    const bkRes = await agent
      .post('/api/v1/bookings')
      .set('X-CSRF-Token', csrf)
      .send({
        type: 'DESTINATION',
        itemId: 'switzerland',
        travelers: 2,
        date: '2026-07-10'
      });
    expect(bkRes.status).toBe(401);
  });

  it('toggles saved destinations in authenticated wishlist', async () => {
    const { agent, csrfToken } = await registerAuthenticatedAgent();

    const addRes = await agent
      .post('/api/v1/wishlist/switzerland')
      .set('X-CSRF-Token', csrfToken);
    expect(addRes.status).toBe(200);
    expect(addRes.body.data).toEqual(['switzerland']);

    const listRes = await agent.get('/api/v1/wishlist');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toEqual(['switzerland']);

    const removeRes = await agent
      .post('/api/v1/wishlist/switzerland')
      .set('X-CSRF-Token', csrfToken);
    expect(removeRes.status).toBe(200);
    expect(removeRes.body.data).toEqual([]);
  });

  it('creates bookings with server-side pricing, WL-XXXXXX reference, and enforces ownership', async () => {
    const { agent: user1, csrfToken: csrf1 } = await registerAuthenticatedAgent('u1@wanderlust.travel');
    const { agent: user2, csrfToken: csrf2 } = await registerAuthenticatedAgent('u2@wanderlust.travel');

    const badRes = await user1
      .post('/api/v1/bookings')
      .set('X-CSRF-Token', csrf1)
      .send({
        type: 'CUSTOM_ROUTE',
        itemId: 'custom',
        stopIds: [],
        travelers: 2,
        date: '2026-06-15'
      });
    expect(badRes.status).toBe(400);

    const createRes = await user1
      .post('/api/v1/bookings')
      .set('X-CSRF-Token', csrf1)
      .send({
        type: 'DESTINATION',
        itemId: 'switzerland',
        travelers: 2,
        date: '2026-07-10'
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.reference).toMatch(/^WL-\d{6}$/);
    expect(createRes.body.data.totalUsd).toBe(4980); // 2490 * 2 computed server-side

    const bookingId = createRes.body.data.id as string;

    // Another user cannot cancel user1's booking
    const forbiddenDel = await user2
      .delete(`/api/v1/bookings/${bookingId}`)
      .set('X-CSRF-Token', csrf2);
    expect(forbiddenDel.status).toBe(403);

    // Owner can cancel
    const ownerDel = await user1
      .delete(`/api/v1/bookings/${bookingId}`)
      .set('X-CSRF-Token', csrf1);
    expect(ownerDel.status).toBe(200);
  });

  it('validates and persists contact and newsletter inquiries', async () => {
    const agent = request.agent(app);
    const csrf = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;

    const badContact = await agent
      .post('/api/v1/inquiries')
      .set('X-CSRF-Token', csrf)
      .send({ type: 'CONTACT', email: 'guest@example.com' });
    expect(badContact.status).toBe(400);

    const okContact = await agent
      .post('/api/v1/inquiries')
      .set('X-CSRF-Token', csrf)
      .send({
        type: 'CONTACT',
        name: 'Elena Vance',
        email: 'elena@example.com',
        subject: 'Swiss Alps Charter',
        message: 'Looking for a 7-day private chalet itinerary in July.'
      });
    expect(okContact.status).toBe(201);

    const news1 = await agent
      .post('/api/v1/inquiries')
      .set('X-CSRF-Token', csrf)
      .send({ type: 'NEWSLETTER', email: 'elena@example.com' });
    expect(news1.status).toBe(201);

    const newsDup = await agent
      .post('/api/v1/inquiries')
      .set('X-CSRF-Token', csrf)
      .send({ type: 'NEWSLETTER', email: 'elena@example.com' });
    expect(newsDup.status).toBe(200);
  });
});
