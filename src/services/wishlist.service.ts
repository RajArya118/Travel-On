import { api, ApiEnvelope } from './api';

export interface WishlistResponse {
  added?: boolean;
  destinationSlugs: string[];
  tourSlugs: string[];
}

export async function fetchWishlist(): Promise<WishlistResponse> {
  const res = await api.get<ApiEnvelope<string[] | WishlistResponse>>('/wishlist');
  const data = res.data.data;
  if (Array.isArray(data)) {
    return { destinationSlugs: data, tourSlugs: [] };
  }
  return data;
}

export async function toggleWishlistRequest(
  itemSlug: string,
  itemType: 'DESTINATION' | 'TOUR' = 'DESTINATION'
): Promise<WishlistResponse> {
  const res = await api.post<ApiEnvelope<WishlistResponse>>('/wishlist/toggle', {
    itemType,
    itemSlug
  });
  return res.data.data;
}
