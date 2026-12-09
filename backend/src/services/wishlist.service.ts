import { Destination } from '../models/Destination.js';
import { Tour } from '../models/Tour.js';
import { IWishlist, Wishlist, WishlistItemType } from '../models/Wishlist.js';
import { ApiError } from '../utils/ApiError.js';

export async function getOrCreateWishlist(userId: string): Promise<IWishlist> {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, items: [] });
  }
  return wishlist;
}

export async function toggleWishlistItem(
  userId: string,
  itemType: WishlistItemType,
  itemSlug: string
): Promise<{ wishlist: IWishlist; added: boolean }> {
  const normalizedSlug = itemSlug.toLowerCase().trim();

  if (itemType === 'DESTINATION') {
    const exists = await Destination.exists({ slug: normalizedSlug, isActive: true });
    if (!exists) {
      throw new ApiError(404, `Destination '${normalizedSlug}' not found`);
    }
  } else if (itemType === 'TOUR') {
    const exists = await Tour.exists({ slug: normalizedSlug, isActive: true });
    if (!exists) {
      throw new ApiError(404, `Tour '${normalizedSlug}' not found`);
    }
  }

  const wishlist = await getOrCreateWishlist(userId);
  const existingIndex = wishlist.items.findIndex(
    (item) => item.itemType === itemType && item.itemSlug === normalizedSlug
  );

  let added = false;
  if (existingIndex >= 0) {
    wishlist.items.splice(existingIndex, 1);
  } else {
    wishlist.items.push({
      itemType,
      itemSlug: normalizedSlug,
      addedAt: new Date()
    });
    added = true;
  }

  await wishlist.save();
  return { wishlist, added };
}
