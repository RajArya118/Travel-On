import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
import { UserRole } from '../models/User.js';

export interface SessionJwtPayload {
  userId: string;
  role: UserRole;
  tokenVersion: number;
}

export function signSessionToken(payload: SessionJwtPayload, rememberMe: boolean): string {
  return jwt.sign(payload, getEnv().JWT_SECRET, {
    expiresIn: rememberMe ? '7d' : '1d'
  });
}

export function verifySessionToken(token: string): SessionJwtPayload {
  return jwt.verify(token, getEnv().JWT_SECRET) as SessionJwtPayload;
}
