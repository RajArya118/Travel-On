import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { getEnv } from '../config/env.js';
import { SESSION_COOKIE_NAME } from '../middleware/authenticate.js';
import { issueCsrfToken } from '../middleware/csrf.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { signSessionToken } from '../utils/jwt.js';

export async function updateProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const { name, phone } = req.body as { name: string; phone?: string };

  const updated = await User.findByIdAndUpdate(
    req.user.id,
    {
      name,
      phone: phone ? phone : null
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'User not found');
  }

  sendSuccess(res, 200, 'Profile updated successfully', { user: updated.toJSON() });
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const user = await User.findById(req.user.id).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();

  const isProd = getEnv().NODE_ENV === 'production';
  const freshToken = signSessionToken(
    { userId: user.id, role: user.role, tokenVersion: user.tokenVersion },
    false
  );
  res.cookie(SESSION_COOKIE_NAME, freshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000
  });
  issueCsrfToken(res);

  sendSuccess(res, 200, 'Password changed successfully', null);
}

export async function getAdminOverview(req: Request, res: Response): Promise<void> {
  const totalUsers = await User.countDocuments();
  sendSuccess(res, 200, 'Admin access verified', {
    adminEmail: req.user?.email,
    totalUsers
  });
}
