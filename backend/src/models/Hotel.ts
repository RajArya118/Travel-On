import mongoose, { Document, Schema } from 'mongoose';

export interface IHotel extends Document {
  slug: string;
  name: string;
  city: string;
  country: string;
  tier: 'Ultra Luxury' | 'Boutique Design' | 'Eco Sanctuary';
  pricePerNight: number;
  rating: number;
  reviews: number;
  image: string;
  amenities: string[];
  suiteType: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const hotelSchema = new Schema<IHotel>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    tier: {
      type: String,
      required: true,
      enum: ['Ultra Luxury', 'Boutique Design', 'Eco Sanctuary']
    },
    pricePerNight: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.9, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    amenities: [{ type: String }],
    suiteType: { type: String, required: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

hotelSchema.index({ name: 'text', city: 'text', country: 'text', suiteType: 'text' });

export const Hotel = mongoose.model<IHotel>('Hotel', hotelSchema);
