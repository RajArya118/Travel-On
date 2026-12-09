import mongoose, { Document, Schema, Types } from 'mongoose';

export type PaymentProvider = 'razorpay' | 'stripe';
export type PaymentRecordStatus = 'CREATED' | 'CAPTURED' | 'FAILED' | 'REFUNDED';

export interface IPayment extends Document {
  bookingId: Types.ObjectId;
  userId: Types.ObjectId;
  provider: PaymentProvider;
  orderId: string;
  paymentId?: string | null;
  signature?: string | null;
  amountUsd: number;
  status: PaymentRecordStatus;
  webhookEventId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: String, enum: ['razorpay', 'stripe'], default: 'razorpay' },
    orderId: { type: String, required: true, unique: true, trim: true },
    paymentId: { type: String, default: null, trim: true },
    signature: { type: String, default: null, select: false },
    amountUsd: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['CREATED', 'CAPTURED', 'FAILED', 'REFUNDED'],
      default: 'CREATED'
    },
    webhookEventId: { type: String, default: null }
  },
  { timestamps: true }
);

paymentSchema.index({ webhookEventId: 1 }, { sparse: true });

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
