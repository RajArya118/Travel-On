import { z } from 'zod';

export const createBookingSchema = z.object({
  body: z
    .object({
      bookingType: z.enum(['DESTINATION', 'TOUR', 'HOTEL', 'CUSTOM_ROUTE']).optional(),
      type: z.enum(['DESTINATION', 'TOUR', 'HOTEL', 'CUSTOM_ROUTE']).optional(),
      itemSlug: z.string().trim().min(1).optional(),
      itemId: z.string().trim().min(1).optional(),
      stopSlugs: z.array(z.string().trim().min(1)).optional(),
      stopIds: z.array(z.string().trim().min(1)).optional(),
      cabinClass: z.enum(['Business', 'First', 'Private Jet']).optional(),
      nights: z.coerce.number().int().min(1).max(60).optional(),
      travelers: z.coerce.number().int().min(1).max(20),
      date: z.string().trim().min(4, 'Departure date is required').max(40)
    })
    .transform((val) => ({
      bookingType: (val.bookingType ?? val.type)!,
      itemSlug: val.itemSlug ?? val.itemId,
      stopSlugs: val.stopSlugs ?? val.stopIds,
      cabinClass: val.cabinClass,
      nights: val.nights,
      travelers: val.travelers,
      date: val.date
    }))
    .superRefine((val, ctx) => {
      if (!val.bookingType) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'bookingType (or type) is required',
          path: ['bookingType']
        });
        return;
      }
      if (val.bookingType !== 'CUSTOM_ROUTE' && !val.itemSlug) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'itemSlug is required for DESTINATION, TOUR, and HOTEL bookings',
          path: ['itemSlug']
        });
      }
      if (val.bookingType === 'CUSTOM_ROUTE' && (!val.stopSlugs || val.stopSlugs.length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one destination stop is required for CUSTOM_ROUTE bookings',
          path: ['stopSlugs']
        });
      }
    })
});

export const toggleWishlistSchema = z.object({
  body: z.object({
    itemType: z.enum(['DESTINATION', 'TOUR']).default('DESTINATION'),
    itemSlug: z.string().trim().min(1, 'itemSlug is required').toLowerCase()
  })
});
