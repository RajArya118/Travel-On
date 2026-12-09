import bcrypt from 'bcryptjs';
import { CookieOptions, Request, Response } from 'express';
import { getEnv } from '../config/env.js';
import { SESSION_COOKIE_NAME } from '../middleware/authenticate.js';
import { issueCsrfToken } from '../middleware/csrf.js';
import { User } from '../models/User.js';
import {
  sendPasswordResetEmail,
  sendVerificationEmail
} from '../services/email.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { generateOpaqueToken, hashToken } from '../utils/crypto.js';
import { signSessionToken } from '../utils/jwt.js';

const RESET_TOKEN_TTL_MS = 20 * 60 * 1000;
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function getSessionCookieOptions(rememberMe: boolean): CookieOptions {
  const isProd = getEnv().NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
  };
}

function setSessionCookie(
  res: Response,
  userId: string,
  role: 'user' | 'admin',
  tokenVersion: number,
  rememberMe = false
): void {
  const token = signSessionToken({ userId, role, tokenVersion }, rememberMe);
  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions(rememberMe));
  issueCsrfToken(res);
}

export function getCsrfToken(_req: Request, res: Response): void {
  const csrfToken = issueCsrfToken(res);
  sendSuccess(res, 200, 'CSRF token issued', { csrfToken });
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, phone, password } = req.body as {
    name: string;
    email: string;
    phone?: string;
    password: string;
  };

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const { rawToken, tokenHash } = generateOpaqueToken();

  const user = await User.create({
    name,
    email,
    phone: phone || undefined,
    passwordHash,
    role: 'user',
    isEmailVerified: false,
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS)
  });

  await sendVerificationEmail(user.email, user.name, rawToken);

  setSessionCookie(res, user.id, user.role, user.tokenVersion, false);
  sendSuccess(res, 201, 'Account created successfully', { user: user.toJSON() });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password, rememberMe } = req.body as {
    email: string;
    password: string;
    rememberMe?: boolean;
  };

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  setSessionCookie(res, user.id, user.role, user.tokenVersion, Boolean(rememberMe));
  sendSuccess(res, 200, 'Signed in successfully', { user: user.toJSON() });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (token && req.user) {
    await User.findByIdAndUpdate(req.user.id, { $inc: { tokenVersion: 1 } });
  }

  const isProd = getEnv().NODE_ENV === 'production';
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/'
  });
  issueCsrfToken(res);

  sendSuccess(res, 200, 'Logged out successfully', null);
}

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }
  const fullUser = await User.findById(req.user.id);
  if (!fullUser) {
    throw new ApiError(404, 'User not found');
  }
  issueCsrfToken(res);
  sendSuccess(res, 200, 'Authenticated user fetched', { user: fullUser.toJSON() });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  const user = await User.findOne({ email });

  if (user) {
    const { rawToken, tokenHash } = generateOpaqueToken();
    user.passwordResetTokenHash = tokenHash;
    user.passwordResetExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    await sendPasswordResetEmail(user.email, user.name, rawToken);
  }

  sendSuccess(
    res,
    200,
    'If an account exists for that email, a password reset link has been sent.',
    null
  );
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body as { token: string; password: string };
  const tokenHash = hashToken(token);

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() }
  }).select('+passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired');
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  user.tokenVersion += 1;
  await user.save();

  const isProd = getEnv().NODE_ENV === 'production';
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/'
  });

  sendSuccess(res, 200, 'Password reset successful. Please sign in with your new password.', null);
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.body as { token: string };
  const tokenHash = hashToken(token);

  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: { $gt: new Date() }
  }).select('+emailVerificationTokenHash +emailVerificationExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Verification link is invalid or has expired');
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = null;
  user.emailVerificationExpiresAt = null;
  await user.save();

  sendSuccess(res, 200, 'Email verified successfully', { user: user.toJSON() });
}

export async function resendVerification(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  const user = await User.findOne({ email });

  if (user && !user.isEmailVerified) {
    const { rawToken, tokenHash } = generateOpaqueToken();
    user.emailVerificationTokenHash = tokenHash;
    user.emailVerificationExpiresAt = new Date(Date.now() + VERIFY_TOKEN_TTL_MS);
    await user.save();

    await sendVerificationEmail(user.email, user.name, rawToken);
  }

  sendSuccess(
    res,
    200,
    'If an unverified account exists for that email, a verification link has been sent.',
    null
  );
}
