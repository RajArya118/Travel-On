import { Router } from 'express';
import { createInquiry } from '../controllers/inquiries.controller.js';
import { publicFormRateLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { createInquirySchema } from '../validators/travel.schema.js';

const router = Router();

router.post('/', publicFormRateLimiter, validate(createInquirySchema), createInquiry);

export default router;
