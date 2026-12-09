import { UserRole } from '../models/User.js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: UserRole;
        isEmailVerified: boolean;
      };
    }
  }
}

export {};
