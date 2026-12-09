import mongoose, { Document, Schema, Types } from 'mongoose';

export type WishlistItemType = 'DESTINATION' | 'TOUR';

export interface IWishlistItem {
  itemType: WishlistItemType;
  itemSlug: string;
  addedAt: Date;
}

export interface IWishlist extends Document {
  user: Types.ObjectId;
  items: IWishlistItem[];
  createdAt: Date;
  updatedAt: Date;
}

const wishlistSchema = new Schema<IWishlist>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
      {
        itemType: { type: String, required: true, enum: ['DESTINATION', 'TOUR'] },
        itemSlug: { type: String, required: true, trim: true, lowercase: true },
        addedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export const Wishlist = mongoose.model<IWishlist>('Wishlist', wishlistSchema);
