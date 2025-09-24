import jwt from 'jsonwebtoken';
import { jwtConfig } from '@/config/environment';

/**
 * Generate JWT token
 */
export const generateToken = (payload: Record<string, unknown>): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  } as jwt.SignOptions);
};

/**
 * Generate refresh token
 */
export const generateRefreshToken = (payload: Record<string, unknown>): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.refreshExpiresIn,
  } as jwt.SignOptions);
};

/**
 * Verify JWT token
 */
export const verifyToken = (token: string): any => {
  return jwt.verify(token, jwtConfig.secret);
};

/**
 * Decode JWT token without verification
 */
export const decodeToken = (token: string): any => {
  return jwt.decode(token);
};
