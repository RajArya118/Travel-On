import mongoose, { Document, Schema } from 'mongoose';

export interface ITour extends Document {
  slug: string;
  title: string;
  destination: string;
  country: string;
  category: 'Luxury Expedition' | 'Cultural Immersion' | 'Alpine Adventure' | 'Coastal Escape';
  durationDays: number;
  groupSize: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  summary: string;
  included: string[];
  schedule: { day: string; focus: string; notes: string }[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const tourSchema = new Schema<ITour>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Luxury Expedition', 'Cultural Immersion', 'Alpine Adventure', 'Coastal Escape']
    },
    durationDays: { type: Number, required: true, min: 1 },
    groupSize: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.9, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    summary: { type: String, required: true },
    included: [{ type: String }],
    schedule: [
      {
        day: { type: String, required: true },
        focus: { type: String, required: true },
        notes: { type: String, required: true }
      }
    ],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

tourSchema.index({ title: 'text', destination: 'text', country: 'text', summary: 'text' });

export const Tour = mongoose.model<ITour>('Tour', tourSchema);
