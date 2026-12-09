import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import bookingRoutes from './booking.routes.js';
import contactRoutes from './contact.routes.js';
import destinationRoutes from './destination.routes.js';
import hotelRoutes from './hotel.routes.js';
import inquiriesRoutes from './inquiries.routes.js';
import newsletterRoutes from './newsletter.routes.js';
import paymentRoutes from './payment.routes.js';
import reviewRoutes from './review.routes.js';
import tourRoutes from './tour.routes.js';
import userRoutes from './user.routes.js';
import wishlistRoutes from './wishlist.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Wanderlust API v1 is healthy' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/destinations', destinationRoutes);
router.use('/tours', tourRoutes);
router.use('/hotels', hotelRoutes);
router.use('/bookings', bookingRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/reviews', reviewRoutes);
router.use('/contact', contactRoutes);
router.use('/inquiries', inquiriesRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/payments', paymentRoutes);
router.use('/admin', adminRoutes);

export default router;
