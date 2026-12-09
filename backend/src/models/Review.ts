import mongoose, { Document, Schema, Types } from 'mongoose';

export type ReviewTargetType = 'DESTINATION' | 'TOUR' | 'HOTEL';

export interface IReview extends Document {
  user: Types.ObjectId;
  userName: string;
  targetType: ReviewTargetType;
  targetSlug: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true, trim: true },
    targetType: { type: String, required: true, enum: ['DESTINATION', 'TOUR', 'HOTEL'] },
    targetSlug: { type: String, required: true, trim: true, lowercase: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, minlength: 3, maxlength: 1000 }
  },
  { timestamps: true }
);

reviewSchema.index({ user: 1, targetType: 1, targetSlug: 1 }, { unique: true });

export const Review = mongoose.model<IReview>('Review', reviewSchema);
