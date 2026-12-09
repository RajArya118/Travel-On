import { NextFunction, Request, Response } from 'express';
import { User, UserRole } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/generateToken.js';
import { verifySessionToken } from '../utils/jwt.js';

export const SESSION_COOKIE_NAME = 'wl_session';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    isEmailVerified: boolean;
  };
}

export async function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sessionToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;

    if (sessionToken) {
      const payload = verifySessionToken(sessionToken);
      const user = await User.findById(payload.userId);

      if (!user || !user.isActive || user.tokenVersion !== payload.tokenVersion) {
        throw new ApiError(401, 'Session is invalid or has been revoked');
      }

      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      };
      next();
      return;
    }

    // Fallback: Bearer or accessToken cookie
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const cookieToken = req.cookies?.accessToken as string | undefined;
    const fallbackToken = bearerToken || cookieToken;

    if (!fallbackToken) {
      throw new ApiError(401, 'Authentication required');
    }

    const decoded = verifyAccessToken(fallbackToken);
    if (decoded.type !== 'access') {
      throw new ApiError(401, 'Invalid token type');
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      throw new ApiError(401, 'User account not found or inactive');
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isEmailVerified: user.isEmailVerified
    };
    next();
  } catch (err) {
    if (err instanceof ApiError) {
      next(err);
      return;
    }
    next(new ApiError(401, 'Invalid or expired session token'));
  }
}
