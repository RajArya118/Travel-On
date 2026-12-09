import { NextFunction, Response } from 'express';
import { UserRole } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { AuthenticatedRequest } from './authenticate.js';

export function authorize(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, 'Insufficient permissions for this resource'));
      return;
    }
    next();
  };
}
