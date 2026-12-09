import { Request, Response } from 'express';
import { Hotel, IHotel } from '../models/Hotel.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function mapHotel(h: IHotel) {
  return {
    id: h.slug,
    _id: h._id.toString(),
    slug: h.slug,
    name: h.name,
    city: h.city,
    country: h.country,
    tier: h.tier,
    pricePerNight: h.pricePerNight,
    rating: h.rating,
    reviews: h.reviews,
    image: h.image,
    amenities: h.amenities,
    suiteType: h.suiteType
  };
}

export const listHotels = asyncHandler(async (req: Request, res: Response) => {
  const {
    search,
    tier,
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
    filter.$or = [{ name: regex }, { city: regex }, { country: regex }, { suiteType: regex }];
  }
  if (tier && tier !== 'All') filter.tier = tier;
  if (minPrice || maxPrice) {
    const priceCond: Record<string, number> = {};
    if (minPrice && !Number.isNaN(Number(minPrice))) priceCond.$gte = Number(minPrice);
    if (maxPrice && !Number.isNaN(Number(maxPrice))) priceCond.$lte = Number(maxPrice);
    if (Object.keys(priceCond).length > 0) filter.pricePerNight = priceCond;
  }
  if (rating && !Number.isNaN(Number(rating))) {
    filter.rating = { $gte: Number(rating) };
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    recommended: { createdAt: 1 },
    'price-asc': { pricePerNight: 1 },
    'price-desc': { pricePerNight: -1 },
    rating: { rating: -1 }
  };
  const sortOrder = sortMap[sort] || sortMap.recommended;

  const pageNum = Math.max(1, Number.parseInt(page || '1', 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit || '50', 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Hotel.find(filter).sort(sortOrder).skip(skip).limit(limitNum),
    Hotel.countDocuments(filter)
  ]);

  return sendSuccess(
    res,
    200,
    'Hotels retrieved',
    items.map(mapHotel),
    { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
  );
});

export const getHotelBySlug = asyncHandler(async (req: Request, res: Response) => {
  const hotel = await Hotel.findOne({ slug: String(req.params.slug).toLowerCase(), isActive: true });
  if (!hotel) {
    throw new ApiError(404, 'Hotel not found');
  }
  return sendSuccess(res, 200, 'Hotel retrieved', mapHotel(hotel));
});
