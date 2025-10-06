/**
 * JWT Service
 * Handles JWT token generation and verification
 */

import jwt from 'jsonwebtoken';
import { IJWTService, IJWTPayload } from '@/interfaces/auth.interfaces';
import { BaseService } from './base.service';

export class JWTService extends BaseService implements IJWTService {
  private readonly accessTokenSecret: string;
  private readonly refreshTokenSecret: string;
  private readonly accessTokenExpiry: string;
  private readonly refreshTokenExpiry: string;

  constructor() {
    super();
    
    this.accessTokenSecret = process.env.JWT_SECRET || 'your-secret-key';
    this.refreshTokenSecret = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
    this.accessTokenExpiry = process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRY || '30d';
    this.refreshTokenExpiry = process.env.JWT_REFRESH_EXPIRY || '7d';

    this.logInfo('JWT Service initialized', {
      accessTokenExpiry: this.accessTokenExpiry,
      refreshTokenExpiry: this.refreshTokenExpiry
    });
  }

  /**
   * Generate access token
   */
  generateToken(payload: IJWTPayload): string {
    try {
      const token = jwt.sign(payload, this.accessTokenSecret, {
        expiresIn: this.accessTokenExpiry,
        issuer: 'convergentview-portal',
        audience: 'convergentview-users'
      } as jwt.SignOptions);

      this.logInfo('Access token generated', { userId: payload.userId });
      return token;
    } catch (error) {
      this.logError('Error generating access token', { error, payload: { ...payload, userId: payload.userId } });
      throw error;
    }
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(payload: Omit<IJWTPayload, 'role'>): string {
    try {
      const refreshPayload = {
        ...payload,
        type: 'refresh'
      };

      const token = jwt.sign(refreshPayload, this.refreshTokenSecret, {
        expiresIn: this.refreshTokenExpiry,
        issuer: 'convergentview-portal',
        audience: 'convergentview-users'
      } as jwt.SignOptions);

      this.logInfo('Refresh token generated', { userId: payload.userId });
      return token;
    } catch (error) {
      this.logError('Error generating refresh token', { error, payload: { ...payload, userId: payload.userId } });
      throw error;
    }
  }

  /**
   * Verify access token
   */
  verifyToken(token: string): IJWTPayload {
    try {
      const decoded = jwt.verify(token, this.accessTokenSecret, {
        issuer: 'convergentview-portal',
        audience: 'convergentview-users'
      }) as IJWTPayload;

      this.logInfo('Access token verified', { userId: decoded.userId });
      return decoded;
    } catch (error) {
      this.logError('Error verifying access token', { error });
      throw error;
    }
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token: string): Omit<IJWTPayload, 'role'> {
    try {
      const decoded = jwt.verify(token, this.refreshTokenSecret, {
        issuer: 'convergentview-portal',
        audience: 'convergentview-users'
      }) as Omit<IJWTPayload, 'role'> & { type?: string };

      // Verify this is a refresh token
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }

      this.logInfo('Refresh token verified', { userId: decoded.userId });
      return {
        userId: decoded.userId,
        uniqueId: decoded.uniqueId,
        email: decoded.email
      };
    } catch (error) {
      this.logError('Error verifying refresh token', { error });
      throw error;
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  decodeToken(token: string): any {
    try {
      return jwt.decode(token);
    } catch (error) {
      this.logError('Error decoding token', { error });
      throw error;
    }
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean {
    try {
      const decoded = jwt.decode(token) as any;
      if (!decoded || !decoded.exp) {
        return true;
      }
      
      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch (error) {
      this.logError('Error checking token expiry', { error });
      return true;
    }
  }

  /**
   * Get token expiry time
   */
  getTokenExpiry(token: string): Date | null {
    try {
      const decoded = jwt.decode(token) as any;
      if (!decoded || !decoded.exp) {
        return null;
      }
      
      return new Date(decoded.exp * 1000);
    } catch (error) {
      this.logError('Error getting token expiry', { error });
      return null;
    }
  }
}
