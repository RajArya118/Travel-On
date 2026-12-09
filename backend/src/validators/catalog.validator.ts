import { z } from 'zod';

export const destinationBodySchema = z.object({
  body: z.object({
    slug: z.string().trim().min(2).max(80).toLowerCase(),
    name: z.string().trim().min(2).max(120),
    country: z.string().trim().min(2).max(80),
    region: z.enum(['Europe', 'Asia', 'Middle East', 'Africa', 'Americas']),
    category: z.enum([
      'Alpine & Nature',
      'Beach & Islands',
      'Culture & Heritage',
      'Cosmopolitan',
      'Coastal Escape'
    ]),
    tagline: z.string().trim().min(5).max(300),
    description: z.string().trim().min(10).max(2000),
    price: z.coerce.number().positive(),
    duration: z.string().trim().min(2),
    bestSeason: z.string().trim().min(2),
    flightTime: z.string().trim().min(2),
    airportCode: z.string().trim().min(3).max(5).toUpperCase(),
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    image: z.string().url(),
    gallery: z.array(z.string().url()).default([]),
    highlights: z.array(z.string()).default([]),
    itinerary: z
      .array(
        z.object({
          day: z.string(),
          title: z.string(),
          detail: z.string()
        })
      )
      .default([]),
    isActive: z.boolean().optional()
  })
});

export const destinationUpdateSchema = z.object({
  body: destinationBodySchema.shape.body.partial()
});

export const tourBodySchema = z.object({
  body: z.object({
    slug: z.string().trim().min(2).max(80).toLowerCase(),
    title: z.string().trim().min(2).max(140),
    destination: z.string().trim().min(2),
    country: z.string().trim().min(2),
    category: z.enum([
      'Luxury Expedition',
      'Cultural Immersion',
      'Alpine Adventure',
      'Coastal Escape'
    ]),
    durationDays: z.coerce.number().int().min(1),
    groupSize: z.string().trim().min(2),
    price: z.coerce.number().positive(),
    image: z.string().url(),
    summary: z.string().trim().min(10),
    included: z.array(z.string()).default([]),
    schedule: z
      .array(
        z.object({
          day: z.string(),
          focus: z.string(),
          notes: z.string()
        })
      )
      .default([]),
    isActive: z.boolean().optional()
  })
});

export const tourUpdateSchema = z.object({
  body: tourBodySchema.shape.body.partial()
});

export const hotelBodySchema = z.object({
  body: z.object({
    slug: z.string().trim().min(2).max(80).toLowerCase(),
    name: z.string().trim().min(2).max(140),
    city: z.string().trim().min(2),
    country: z.string().trim().min(2),
    tier: z.enum(['Ultra Luxury', 'Boutique Design', 'Eco Sanctuary']),
    pricePerNight: z.coerce.number().positive(),
    image: z.string().url(),
    amenities: z.array(z.string()).default([]),
    suiteType: z.string().trim().min(2),
    isActive: z.boolean().optional()
  })
});

export const hotelUpdateSchema = z.object({
  body: hotelBodySchema.shape.body.partial()
});
