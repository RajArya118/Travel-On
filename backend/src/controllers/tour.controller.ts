import { Request, Response } from 'express';
import { ITour, Tour } from '../models/Tour.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function mapTour(t: ITour) {
  return {
    id: t.slug,
    _id: t._id.toString(),
    slug: t.slug,
    title: t.title,
    destination: t.destination,
    country: t.country,
    category: t.category,
    durationDays: t.durationDays,
    groupSize: t.groupSize,
    price: t.price,
    rating: t.rating,
    reviews: t.reviews,
    image: t.image,
    summary: t.summary,
    included: t.included,
    schedule: t.schedule
  };
}

export const listTours = asyncHandler(async (req: Request, res: Response) => {
  const {
    search,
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
    filter.$or = [{ title: regex }, { destination: regex }, { country: regex }, { summary: regex }];
  }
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
    Tour.find(filter).sort(sortOrder).skip(skip).limit(limitNum),
    Tour.countDocuments(filter)
  ]);

  return sendSuccess(
    res,
    200,
    'Tours retrieved',
    items.map(mapTour),
    { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
  );
});

export const getTourBySlug = asyncHandler(async (req: Request, res: Response) => {
  const tour = await Tour.findOne({ slug: String(req.params.slug).toLowerCase(), isActive: true });
  if (!tour) {
    throw new ApiError(404, 'Tour not found');
  }
  return sendSuccess(res, 200, 'Tour retrieved', mapTour(tour));
});
