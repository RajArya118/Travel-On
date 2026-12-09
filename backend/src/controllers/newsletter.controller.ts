import { Request, Response } from 'express';
import { Newsletter } from '../models/Newsletter.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const subscribeNewsletter = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };
  const normalized = email.toLowerCase().trim();

  const existing = await Newsletter.findOne({ email: normalized });
  if (existing && existing.isActive) {
    throw new ApiError(409, 'This email is already subscribed to Wanderlust dispatches');
  }

  if (existing && !existing.isActive) {
    existing.isActive = true;
    existing.subscribedAt = new Date();
    await existing.save();
    return sendSuccess(res, 200, 'Subscription reactivated', { email: existing.email });
  }

  const created = await Newsletter.create({ email: normalized });
  return sendSuccess(res, 201, 'Subscribed to Wanderlust dispatches', { email: created.email });
});
