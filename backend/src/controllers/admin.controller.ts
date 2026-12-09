import { Request, Response } from 'express';
import { Booking } from '../models/Booking.js';
import { Contact } from '../models/Contact.js';
import { Destination } from '../models/Destination.js';
import { Hotel } from '../models/Hotel.js';
import { Inquiry } from '../models/Inquiry.js';
import { Tour } from '../models/Tour.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createDestination = asyncHandler(async (req: Request, res: Response) => {
  const dest = await Destination.create(req.body);
  return sendSuccess(res, 201, 'Destination created', dest);
});

export const updateDestination = asyncHandler(async (req: Request, res: Response) => {
  const dest = await Destination.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase() },
    req.body,
    { new: true, runValidators: true }
  );
  if (!dest) throw new ApiError(404, 'Destination not found');
  return sendSuccess(res, 200, 'Destination updated', dest);
});

export const deactivateDestination = asyncHandler(async (req: Request, res: Response) => {
  const dest = await Destination.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase() },
    { isActive: false },
    { new: true }
  );
  if (!dest) throw new ApiError(404, 'Destination not found');
  return sendSuccess(res, 200, 'Destination deactivated', dest);
});

export const createTour = asyncHandler(async (req: Request, res: Response) => {
  const tour = await Tour.create(req.body);
  return sendSuccess(res, 201, 'Tour created', tour);
});

export const updateTour = asyncHandler(async (req: Request, res: Response) => {
  const tour = await Tour.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase() },
    req.body,
    { new: true, runValidators: true }
  );
  if (!tour) throw new ApiError(404, 'Tour not found');
  return sendSuccess(res, 200, 'Tour updated', tour);
});

export const deactivateTour = asyncHandler(async (req: Request, res: Response) => {
  const tour = await Tour.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase() },
    { isActive: false },
    { new: true }
  );
  if (!tour) throw new ApiError(404, 'Tour not found');
  return sendSuccess(res, 200, 'Tour deactivated', tour);
});

export const createHotel = asyncHandler(async (req: Request, res: Response) => {
  const hotel = await Hotel.create(req.body);
  return sendSuccess(res, 201, 'Hotel created', hotel);
});

export const updateHotel = asyncHandler(async (req: Request, res: Response) => {
  const hotel = await Hotel.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase() },
    req.body,
    { new: true, runValidators: true }
  );
  if (!hotel) throw new ApiError(404, 'Hotel not found');
  return sendSuccess(res, 200, 'Hotel updated', hotel);
});

export const deactivateHotel = asyncHandler(async (req: Request, res: Response) => {
  const hotel = await Hotel.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase() },
    { isActive: false },
    { new: true }
  );
  if (!hotel) throw new ApiError(404, 'Hotel not found');
  return sendSuccess(res, 200, 'Hotel deactivated', hotel);
});

export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalUsers, totalBookings, paidBookingsAgg, openInquiries, activeDestinations] =
    await Promise.all([
      User.countDocuments(),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { paymentStatus: 'PAID' } },
        { $group: { _id: null, revenueUsd: { $sum: '$totalUsd' } } }
      ]),
      Inquiry.countDocuments({ resolved: false }),
      Destination.countDocuments({ isActive: true })
    ]);

  const paidRevenueUsd = paidBookingsAgg[0]?.revenueUsd ?? 0;

  return sendSuccess(res, 200, 'Admin stats retrieved', {
    totalUsers,
    totalBookings,
    paidRevenueUsd,
    openInquiries,
    activeDestinations
  });
});

export const updateBookingStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status, paymentStatus } = req.body as {
    status?: 'CONFIRMED' | 'CANCELLED';
    paymentStatus?: 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED';
  };
  const update: Record<string, string> = {};
  if (status) update.status = status;
  if (paymentStatus) update.paymentStatus = paymentStatus;

  const booking = await Booking.findByIdAndUpdate(String(req.params.id), update, {
    new: true,
    runValidators: true
  });
  if (!booking) throw new ApiError(404, 'Booking not found');
  return sendSuccess(res, 200, 'Booking status updated', booking);
});

export const listAllInquiries = asyncHandler(async (_req: Request, res: Response) => {
  const inquiries = await Inquiry.find().sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Inquiries retrieved', inquiries);
});

export const resolveInquiry = asyncHandler(async (req: Request, res: Response) => {
  const resolved = typeof req.body?.resolved === 'boolean' ? req.body.resolved : true;
  const inquiry = await Inquiry.findByIdAndUpdate(
    String(req.params.id),
    { resolved },
    { new: true }
  );
  if (!inquiry) throw new ApiError(404, 'Inquiry not found');
  return sendSuccess(res, 200, 'Inquiry updated', inquiry);
});

export const listAllBookings = asyncHandler(async (_req: Request, res: Response) => {
  const bookings = await Booking.find().populate('user', 'name email').sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'All bookings retrieved', bookings);
});

export const listAllContacts = asyncHandler(async (_req: Request, res: Response) => {
  const contacts = await Contact.find().sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Contact inquiries retrieved', contacts);
});
