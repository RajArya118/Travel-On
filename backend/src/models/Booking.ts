import mongoose, { Document, Schema, Types } from 'mongoose';

export type BookingType = 'DESTINATION' | 'TOUR' | 'HOTEL' | 'CUSTOM_ROUTE';
export type CabinClass = 'Business' | 'First' | 'Private Jet';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface IBooking extends Document {
  user: Types.ObjectId;
  reference: string;
  bookingType: BookingType;
  itemSlug?: string;
  stopSlugs?: string[];
  cabinClass?: CabinClass;
  nights?: number;
  title: string;
  subtitle: string;
  travelers: number;
  date: string;
  totalUsd: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reference: { type: String, required: true, unique: true, trim: true },
    bookingType: {
      type: String,
      required: true,
      enum: ['DESTINATION', 'TOUR', 'HOTEL', 'CUSTOM_ROUTE']
    },
    itemSlug: { type: String, trim: true },
    stopSlugs: [{ type: String, trim: true }],
    cabinClass: { type: String, enum: ['Business', 'First', 'Private Jet'] },
    nights: { type: Number, min: 1 },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    travelers: { type: Number, required: true, min: 1, max: 20 },
    date: { type: String, required: true },
    totalUsd: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' },
    paymentStatus: {
      type: String,
      enum: ['UNPAID', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'UNPAID'
    }
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
