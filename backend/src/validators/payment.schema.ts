import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    bookingId: z.string().trim().min(1, 'bookingId is required')
  })
});

export const verifyPaymentSchema = z.object({
  body: z.object({
    bookingId: z.string().trim().min(1, 'bookingId is required'),
    orderId: z.string().trim().min(1, 'orderId is required'),
    paymentId: z.string().trim().min(1, 'paymentId is required'),
    signature: z.string().trim().min(1, 'signature is required')
  })
});
