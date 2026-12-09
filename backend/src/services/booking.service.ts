import { Booking, BookingType, CabinClass, IBooking } from '../models/Booking.js';
import { Destination } from '../models/Destination.js';
import { Hotel } from '../models/Hotel.js';
import { Tour } from '../models/Tour.js';
import { ApiError } from '../utils/ApiError.js';
import { generateBookingReference } from '../utils/generateToken.js';

export interface CreateBookingInput {
  userId: string;
  bookingType: BookingType;
  itemSlug?: string;
  stopSlugs?: string[];
  cabinClass?: CabinClass;
  nights?: number;
  travelers: number;
  date: string;
}

const CABIN_MULTIPLIER: Record<CabinClass, number> = {
  Business: 1,
  First: 1.45,
  'Private Jet': 2.3
};

async function createUniqueReference(): Promise<string> {
  for (let i = 0; i < 6; i += 1) {
    const candidate = generateBookingReference();
    const exists = await Booking.exists({ reference: candidate });
    if (!exists) return candidate;
  }
  throw new ApiError(500, 'Unable to generate unique booking reference');
}

export async function createServerCalculatedBooking(
  input: CreateBookingInput
): Promise<IBooking> {
  const { userId, bookingType, itemSlug, stopSlugs, travelers, date } = input;
  const cabinClass: CabinClass = input.cabinClass ?? 'Business';
  const nights = input.nights ?? 3;

  let title = '';
  let subtitle = '';
  let totalUsd = 0;

  if (bookingType === 'DESTINATION') {
    const dest = await Destination.findOne({ slug: itemSlug?.toLowerCase(), isActive: true });
    if (!dest) {
      throw new ApiError(404, `Destination '${itemSlug}' not found`);
    }
    title = dest.name;
    subtitle = `${dest.country} • ${dest.duration}`;
    totalUsd = Math.round(dest.price * travelers);
  } else if (bookingType === 'TOUR') {
    const tour = await Tour.findOne({ slug: itemSlug?.toLowerCase(), isActive: true });
    if (!tour) {
      throw new ApiError(404, `Tour '${itemSlug}' not found`);
    }
    title = tour.title;
    subtitle = `${tour.durationDays} Days • ${tour.country}`;
    totalUsd = Math.round(tour.price * travelers);
  } else if (bookingType === 'HOTEL') {
    const hotel = await Hotel.findOne({ slug: itemSlug?.toLowerCase(), isActive: true });
    if (!hotel) {
      throw new ApiError(404, `Hotel '${itemSlug}' not found`);
    }
    title = hotel.name;
    subtitle = `${hotel.suiteType} • ${nights} Nights`;
    totalUsd = Math.round(hotel.pricePerNight * nights);
  } else if (bookingType === 'CUSTOM_ROUTE') {
    const uniqueSlugs = Array.from(new Set((stopSlugs || []).map((s) => s.toLowerCase())));
    if (uniqueSlugs.length === 0) {
      throw new ApiError(400, 'At least one destination stop is required');
    }
    const found = await Promise.all(
      uniqueSlugs.map((slug) => Destination.findOne({ slug, isActive: true }))
    );
    const destinations = found.filter((d): d is NonNullable<typeof d> => d !== null);
    if (destinations.length !== uniqueSlugs.length) {
      throw new ApiError(404, 'One or more selected route destinations were not found');
    }

    const bySlug = new Map(destinations.map((d) => [d.slug, d]));
    const ordered = uniqueSlugs.map((s) => bySlug.get(s)!);
    const baseTotal = ordered.reduce((sum, d) => sum + d.price, 0);
    const mult = CABIN_MULTIPLIER[cabinClass];

    title = `Custom ${ordered.map((d) => d.country).join(' + ')} Route`;
    subtitle = `${cabinClass} • ${date}`;
    totalUsd = Math.round(baseTotal * travelers * mult);
  }

  const reference = await createUniqueReference();

  return Booking.create({
    user: userId,
    reference,
    bookingType,
    itemSlug: itemSlug?.toLowerCase(),
    stopSlugs: stopSlugs?.map((s) => s.toLowerCase()),
    cabinClass: bookingType === 'CUSTOM_ROUTE' ? cabinClass : undefined,
    nights: bookingType === 'HOTEL' ? nights : undefined,
    title,
    subtitle,
    travelers,
    date,
    totalUsd,
    status: 'CONFIRMED'
  });
}

export async function getUserBookings(userId: string): Promise<IBooking[]> {
  return Booking.find({ user: userId }).sort({ createdAt: -1 });
}

export async function getUserBookingById(userId: string, bookingId: string): Promise<IBooking> {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }
  if (booking.user.toString() !== userId) {
    throw new ApiError(403, 'You do not have permission to access this booking');
  }
  return booking;
}

export async function cancelUserBooking(userId: string, bookingId: string): Promise<IBooking> {
  const booking = await getUserBookingById(userId, bookingId);
  booking.status = 'CANCELLED';
  await booking.save();
  return booking;
}
