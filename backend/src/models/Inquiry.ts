import mongoose, { Document, Schema } from 'mongoose';

export type InquiryType = 'CONTACT' | 'NEWSLETTER';

export interface IInquiry extends Document {
  type: InquiryType;
  name?: string;
  email: string;
  subject?: string;
  message?: string;
  resolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<IInquiry>(
  {
    type: {
      type: String,
      required: true,
      enum: ['CONTACT', 'NEWSLETTER']
    },
    name: { type: String, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, trim: true, maxlength: 200 },
    message: { type: String, trim: true, maxlength: 2000 },
    resolved: { type: Boolean, default: false }
  },
  { timestamps: true }
);

inquirySchema.index({ type: 1, email: 1 });

export const Inquiry = mongoose.model<IInquiry>('Inquiry', inquirySchema);
