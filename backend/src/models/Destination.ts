import mongoose, { Document, Schema } from 'mongoose';

export interface IDestination extends Document {
  slug: string;
  name: string;
  country: string;
  region: 'Europe' | 'Asia' | 'Middle East' | 'Africa' | 'Americas';
  category: 'Alpine & Nature' | 'Beach & Islands' | 'Culture & Heritage' | 'Cosmopolitan' | 'Coastal Escape';
  tagline: string;
  description: string;
  price: number;
  rating: number;
  reviews: number;
  duration: string;
  bestSeason: string;
  flightTime: string;
  airportCode: string;
  lat: number;
  lng: number;
  image: string;
  gallery: string[];
  highlights: string[];
  itinerary: { day: string; title: string; detail: string }[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const destinationSchema = new Schema<IDestination>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    region: {
      type: String,
      required: true,
      enum: ['Europe', 'Asia', 'Middle East', 'Africa', 'Americas']
    },
    category: {
      type: String,
      required: true,
      enum: ['Alpine & Nature', 'Beach & Islands', 'Culture & Heritage', 'Cosmopolitan', 'Coastal Escape']
    },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    duration: { type: String, required: true },
    bestSeason: { type: String, required: true },
    flightTime: { type: String, required: true },
    airportCode: { type: String, required: true, uppercase: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    image: { type: String, required: true },
    gallery: [{ type: String }],
    highlights: [{ type: String }],
    itinerary: [
      {
        day: { type: String, required: true },
        title: { type: String, required: true },
        detail: { type: String, required: true }
      }
    ],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', country: 'text', tagline: 'text' });

export const Destination = mongoose.model<IDestination>('Destination', destinationSchema);
