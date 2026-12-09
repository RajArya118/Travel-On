export type PageRoute =
  | 'home'
  | 'destinations'
  | 'destination-details'
  | 'plan'
  | 'tours'
  | 'tour-details'
  | 'hotels'
  | 'about'
  | 'contact'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'profile'
  | 'admin';

export type QualityMode = 'ultra' | 'lite';

export interface Destination {
  id: string;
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
}

export interface TourPackage {
  id: string;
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
}

export interface HotelStay {
  id: string;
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
}

export interface BookingRecord {
  id: string;
  reference: string;
  title: string;
  subtitle: string;
  travelers: number;
  date: string;
  totalUsd: number;
  createdAt: string;
}
