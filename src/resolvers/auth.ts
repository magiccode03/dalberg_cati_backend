import { AuthenticationError, UserInputError } from '@/utils/graphql-errors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { GraphQLContext } from '@/types';
import { jwtConfig } from '@/config/environment';
import { registerSchema, loginSchema, changePasswordSchema } from '@/schemas/auth';
import { logger } from '@/utils/logger';
import { executeQuery, executeQueryOne, executeInsert } from '@/database/mysql';
// Valkey/Redis removed - caching will be implemented later if needed
import { UserDBResult, InsertResult } from '@/types/database';

/**
 * Generate JWT token
 */
const generateToken = (payload: Record<string, unknown>): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  } as jwt.SignOptions);
};

/**
 * Generate refresh token
 */
const generateRefreshToken = (payload: Record<string, unknown>): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.refreshExpiresIn,
  } as jwt.SignOptions);
};

/**
 * Hash password
 */
const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};

/**
 * Verify password
 */
const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/**
 * Register a new user
 */
export const registerUser = async (
  parent: any,
  args: { input: any },
  context: GraphQLContext
) => {
  try {
    const validatedInput = registerSchema.parse(args.input);

    // Check if user already exists (by unique_id or email)
    const existingUser = await executeQueryOne<UserDBResult>(
      'SELECT id FROM users WHERE unique_id = ? OR email = ?',
      [validatedInput.uniqueId, validatedInput.email]
    );

    if (existingUser) {
      throw new UserInputError('User with this Unique ID or email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedInput.password);

    // Create user
    const result = await executeInsert(
      `INSERT INTO users (unique_id, email, password, first_name, last_name, portal_slug, role_id, is_active, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        validatedInput.uniqueId,
        validatedInput.email,
        hashedPassword,
        validatedInput.firstName,
        validatedInput.lastName,
        validatedInput.portalSlug,
        validatedInput.roleId,
        true,
        context.user?.id || null, // Super Admin who is creating the user
      ]
    );

    const userId = result.insertId;

    // Get created user with role information
    const user = await executeQueryOne<UserDBResult>(
      `SELECT u.id, u.unique_id, u.email, u.first_name, u.last_name, u.portal_slug, u.role_id, u.is_active, u.created_at, u.updated_at,
              r.name as role_name, r.display_name as role_display_name, r.level as role_level
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [userId]
    );

    if (!user) {
      throw new Error('Failed to create user');
    }

    // Generate tokens
    const token = generateToken({ userId: user.id, uniqueId: user.unique_id, email: user.email, role: user.role_name });
    const refreshToken = generateRefreshToken({ userId: user.id, uniqueId: user.unique_id, email: user.email });

    // Store refresh token in cache
    // TODO: Store refresh token in database or implement caching later

    logger.info('User registered successfully', { userId: user.id, uniqueId: user.unique_id, email: user.email });

    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        uniqueId: user.unique_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        portalSlug: user.portal_slug,
        role: user.role_name ? {
          id: user.role_id,
          name: user.role_name,
          displayName: user.role_display_name,
          level: user.role_level,
        } : null,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    };
  } catch (error) {
    logger.error('User registration failed:', { error });
    throw error;
  }
};

/**
 * Login user
 */
export const loginUser = async (
  parent: any,
  args: { input: any },
  context: GraphQLContext
) => {
  try {
    const validatedInput = loginSchema.parse(args.input);

    // Find user by unique_id
    const user = await executeQueryOne<UserDBResult>(
      `SELECT u.id, u.unique_id, u.email, u.password, u.first_name, u.last_name, u.portal_slug, u.role_id, u.is_active, u.created_at, u.updated_at,
              r.name as role_name, r.display_name as role_display_name, r.level as role_level
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.unique_id = ?`,
      [validatedInput.uniqueId]
    );

    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }

    if (!user.is_active) {
      throw new AuthenticationError('Account is deactivated');
    }

    // Verify password
    const isValidPassword = await verifyPassword(validatedInput.password, user.password || '');
    if (!isValidPassword) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Generate tokens
    const token = generateToken({ userId: user.id, uniqueId: user.unique_id, email: user.email, role: user.role_name });
    const refreshToken = generateRefreshToken({ userId: user.id, uniqueId: user.unique_id, email: user.email });

    // Store refresh token in cache
    // TODO: Store refresh token in database or implement caching later

    logger.info('User logged in successfully', { userId: user.id, uniqueId: user.unique_id, email: user.email });

    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        uniqueId: user.unique_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        portalSlug: user.portal_slug,
        role: user.role_name ? {
          id: user.role_id,
          name: user.role_name,
          displayName: user.role_display_name,
          level: user.role_level,
        } : null,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    };
  } catch (error) {
    logger.error('User login failed:', { error });
    throw error;
  }
};

/**
 * Refresh token
 */
export const refreshToken = async (
  parent: any,
  args: { refreshToken: string },
  context: GraphQLContext
) => {
  try {
    const decoded = jwt.verify(args.refreshToken, jwtConfig.secret) as any;

    // Get user with role information
    const user = await executeQueryOne<UserDBResult>(
      `SELECT u.id, u.unique_id, u.email, u.first_name, u.last_name, u.portal_slug, u.role_id, u.is_active, u.created_at, u.updated_at,
              r.name as role_name, r.display_name as role_display_name, r.level as role_level
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [decoded.userId]
    );

    if (!user || !user.is_active) {
      throw new AuthenticationError('User not found or inactive');
    }

    // Generate new tokens
    const newToken = generateToken({ userId: user.id, uniqueId: user.unique_id, email: user.email, role: user.role_name });
    const newRefreshToken = generateRefreshToken({ userId: user.id, uniqueId: user.unique_id, email: user.email });

    // Update refresh token in cache
    // TODO: Store refresh token in database or implement caching later

    logger.info('Token refreshed successfully', { userId: user.id, uniqueId: user.unique_id });

    return {
      token: newToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        uniqueId: user.unique_id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        portalSlug: user.portal_slug,
        role: user.role_name ? {
          id: user.role_id,
          name: user.role_name,
          displayName: user.role_display_name,
          level: user.role_level,
        } : null,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    };
  } catch (error) {
    logger.error('Token refresh failed:', { error });
    throw new AuthenticationError('Invalid refresh token');
  }
};

/**
 * Logout user
 */
export const logoutUser = async (
  parent: any,
  args: any,
  context: GraphQLContext
) => {
  if (!context.user) {
    throw new AuthenticationError('Authentication required');
  }

  try {
    // Remove refresh token from cache
    // TODO: Remove refresh token from database or implement caching later

    logger.info('User logged out successfully', { userId: context.user.id });

    return true;
  } catch (error) {
    logger.error('User logout failed:', { error });
    throw error;
  }
};

/**
 * Change password
 */
export const changePassword = async (
  parent: any,
  args: { input: any },
  context: GraphQLContext
) => {
  if (!context.user) {
    throw new AuthenticationError('Authentication required');
  }

  try {
    const validatedInput = changePasswordSchema.parse(args.input);

    // Get user with password
    const user = await executeQueryOne<UserDBResult>(
      'SELECT id, password FROM users WHERE id = ?',
      [context.user.id]
    );

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    // Verify current password
    const isValidPassword = await verifyPassword(validatedInput.currentPassword, user.password || '');
    if (!isValidPassword) {
      throw new UserInputError('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await hashPassword(validatedInput.newPassword);

    // Update password
    await executeQuery(
      'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, context.user.id]
    );

    logger.info('Password changed successfully', { userId: context.user.id });

    return true;
  } catch (error) {
    logger.error('Password change failed:', { error });
    throw error;
  }
};

/**
 * Get current user
 */
export const me = async (
  parent: any,
  args: any,
  context: GraphQLContext
) => {
  if (!context.user) {
    throw new AuthenticationError('Authentication required');
  }

  return {
    id: context.user.id,
    uniqueId: context.user.unique_id,
    email: context.user.email,
    firstName: context.user.first_name,
    lastName: context.user.last_name,
    portalSlug: context.user.portal_slug,
    role: context.user.role,
    isActive: context.user.is_active,
    createdAt: context.user.created_at,
    updatedAt: context.user.updated_at,
  };
};