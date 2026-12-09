import { Request, Response } from 'express';
import { Inquiry } from '../models/Inquiry.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createInquiry = asyncHandler(async (req: Request, res: Response) => {
  const { type, name, email, subject, message } = req.body as {
    type: 'CONTACT' | 'NEWSLETTER';
    name?: string;
    email: string;
    subject?: string;
    message?: string;
  };

  if (type === 'NEWSLETTER') {
    const existing = await Inquiry.findOne({ type: 'NEWSLETTER', email });
    if (existing) {
      return sendSuccess(res, 200, 'Already subscribed to Wanderlust Private Dispatch', existing);
    }
  }

  const inquiry = await Inquiry.create({
    type,
    name,
    email,
    subject,
    message
  });

  const responseMessage =
    type === 'NEWSLETTER'
      ? 'Subscribed to Wanderlust Private Dispatch'
      : 'Inquiry received — a Travel Architect will reply shortly';

  return sendSuccess(res, 201, responseMessage, inquiry);
});
