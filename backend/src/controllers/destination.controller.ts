import { Request, Response } from 'express';
import { Destination, IDestination } from '../models/Destination.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function mapDestination(d: IDestination) {
  return {
    id: d.slug,
    _id: d._id.toString(),
    slug: d.slug,
    name: d.name,
    country: d.country,
    region: d.region,
    category: d.category,
    tagline: d.tagline,
    description: d.description,
    price: d.price,
    rating: d.rating,
    reviews: d.reviews,
    duration: d.duration,
    bestSeason: d.bestSeason,
    flightTime: d.flightTime,
    airportCode: d.airportCode,
    lat: d.lat,
    lng: d.lng,
    image: d.image,
    gallery: d.gallery,
    highlights: d.highlights,
    itinerary: d.itinerary
  };
}

export const listDestinations = asyncHandler(async (req: Request, res: Response) => {
  const {
    search,
    region,
    category,
    minPrice,
    maxPrice,
    rating,
    sort = 'recommended',
    page = '1',
    limit = '50'
  } = req.query as Record<string, string | undefined>;

  const filter: Record<string, unknown> = { isActive: true };

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { country: regex }, { tagline: regex }];
  }
  if (region && region !== 'All') filter.region = region;
  if (category && category !== 'All') filter.category = category;
  if (minPrice || maxPrice) {
    const priceCond: Record<string, number> = {};
    if (minPrice && !Number.isNaN(Number(minPrice))) priceCond.$gte = Number(minPrice);
    if (maxPrice && !Number.isNaN(Number(maxPrice))) priceCond.$lte = Number(maxPrice);
    if (Object.keys(priceCond).length > 0) filter.price = priceCond;
  }
  if (rating && !Number.isNaN(Number(rating))) {
    filter.rating = { $gte: Number(rating) };
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    recommended: { createdAt: 1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1 }
  };
  const sortOrder = sortMap[sort] || sortMap.recommended;

  const pageNum = Math.max(1, Number.parseInt(page || '1', 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit || '50', 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Destination.find(filter).sort(sortOrder).skip(skip).limit(limitNum),
    Destination.countDocuments(filter)
  ]);

  return sendSuccess(
    res,
    200,
    'Destinations retrieved',
    items.map(mapDestination),
    { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
  );
});

export const getDestinationBySlug = asyncHandler(async (req: Request, res: Response) => {
  const dest = await Destination.findOne({ slug: String(req.params.slug).toLowerCase(), isActive: true });
  if (!dest) {
    throw new ApiError(404, 'Destination not found');
  }
  return sendSuccess(res, 200, 'Destination retrieved', mapDestination(dest));
});
