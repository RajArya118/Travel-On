import { Router } from 'express';
import {
  cancelMyBooking,
  createBooking,
  getMyBooking,
  listMyBookings
} from '../controllers/booking.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { createBookingSchema } from '../validators/booking.validator.js';

const router = Router();

router.use(authenticate);
router.get('/', listMyBookings);
router.post('/', validate(createBookingSchema), createBooking);
router.get('/:id', getMyBooking);
router.patch('/:id/cancel', cancelMyBooking);
router.delete('/:id', cancelMyBooking);

export default router;
