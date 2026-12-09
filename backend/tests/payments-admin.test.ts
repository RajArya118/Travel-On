import crypto from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-at-least-16-chars';
process.env.COOKIE_SECRET = 'test-cookie-secret-key-at-least-16-chars';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/wanderlust_payments_test';

import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { Booking } from '../src/models/Booking.js';
import { Inquiry } from '../src/models/Inquiry.js';
import { Payment } from '../src/models/Payment.js';
import { User } from '../src/models/User.js';
import { seedTravelData } from '../src/seed/seedTravelData.js';

let mongoServer: MongoMemoryServer;
const app = createApp();
const STRONG_PASS = 'Wanderlust!2026';

async function createAuthedAgent(email: string, role: 'user' | 'admin' = 'user') {
  const agent = request.agent(app);
  const csrf1 = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;
  await agent
    .post('/api/v1/auth/register')
    .set('X-CSRF-Token', csrf1)
    .send({
      name: role === 'admin' ? 'Admin User' : 'Standard User',
      email,
      password: STRONG_PASS,
      confirmPassword: STRONG_PASS,
      acceptedTerms: true
    });

  if (role === 'admin') {
    await User.findOneAndUpdate({ email }, { role: 'admin' });
    const csrfLogin = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;
    await agent
      .post('/api/v1/auth/login')
      .set('X-CSRF-Token', csrfLogin)
      .send({ email, password: STRONG_PASS });
  }

  const csrfToken = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;
  return { agent, csrfToken };
}

describe('Payments & Admin Dashboard Suite', () => {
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
    await Payment.deleteMany({});
    await Inquiry.deleteMany({});
    env.RAZORPAY_KEY_ID = '';
    env.RAZORPAY_KEY_SECRET = '';
    env.RAZORPAY_WEBHOOK_SECRET = '';
    vi.restoreAllMocks();
  });

  it('returns 503 when payment gateway keys are not configured', async () => {
    const { agent, csrfToken } = await createAuthedAgent('payer@wanderlust.travel');
    const bkRes = await agent
      .post('/api/v1/bookings')
      .set('X-CSRF-Token', csrfToken)
      .send({
        type: 'DESTINATION',
        itemId: 'switzerland',
        travelers: 2,
        date: '2026-07-10'
      });
    const bookingId = bkRes.body.data.id as string;

    const orderRes = await agent
      .post('/api/v1/payments/create-order')
      .set('X-CSRF-Token', csrfToken)
      .send({ bookingId });
    expect(orderRes.status).toBe(503);
  });

  it('creates payment order from MongoDB booking total and verifies HMAC signature', async () => {
    env.RAZORPAY_KEY_ID = 'rzp_test_key_123';
    env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_456';

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'order_test_999', amount: 498000, currency: 'USD' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    );

    const { agent, csrfToken } = await createAuthedAgent('buyer@wanderlust.travel');
    const bkRes = await agent
      .post('/api/v1/bookings')
      .set('X-CSRF-Token', csrfToken)
      .send({
        type: 'DESTINATION',
        itemId: 'switzerland',
        travelers: 2,
        date: '2026-07-10'
      });
    const bookingId = bkRes.body.data.id as string;

    const orderRes = await agent
      .post('/api/v1/payments/create-order')
      .set('X-CSRF-Token', csrfToken)
      .send({ bookingId });
    expect(orderRes.status).toBe(201);
    expect(orderRes.body.data.orderId).toBe('order_test_999');
    expect(orderRes.body.data.amountUsd).toBe(4980);

    // Invalid signature must fail with 400
    const badVerify = await agent
      .post('/api/v1/payments/verify')
      .set('X-CSRF-Token', csrfToken)
      .send({
        bookingId,
        orderId: 'order_test_999',
        paymentId: 'pay_test_111',
        signature: 'invalid_sig'
      });
    expect(badVerify.status).toBe(400);

    // Valid HMAC signature must succeed and mark booking PAID
    const validSig = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update('order_test_999|pay_test_111')
      .digest('hex');

    const okVerify = await agent
      .post('/api/v1/payments/verify')
      .set('X-CSRF-Token', csrfToken)
      .send({
        bookingId,
        orderId: 'order_test_999',
        paymentId: 'pay_test_111',
        signature: validSig
      });
    expect(okVerify.status).toBe(200);
    expect(okVerify.body.data.paymentStatus).toBe('PAID');
  });

  it('verifies raw-body webhook signature and prevents duplicate event processing', async () => {
    env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test_secret_789';

    const user = await User.create({
      name: 'Webhook Guest',
      email: 'wh@wanderlust.travel',
      passwordHash: 'hash',
      role: 'user'
    });
    const booking = await Booking.create({
      user: user._id,
      reference: 'WL-777888',
      bookingType: 'DESTINATION',
      itemSlug: 'japan',
      title: 'Kyoto & Tokyo',
      subtitle: 'Japan • 8 Days',
      travelers: 1,
      date: '2026-09-01',
      totalUsd: 2680
    });
    await Payment.create({
      bookingId: booking._id,
      userId: user._id,
      provider: 'razorpay',
      orderId: 'order_wh_001',
      amountUsd: 2680,
      status: 'CREATED'
    });

    const rawPayload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_wh_001', order_id: 'order_wh_001' } } }
    });
    const whSig = crypto
      .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawPayload)
      .digest('hex');

    // Invalid signature rejected
    const badWh = await request(app)
      .post('/api/v1/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'bad_sig')
      .send(rawPayload);
    expect(badWh.status).toBe(400);

    // Valid signature processes event
    const okWh = await request(app)
      .post('/api/v1/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', whSig)
      .set('x-razorpay-event-id', 'evt_unique_001')
      .send(rawPayload);
    expect(okWh.status).toBe(200);
    expect(okWh.body.data.processed).toBe(true);

    const updatedBooking = await Booking.findById(booking._id);
    expect(updatedBooking?.paymentStatus).toBe('PAID');

    // Duplicate event id is safely ignored
    const dupWh = await request(app)
      .post('/api/v1/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', whSig)
      .set('x-razorpay-event-id', 'evt_unique_001')
      .send(rawPayload);
    expect(dupWh.status).toBe(200);
    expect(dupWh.body.data.duplicate).toBe(true);
  });

  it('enforces admin RBAC (403 for user, 200 for admin) and manages bookings/inquiries', async () => {
    const { agent: userAgent, csrfToken: userCsrf } = await createAuthedAgent(
      'std@wanderlust.travel',
      'user'
    );
    const { agent: adminAgent, csrfToken: adminCsrf } = await createAuthedAgent(
      'boss@wanderlust.travel',
      'admin'
    );

    const userStats = await userAgent.get('/api/v1/admin/stats');
    expect(userStats.status).toBe(403);

    const inqRes = await userAgent
      .post('/api/v1/inquiries')
      .set('X-CSRF-Token', userCsrf)
      .send({
        type: 'CONTACT',
        name: 'Std User',
        email: 'std@wanderlust.travel',
        subject: 'Custom Safari',
        message: 'Interested in private lodge availability.'
      });
    expect(inqRes.status).toBe(201);
    const inquiryId = inqRes.body.data._id as string;

    const adminStats = await adminAgent.get('/api/v1/admin/stats');
    expect(adminStats.status).toBe(200);
    expect(adminStats.body.data.totalUsers).toBe(2);
    expect(adminStats.body.data.openInquiries).toBe(1);

    const resolveRes = await adminAgent
      .patch(`/api/v1/admin/inquiries/${inquiryId}/resolve`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ resolved: true });
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.data.resolved).toBe(true);
  });
});
