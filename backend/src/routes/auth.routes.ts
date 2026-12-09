import { Router } from 'express';
import {
  forgotPassword,
  getCsrfToken,
  getMe,
  login,
  logout,
  register,
  resendVerification,
  resetPassword,
  verifyEmail
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authSensitiveLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema
} from '../validators/auth.schema.js';

const router = Router();

router.get('/csrf-token', getCsrfToken);
router.post('/register', authSensitiveLimiter, validate(registerSchema), asyncHandler(register));
router.post('/login', authSensitiveLimiter, validate(loginSchema), asyncHandler(login));
router.post('/logout', authenticate, asyncHandler(logout));
router.get('/me', authenticate, asyncHandler(getMe));
router.post(
  '/forgot-password',
  authSensitiveLimiter,
  validate(forgotPasswordSchema),
  asyncHandler(forgotPassword)
);
router.post(
  '/reset-password',
  authSensitiveLimiter,
  validate(resetPasswordSchema),
  asyncHandler(resetPassword)
);
router.post('/verify-email', validate(verifyEmailSchema), asyncHandler(verifyEmail));
router.post(
  '/resend-verification',
  authSensitiveLimiter,
  validate(resendVerificationSchema),
  asyncHandler(resendVerification)
);

export default router;
