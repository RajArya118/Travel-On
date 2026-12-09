import { Request, Response } from 'express';
import { Contact } from '../models/Contact.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitContact = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, subject, message } = req.body;
  const contact = await Contact.create({ name, email, subject, message });
  return sendSuccess(
    res,
    201,
    'Inquiry received — a Travel Architect will reply shortly',
    {
      id: contact._id.toString(),
      status: contact.status,
      createdAt: contact.createdAt
    }
  );
});
