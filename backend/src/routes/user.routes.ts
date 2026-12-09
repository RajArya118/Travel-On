import { Router } from 'express';
import {
  changePassword,
  getAdminOverview,
  updateProfile
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  changePasswordSchema,
  updateProfileSchema
} from '../validators/auth.schema.js';

const router = Router();

router.patch(
  '/profile',
  authenticate,
  validate(updateProfileSchema),
  asyncHandler(updateProfile)
);

router.patch(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  asyncHandler(changePassword)
);

router.get(
  '/admin/overview',
  authenticate,
  authorize('admin'),
  asyncHandler(getAdminOverview)
);

export default router;
