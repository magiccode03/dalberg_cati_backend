import { AuthenticationError } from '@/utils/graphql-errors';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { GraphQLContext, JWTPayload, AuthenticatedRequest, User } from '@/types';
import { UserDBResult } from '@/types/database';
import { jwtConfig } from '@/config/environment';
import { logger } from '@/utils/logger';
import { executeQueryOne } from '@/database/mysql';

/**
 * Extract token from Authorization header
 */
const extractToken = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;

  return parts[1] || null;
};

/**
 * Verify JWT token
 */
const verifyToken = (token: string): JWTPayload => {
  try {
    return jwt.verify(token, jwtConfig.secret) as JWTPayload;
  } catch (error) {
    throw new AuthenticationError('Invalid or expired token');
  }
};

/**
 * Get user from database
 */
const getUserById = async (userId: string): Promise<User | null> => {
  try {
    const user = await executeQueryOne<UserDBResult>(
      `SELECT u.*, r.name as role_name, r.display_name as role_display_name, r.level as role_level
       FROM user u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = ? AND u.is_active = 1`,
      [userId]
    );

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      unique_id: user.unique_id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      portal_slug: user.portal_slug,
      role_id: user.role_id,
      is_active: user.is_active,
      last_login_at: user.last_login_at,
      password_changed_at: user.password_changed_at,
      created_by: user.created_by,
      created_at: user.created_at,
      updated_at: user.updated_at,
      password: user.password,
      mobile: user.mobile,
      agency: user.agency,
      role: user.role_name ? {
        id: user.role_id,
        name: user.role_name,
        display_name: user.role_display_name || '',
        level: user.role_level || 0
      } : undefined,
      phone: user.phone,
      avatar_url: user.avatar_url,
      timezone: user.timezone,
      language: user.language,
      preferences: user.preferences,
      role_name: user.role_name,
      role_display_name: user.role_display_name,
      role_level: user.role_level,
    };
  } catch (error) {
    logger.error('Failed to get user from database', { userId, error });
    return null;
  }
};

/**
 * Express middleware for authentication
 */
export const authenticateMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractToken(req);
    
    if (!token) {
      return next();
    }

    const payload = verifyToken(token);
    const user = await getUserById(payload.userId);
    
    req.user = user;
    next();
  } catch (error) {
    logger.error('Authentication middleware error', { error });
    next();
  }
};

/**
 * Express middleware for required authentication
 */
export const requireAuthMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractToken(req);
    
    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const payload = verifyToken(token);
    const user = await getUserById(payload.userId);
    
    req.user = user;
    next();
  } catch (error) {
    logger.error('Required authentication middleware error', { error });
    res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * GraphQL context creator for authentication
 */
export const createGraphQLContext = async (req: Request, res: Response): Promise<GraphQLContext> => {
  const requestId = req.headers['x-request-id'] as string || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    const token = extractToken(req);
    let user: User | undefined = undefined;

    if (token) {
      const payload = verifyToken(token);
      user = await getUserById(payload.userId) || undefined;
    }

    return {
      req: req as any,
      res,
      user,
      requestId,
    };
  } catch (error) {
    logger.error('GraphQL context creation error', { error, requestId });
    return {
      req: req as any,
      res,
      user: undefined,
      requestId,
    };
  }
};

/**
 * Role-based authorization middleware
 */
export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (!req.user?.role?.name || !allowedRoles.includes(req.user.role.name)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    next();
  };
};

/**
 * GraphQL directive for role-based authorization
 */
export const requireRoleDirective = (allowedRoles: string[]) => {
  return (next: any, _source: any, _args: any, context: GraphQLContext) => {
    if (!context.user) {
      throw new AuthenticationError('Authentication required');
    }

    if (!context.user.role?.name || !allowedRoles.includes(context.user.role.name)) {
      throw new AuthenticationError('Insufficient permissions');
    }

    return next();
  };
};
