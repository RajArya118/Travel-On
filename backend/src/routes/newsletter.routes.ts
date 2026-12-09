import { Router } from 'express';
import { subscribeNewsletter } from '../controllers/newsletter.controller.js';
import { publicFormRateLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { newsletterSubscribeSchema } from '../validators/contact.validator.js';

const router = Router();

router.post(
  '/subscribe',
  publicFormRateLimiter,
  validate(newsletterSubscribeSchema),
  subscribeNewsletter
);

export default router;
