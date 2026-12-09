import { Router } from 'express';
import { createReview, listReviews } from '../controllers/review.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { createReviewSchema } from '../validators/review.validator.js';

const router = Router();

router.get('/', listReviews);
router.post('/', authenticate, validate(createReviewSchema), createReview);

export default router;
