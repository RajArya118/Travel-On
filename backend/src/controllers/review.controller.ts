import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate.js';
import { Destination } from '../models/Destination.js';
import { Hotel } from '../models/Hotel.js';
import { Review, ReviewTargetType } from '../models/Review.js';
import { Tour } from '../models/Tour.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function getTargetModel(targetType: ReviewTargetType) {
  if (targetType === 'DESTINATION') return Destination;
  if (targetType === 'TOUR') return Tour;
  return Hotel;
}

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const { targetType, targetSlug } = req.query as Record<string, string | undefined>;
  const filter: Record<string, unknown> = {};
  if (targetType) filter.targetType = targetType;
  if (targetSlug) filter.targetSlug = targetSlug.toLowerCase();

  const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(50);
  return sendSuccess(res, 200, 'Reviews retrieved', reviews);
});

export const createReview = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { targetType, targetSlug, rating, comment } = req.body as {
    targetType: ReviewTargetType;
    targetSlug: string;
    rating: number;
    comment: string;
  };

  const normalizedSlug = targetSlug.toLowerCase();
  const Model = await getTargetModel(targetType);
  const target = await (Model as typeof Destination).findOne({
    slug: normalizedSlug,
    isActive: true
  });

  if (!target) {
    throw new ApiError(404, `${targetType} '${normalizedSlug}' not found`);
  }

  const duplicate = await Review.findOne({
    user: req.user!.id,
    targetType,
    targetSlug: normalizedSlug
  });
  if (duplicate) {
    throw new ApiError(409, 'You have already reviewed this item');
  }

  const review = await Review.create({
    user: req.user!.id,
    userName: req.user!.name,
    targetType,
    targetSlug: normalizedSlug,
    rating,
    comment
  });

  // Safe aggregate rating update
  const stats = await Review.aggregate([
    { $match: { targetType, targetSlug: normalizedSlug } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  if (stats.length > 0) {
    target.rating = Number(stats[0].avgRating.toFixed(2));
    target.reviews = stats[0].count;
    await target.save();
  }

  return sendSuccess(res, 201, 'Review submitted', review);
});
