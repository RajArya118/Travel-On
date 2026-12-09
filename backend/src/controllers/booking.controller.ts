import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate.js';
import { IBooking } from '../models/Booking.js';
import {
  cancelUserBooking,
  createServerCalculatedBooking,
  getUserBookingById,
  getUserBookings
} from '../services/booking.service.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function mapBooking(b: IBooking) {
  return {
    id: b._id.toString(),
    reference: b.reference,
    bookingType: b.bookingType,
    itemSlug: b.itemSlug,
    stopSlugs: b.stopSlugs,
    cabinClass: b.cabinClass,
    nights: b.nights,
    title: b.title,
    subtitle: b.subtitle,
    travelers: b.travelers,
    date: b.date,
    totalUsd: b.totalUsd,
    status: b.status,
    createdAt: b.createdAt.toLocaleDateString()
  };
}

export const createBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const booking = await createServerCalculatedBooking({
    userId: req.user!.id,
    ...req.body
  });
  return sendSuccess(res, 201, 'Booking confirmed', mapBooking(booking));
});

export const listMyBookings = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const bookings = await getUserBookings(req.user!.id);
  return sendSuccess(res, 200, 'Bookings retrieved', bookings.map(mapBooking));
});

export const getMyBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const booking = await getUserBookingById(req.user!.id, String(req.params.id));
  return sendSuccess(res, 200, 'Booking retrieved', mapBooking(booking));
});

export const cancelMyBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const booking = await cancelUserBooking(req.user!.id, String(req.params.id));
  return sendSuccess(res, 200, 'Booking cancelled', mapBooking(booking));
});
