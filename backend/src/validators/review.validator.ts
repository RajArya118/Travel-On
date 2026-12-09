import { z } from 'zod';

export const createReviewSchema = z.object({
  body: z.object({
    targetType: z.enum(['DESTINATION', 'TOUR', 'HOTEL']),
    targetSlug: z.string().trim().min(1).toLowerCase(),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(3, 'Comment must be at least 3 characters').max(1000)
  })
});
