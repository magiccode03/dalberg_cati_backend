import { Request, Response } from 'express';
import { loginSchema, registerSchema } from '@/schemas/auth';
import { executeQueryOne, executeInsert } from '@/database/mysql';
import { generateToken, generateRefreshToken, verifyToken } from '@/utils/jwt';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AppError } from '@/utils/errors';
import { AuthenticatedRequest } from '@/types';

/**
 * User login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { uniqueId, password } = loginSchema.parse(req.body);

    // Find user by unique ID
    const user = await executeQueryOne(
      `SELECT u.*, r.name as role_name, r.display_name as role_display_name, r.level as role_level
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.unique_id = ? AND u.is_active = true`,
      [uniqueId]
    );

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    // Verify password (assuming bcrypt is used)
    const bcrypt = require('bcrypt');
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      throw new AppError('Invalid credentials', 401);
    }

    // Generate tokens
    const token = generateToken({ 
      userId: user.id, 
      uniqueId: user.unique_id, 
      email: user.email, 
      role: user.role_name 
    });
    const refreshToken = generateRefreshToken({ 
      userId: user.id, 
      uniqueId: user.unique_id, 
      email: user.email 
    });

    // Update last login
    await executeInsert(
      'UPDATE users SET last_login_at = NOW() WHERE id = ?',
      [user.id]
    );

    logger.info('User logged in successfully', { userId: user.id, uniqueId: user.unique_id });

    ResponseHelper.success(res, {
      token,
      refreshToken,
      user: {
        id: user.id,
        uniqueId: user.unique_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        portalSlug: user.portal_slug,
        role: {
          id: user.role_id,
          name: user.role_name,
          displayName: user.role_display_name,
          level: user.role_level
        },
        isActive: user.is_active,
        lastLoginAt: user.last_login_at,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      }
    });
  } catch (error) {
    logger.error('Login failed', { error });
    ResponseHelper.error(res, error);
  }
};

/**
 * Register new user (Super Admin only)
 */
export const registerUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userData = registerSchema.parse(req.body);

    // Check if user has Super Admin role
    if (!req.user || req.user.role?.level !== 3) {
      throw new AppError('Super Admin role required', 403);
    }

    // Check if unique ID already exists
    const existingUser = await executeQueryOne(
      'SELECT id FROM users WHERE unique_id = ? OR email = ?',
      [userData.uniqueId, userData.email]
    );

    if (existingUser) {
      throw new AppError('User with this unique ID or email already exists', 409);
    }

    // Hash password
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // Create user
    const result = await executeInsert(
      `INSERT INTO users (unique_id, email, password, first_name, last_name, portal_slug, role_id, is_active, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, true, ?, NOW(), NOW())`,
      [
        userData.uniqueId,
        userData.email,
        hashedPassword,
        userData.firstName,
        userData.lastName,
        userData.portalSlug,
        userData.roleId,
        req.user.id
      ]
    );

    // Get the created user
    const newUser = await executeQueryOne(
      `SELECT u.*, r.name as role_name, r.display_name as role_display_name, r.level as role_level
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [result.insertId]
    );

    // Generate tokens
    const token = generateToken({ 
      userId: newUser.id, 
      uniqueId: newUser.unique_id, 
      email: newUser.email, 
      role: newUser.role_name 
    });
    const refreshToken = generateRefreshToken({ 
      userId: newUser.id, 
      uniqueId: newUser.unique_id, 
      email: newUser.email 
    });

    logger.info('User registered successfully', { newUserId: newUser.id, uniqueId: newUser.unique_id, email: newUser.email });

    ResponseHelper.created(res, {
      token,
      refreshToken,
      user: {
        id: newUser.id,
        uniqueId: newUser.unique_id,
        email: newUser.email,
        firstName: newUser.first_name,
        lastName: newUser.last_name,
        portalSlug: newUser.portal_slug,
        role: {
          id: newUser.role_id,
          name: newUser.role_name,
          displayName: newUser.role_display_name,
          level: newUser.role_level
        },
        isActive: newUser.is_active,
        createdAt: newUser.created_at,
        updatedAt: newUser.updated_at
      }
    });
  } catch (error) {
    logger.error('User registration failed', { error });
    ResponseHelper.error(res, error);
  }
};

/**
 * Refresh authentication token
 */
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    // Verify refresh token
    const decoded = verifyToken(refreshToken);
    
    // Get user
    const user = await executeQueryOne(
      `SELECT u.*, r.name as role_name, r.display_name as role_display_name, r.level as role_level
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = ? AND u.is_active = true`,
      [decoded.userId]
    );

    if (!user) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Generate new tokens
    const newToken = generateToken({ 
      userId: user.id, 
      uniqueId: user.unique_id, 
      email: user.email, 
      role: user.role_name 
    });
    const newRefreshToken = generateRefreshToken({ 
      userId: user.id, 
      uniqueId: user.unique_id, 
      email: user.email 
    });

    logger.info('Token refreshed successfully', { userId: user.id, uniqueId: user.unique_id });

    ResponseHelper.success(res, {
      token: newToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        uniqueId: user.unique_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        portalSlug: user.portal_slug,
        role: {
          id: user.role_id,
          name: user.role_name,
          displayName: user.role_display_name,
          level: user.role_level
        },
        isActive: user.is_active,
        lastLoginAt: user.last_login_at,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      }
    });
  } catch (error) {
    logger.error('Token refresh failed', { error });
    ResponseHelper.error(res, error);
  }
};

/**
 * User logout
 */
export const logout = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    // TODO: Remove refresh token from database or implement caching later

    logger.info('User logged out successfully', { userId: req.user.id });

    ResponseHelper.success(res, { message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Logout failed', { error });
    ResponseHelper.error(res, error);
  }
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    ResponseHelper.success(res, req.user);
  } catch (error) {
    logger.error('Get current user failed', { error });
    ResponseHelper.error(res, error);
  }
};
