import { Router } from 'express';
import {
  createDestination,
  createHotel,
  createTour,
  deactivateDestination,
  deactivateHotel,
  deactivateTour,
  getAdminStats,
  listAllBookings,
  listAllContacts,
  listAllInquiries,
  resolveInquiry,
  updateBookingStatus,
  updateDestination,
  updateHotel,
  updateTour
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  destinationBodySchema,
  destinationUpdateSchema,
  hotelBodySchema,
  hotelUpdateSchema,
  tourBodySchema,
  tourUpdateSchema
} from '../validators/catalog.validator.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.post('/destinations', validate(destinationBodySchema), createDestination);
router.patch('/destinations/:slug', validate(destinationUpdateSchema), updateDestination);
router.delete('/destinations/:slug', deactivateDestination);

router.post('/tours', validate(tourBodySchema), createTour);
router.patch('/tours/:slug', validate(tourUpdateSchema), updateTour);
router.delete('/tours/:slug', deactivateTour);

router.post('/hotels', validate(hotelBodySchema), createHotel);
router.patch('/hotels/:slug', validate(hotelUpdateSchema), updateHotel);
router.delete('/hotels/:slug', deactivateHotel);

router.get('/stats', getAdminStats);
router.get('/bookings', listAllBookings);
router.patch('/bookings/:id/status', updateBookingStatus);
router.get('/inquiries', listAllInquiries);
router.patch('/inquiries/:id/resolve', resolveInquiry);
router.get('/contacts', listAllContacts);

export default router;
