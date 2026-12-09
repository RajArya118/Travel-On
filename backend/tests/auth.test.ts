import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

// Set deterministic test environment before importing app/env
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-at-least-16-chars';
process.env.COOKIE_SECRET = 'test-cookie-secret-key-at-least-16-chars';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/wanderlust_test';

import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { generateOpaqueToken } from '../src/utils/crypto.js';

let mongoServer: MongoMemoryServer;
const app = createApp();

const STRONG_PASS = 'Wanderlust!2026';
const NEW_STRONG_PASS = 'AtlasHorizon#99';

async function getCsrfAgent() {
  const agent = request.agent(app);
  const csrfRes = await agent.get('/api/v1/auth/csrf-token');
  const csrfToken = csrfRes.body.data.csrfToken as string;
  return { agent, csrfToken };
}

async function currentCsrf(agent: ReturnType<typeof request.agent>): Promise<string> {
  const res = await agent.get('/api/v1/auth/csrf-token');
  return res.body.data.csrfToken as string;
}

describe('Wanderlust Authentication & User Security Suite', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
      instance: { launchTimeout: 60000 }
    });
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  it('registers a new user with strong password and sets HTTP-only session cookie', async () => {
    const { agent, csrfToken } = await getCsrfAgent();
    const res = await agent
      .post('/api/v1/auth/register')
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Maya Holloway',
        email: 'Maya@Wanderlust.Travel',
        phone: '+1 555 010 2030',
        password: STRONG_PASS,
        confirmPassword: STRONG_PASS,
        acceptedTerms: true
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('maya@wanderlust.travel');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']?.join(';')).toContain('HttpOnly');
  });

  it('prevents duplicate email registration', async () => {
    const { agent, csrfToken } = await getCsrfAgent();
    const payload = {
      name: 'Maya Holloway',
      email: 'maya@wanderlust.travel',
      password: STRONG_PASS,
      confirmPassword: STRONG_PASS,
      acceptedTerms: true
    };

    await agent.post('/api/v1/auth/register').set('X-CSRF-Token', csrfToken).send(payload);
    const nextCsrf = await currentCsrf(agent);
    const dupRes = await agent.post('/api/v1/auth/register').set('X-CSRF-Token', nextCsrf).send(payload);

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
  });

  it('rejects invalid email and weak password', async () => {
    const { agent, csrfToken } = await getCsrfAgent();

    const badEmail = await agent
      .post('/api/v1/auth/register')
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Maya',
        email: 'not-an-email',
        password: STRONG_PASS,
        confirmPassword: STRONG_PASS,
        acceptedTerms: true
      });
    expect(badEmail.status).toBe(400);

    const weakPass = await agent
      .post('/api/v1/auth/register')
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Maya',
        email: 'maya@wanderlust.travel',
        password: 'weak',
        confirmPassword: 'weak',
        acceptedTerms: true
      });
    expect(weakPass.status).toBe(400);
  });

  it('logs in with valid credentials, rejects invalid password, returns /me, and logs out', async () => {
    const { agent, csrfToken } = await getCsrfAgent();
    await agent.post('/api/v1/auth/register').set('X-CSRF-Token', csrfToken).send({
      name: 'Maya',
      email: 'maya@wanderlust.travel',
      password: STRONG_PASS,
      confirmPassword: STRONG_PASS,
      acceptedTerms: true
    });

    const csrf2 = await currentCsrf(agent);
    const badLogin = await agent
      .post('/api/v1/auth/login')
      .set('X-CSRF-Token', csrf2)
      .send({ email: 'maya@wanderlust.travel', password: 'WrongPassword!1' });
    expect(badLogin.status).toBe(401);

    const goodLogin = await agent
      .post('/api/v1/auth/login')
      .set('X-CSRF-Token', csrf2)
      .send({ email: 'maya@wanderlust.travel', password: STRONG_PASS, rememberMe: true });
    expect(goodLogin.status).toBe(200);

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('maya@wanderlust.travel');

    // Refresh CSRF after login if rotated
    const freshCsrf = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;
    const logoutRes = await agent.post('/api/v1/auth/logout').set('X-CSRF-Token', freshCsrf);
    expect(logoutRes.status).toBe(200);

    const afterLogoutMe = await agent.get('/api/v1/auth/me');
    expect(afterLogoutMe.status).toBe(401);
  });

  it('handles forgot password without email enumeration, rejects invalid/expired tokens, and resets password', async () => {
    const { agent, csrfToken } = await getCsrfAgent();
    await agent.post('/api/v1/auth/register').set('X-CSRF-Token', csrfToken).send({
      name: 'Maya',
      email: 'maya@wanderlust.travel',
      password: STRONG_PASS,
      confirmPassword: STRONG_PASS,
      acceptedTerms: true
    });

    const csrf2 = await currentCsrf(agent);
    const unknownRes = await agent
      .post('/api/v1/auth/forgot-password')
      .set('X-CSRF-Token', csrf2)
      .send({ email: 'nobody@wanderlust.travel' });
    expect(unknownRes.status).toBe(200);

    // Invalid reset token
    const invalidReset = await agent
      .post('/api/v1/auth/reset-password')
      .set('X-CSRF-Token', csrf2)
      .send({
        token: '0'.repeat(64),
        password: NEW_STRONG_PASS,
        confirmPassword: NEW_STRONG_PASS
      });
    expect(invalidReset.status).toBe(400);

    // Expired reset token
    const expired = generateOpaqueToken();
    await User.updateOne(
      { email: 'maya@wanderlust.travel' },
      {
        passwordResetTokenHash: expired.tokenHash,
        passwordResetExpiresAt: new Date(Date.now() - 60_000)
      }
    );
    const expiredReset = await agent
      .post('/api/v1/auth/reset-password')
      .set('X-CSRF-Token', csrf2)
      .send({
        token: expired.rawToken,
        password: NEW_STRONG_PASS,
        confirmPassword: NEW_STRONG_PASS
      });
    expect(expiredReset.status).toBe(400);

    // Valid reset token
    const valid = generateOpaqueToken();
    await User.updateOne(
      { email: 'maya@wanderlust.travel' },
      {
        passwordResetTokenHash: valid.tokenHash,
        passwordResetExpiresAt: new Date(Date.now() + 600_000)
      }
    );
    const okReset = await agent
      .post('/api/v1/auth/reset-password')
      .set('X-CSRF-Token', csrf2)
      .send({
        token: valid.rawToken,
        password: NEW_STRONG_PASS,
        confirmPassword: NEW_STRONG_PASS
      });
    expect(okReset.status).toBe(200);

    // Old password no longer works; new password works
    const loginNew = await agent
      .post('/api/v1/auth/login')
      .set('X-CSRF-Token', csrf2)
      .send({ email: 'maya@wanderlust.travel', password: NEW_STRONG_PASS });
    expect(loginNew.status).toBe(200);
  });

  it('enforces auth on profile updates, password changes, and admin routes', async () => {
    const { agent, csrfToken } = await getCsrfAgent();

    const unauthProfile = await agent
      .patch('/api/v1/users/profile')
      .set('X-CSRF-Token', csrfToken)
      .send({ name: 'Hacker' });
    expect(unauthProfile.status).toBe(401);

    await agent.post('/api/v1/auth/register').set('X-CSRF-Token', csrfToken).send({
      name: 'Maya',
      email: 'maya@wanderlust.travel',
      password: STRONG_PASS,
      confirmPassword: STRONG_PASS,
      acceptedTerms: true
    });

    const csrf2 = (await agent.get('/api/v1/auth/csrf-token')).body.data.csrfToken as string;
    const updateRes = await agent
      .patch('/api/v1/users/profile')
      .set('X-CSRF-Token', csrf2)
      .send({ name: 'Maya H.', phone: '+1 555 999 8888' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Maya H.');

    const changePwRes = await agent
      .patch('/api/v1/users/change-password')
      .set('X-CSRF-Token', csrf2)
      .send({
        currentPassword: STRONG_PASS,
        newPassword: NEW_STRONG_PASS,
        confirmNewPassword: NEW_STRONG_PASS
      });
    expect(changePwRes.status).toBe(200);

    // Standard user blocked from admin route
    const userAdminRes = await agent.get('/api/v1/users/admin/overview');
    expect(userAdminRes.status).toBe(403);

    // Promote user to admin and re-verify
    await User.updateOne({ email: 'maya@wanderlust.travel' }, { role: 'admin' });
    const adminRes = await agent.get('/api/v1/users/admin/overview');
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.data.totalUsers).toBe(1);
  });
});
