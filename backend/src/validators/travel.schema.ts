import { z } from 'zod';

export const createInquirySchema = z.object({
  body: z
    .object({
      type: z.enum(['CONTACT', 'NEWSLETTER']),
      name: z.string().trim().min(2).max(100).optional(),
      email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
      subject: z.string().trim().min(2).max(200).optional(),
      message: z.string().trim().min(5).max(2000).optional()
    })
    .refine(
      (data) =>
        data.type !== 'CONTACT' ||
        (Boolean(data.name) && Boolean(data.subject) && Boolean(data.message)),
      {
        message: 'Name, subject, and message are required for contact inquiries',
        path: ['message']
      }
    )
});
