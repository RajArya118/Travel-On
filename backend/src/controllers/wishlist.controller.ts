import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate.js';
import { getOrCreateWishlist, toggleWishlistItem } from '../services/wishlist.service.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const wishlist = await getOrCreateWishlist(req.user!.id);
  const destinationSlugs = wishlist.items
    .filter((i) => i.itemType === 'DESTINATION')
    .map((i) => i.itemSlug);
  return sendSuccess(res, 200, 'Wishlist retrieved', destinationSlugs);
});

export const toggleWishlist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { itemType, itemSlug } = req.body;
  const { wishlist, added } = await toggleWishlistItem(req.user!.id, itemType, itemSlug);
  return sendSuccess(
    res,
    200,
    added ? 'Added to wishlist' : 'Removed from wishlist',
    {
      added,
      items: wishlist.items,
      destinationSlugs: wishlist.items
        .filter((i) => i.itemType === 'DESTINATION')
        .map((i) => i.itemSlug),
      tourSlugs: wishlist.items.filter((i) => i.itemType === 'TOUR').map((i) => i.itemSlug)
    }
  );
});

export const toggleFavoriteByDestinationId = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const destinationId = String(req.params.destinationId).toLowerCase();
    const { wishlist, added } = await toggleWishlistItem(
      req.user!.id,
      'DESTINATION',
      destinationId
    );
    const destinationSlugs = wishlist.items
      .filter((i) => i.itemType === 'DESTINATION')
      .map((i) => i.itemSlug);

    return sendSuccess(
      res,
      200,
      added ? 'Added to saved wishlist' : 'Removed from saved wishlist',
      destinationSlugs
    );
  }
);
