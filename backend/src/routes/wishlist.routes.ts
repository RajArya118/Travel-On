import { Router } from 'express';
import {
  getWishlist,
  toggleFavoriteByDestinationId,
  toggleWishlist
} from '../controllers/wishlist.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { toggleWishlistSchema } from '../validators/booking.validator.js';

const router = Router();

router.use(authenticate);
router.get('/', getWishlist);
router.post('/toggle', validate(toggleWishlistSchema), toggleWishlist);
router.post('/:destinationId', toggleFavoriteByDestinationId);

export default router;
