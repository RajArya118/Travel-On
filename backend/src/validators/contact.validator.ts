import { z } from 'zod';

export const createContactSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name is required').max(100),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    subject: z.string().trim().min(2, 'Subject is required').max(150),
    message: z.string().trim().min(5, 'Message must be at least 5 characters').max(3000)
  })
});

export const newsletterSubscribeSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email address required').toLowerCase()
  })
});
