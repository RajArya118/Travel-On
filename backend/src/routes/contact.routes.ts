import { Router } from 'express';
import { submitContact } from '../controllers/contact.controller.js';
import { publicFormRateLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { createContactSchema } from '../validators/contact.validator.js';

const router = Router();

router.post('/', publicFormRateLimiter, validate(createContactSchema), submitContact);

export default router;
