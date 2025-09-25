import { Response, NextFunction } from 'express';
import { ResponseHelper } from '@/utils/response';
import { MESSAGES } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { executeQuery, executeQueryOne, executeInsert, executeUpdate, executeDelete } from '@/database/mysql';
import { AuthenticatedRequest } from '@/types';
import { z } from 'zod';

/**
 * User Management Controller
 * Handles user CRUD operations and user management
 */

// Validation schemas
const createUserSchema = z.object({
  uniqueId: z.string().min(1, 'Unique ID is required').max(50, 'Unique ID too long'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required').max(100, 'First name too long'),
  lastName: z.string().min(1, 'Last name is required').max(100, 'Last name too long'),
  portalSlug: z.string().optional(),
  roleId: z.number().int().positive('Role ID must be a positive integer'),
});

const updateUserSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  firstName: z.string().min(1, 'First name is required').max(100, 'First name too long').optional(),
  lastName: z.string().min(1, 'Last name is required').max(100, 'Last name too long').optional(),
  portalSlug: z.string().optional(),
  roleId: z.number().int().positive('Role ID must be a positive integer').optional(),
  isActive: z.boolean().optional(),
});

/**
 * @swagger
 * tags:
 *   name: User Management
 *   description: User management and user-related operations
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users with pagination
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of users per page
 *       - in: query
 *         name: roleId
 *         schema:
 *           type: integer
 *         description: Filter by role ID
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or email
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getAllUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      roleId, 
      isActive, 
      search 
    } = req.query;
    
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;
    
    logger.info('Fetching users', { 
      userId: req.user?.id, 
      page: pageNum,
      limit: limitNum,
      roleId,
      isActive,
      search
    });

    // Build WHERE clause
    const whereConditions: string[] = [];
    const params: any[] = [];
    
    if (roleId) {
      whereConditions.push('u.role_id = ?');
      params.push(roleId);
    }
    
    if (isActive !== undefined) {
      whereConditions.push('u.is_active = ?');
      params.push(isActive === 'true');
    }
    
    if (search) {
      whereConditions.push('(u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)');
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    let countQuery = `
      SELECT COUNT(*) as total
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
    `;
    
    if (whereClause) {
      countQuery += `\n      ${whereClause}`;
    }
    
    const countResult = await executeQueryOne<{ total: number }>(countQuery, params);
    const total = countResult?.total || 0;

    // Get users with pagination
    let usersQuery = `
      SELECT 
        u.id,
        u.unique_id as uniqueId,
        u.email,
        u.first_name as firstName,
        u.last_name as lastName,
        u.portal_slug as portalSlug,
        u.role_id as roleId,
        u.is_active as isActive,
        u.last_login_at as lastLoginAt,
        u.created_at as createdAt,
        u.updated_at as updatedAt,
        r.name as roleName,
        r.display_name as roleDisplayName,
        r.level as roleLevel
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
    `;
    
    if (whereClause) {
      usersQuery += `\n      ${whereClause}`;
    }
    
    usersQuery += `
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const users = await executeQuery(usersQuery, [...params, limitNum, offset]);

    const totalPages = Math.ceil(total / limitNum);

    const pagination = {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    };

    logger.info('Users retrieved successfully', { 
      userId: req.user?.id, 
      count: users.length,
      total,
      page: pageNum
    });

    const response = {
      success: true,
      data: users,
      pagination,
      message: MESSAGES.USER.SUCCESS.LIST_RETRIEVED,
      timestamp: new Date().toISOString(),
    };
    
    res.status(200).json(response);
  } catch (error) {
    logger.error('Error fetching users:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getUserById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    logger.info('Fetching user by ID', { 
      userId: req.user?.id, 
      targetUserId: id 
    });

    const user = await executeQueryOne(`
      SELECT 
        u.id,
        u.unique_id as uniqueId,
        u.email,
        u.first_name as firstName,
        u.last_name as lastName,
        u.portal_slug as portalSlug,
        u.role_id as roleId,
        u.is_active as isActive,
        u.last_login_at as lastLoginAt,
        u.created_at as createdAt,
        u.updated_at as updatedAt,
        r.name as roleName,
        r.display_name as roleDisplayName,
        r.level as roleLevel
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `, [id]);

    if (!user) {
      return ResponseHelper.notFound(res, MESSAGES.USER.ERROR.NOT_FOUND);
    }

    logger.info('User retrieved successfully', { 
      userId: req.user?.id, 
      targetUserId: id 
    });

    return ResponseHelper.success(res, user, MESSAGES.USER.SUCCESS.RETRIEVED);
  } catch (error) {
    logger.error('Error fetching user:', { error, userId: req.user?.id, targetUserId: req.params.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create new user
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserInput'
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const createUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user has permission to create users (Super Admin only)
    if (!req.user || req.user.role?.name !== 'super_admin') {
      return ResponseHelper.forbidden(res, MESSAGES.USER.ERROR.INSUFFICIENT_PERMISSIONS);
    }

    const validatedData = createUserSchema.parse(req.body);
    
    logger.info('Creating new user', { 
      userId: req.user.id, 
      userEmail: validatedData.email,
      userUniqueId: validatedData.uniqueId
    });

    // Check if unique ID already exists
    const existingUniqueId = await executeQueryOne(
      'SELECT id FROM users WHERE unique_id = ?',
      [validatedData.uniqueId]
    );

    if (existingUniqueId) {
      return ResponseHelper.conflict(res, MESSAGES.USER.ERROR.UNIQUE_ID_EXISTS);
    }

    // Check if email already exists
    const existingEmail = await executeQueryOne(
      'SELECT id FROM users WHERE email = ?',
      [validatedData.email]
    );

    if (existingEmail) {
      return ResponseHelper.conflict(res, MESSAGES.USER.ERROR.EMAIL_EXISTS);
    }

    // Check if role exists
    const roleExists = await executeQueryOne(
      'SELECT id FROM roles WHERE id = ? AND is_active = true',
      [validatedData.roleId]
    );

    if (!roleExists) {
      return ResponseHelper.badRequest(res, MESSAGES.USER.ERROR.INVALID_ROLE);
    }

    // Hash password
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    // Generate portal slug if not provided
    const portalSlug = validatedData.portalSlug || 
      `${validatedData.firstName.toLowerCase()}-${validatedData.lastName.toLowerCase()}`.replace(/[^a-z0-9-]/g, '');

    const result = await executeInsert(`
      INSERT INTO users (
        unique_id, email, password, first_name, last_name, 
        portal_slug, role_id, is_active, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, true, ?, NOW(), NOW())
    `, [
      validatedData.uniqueId,
      validatedData.email,
      hashedPassword,
      validatedData.firstName,
      validatedData.lastName,
      portalSlug,
      validatedData.roleId,
      req.user.id
    ]);

    // Fetch the created user
    const newUser = await executeQueryOne(`
      SELECT 
        u.id,
        u.unique_id as uniqueId,
        u.email,
        u.first_name as firstName,
        u.last_name as lastName,
        u.portal_slug as portalSlug,
        u.role_id as roleId,
        u.is_active as isActive,
        u.last_login_at as lastLoginAt,
        u.created_at as createdAt,
        u.updated_at as updatedAt,
        r.name as roleName,
        r.display_name as roleDisplayName,
        r.level as roleLevel
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `, [result.insertId]);

    logger.info('User created successfully', { 
      userId: req.user.id, 
      newUserId: result.insertId,
      userEmail: validatedData.email
    });

    return ResponseHelper.created(res, newUser, MESSAGES.USER.SUCCESS.CREATED);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return ResponseHelper.validationError(res, MESSAGES.USER.VALIDATION.VALIDATION_ERROR);
    }
    logger.error('Error creating user:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUserInput'
 *     responses:
 *       200:
 *         description: User updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user has permission to update users (Super Admin only)
    if (!req.user || req.user.role?.name !== 'super_admin') {
      return ResponseHelper.forbidden(res, MESSAGES.USER.ERROR.INSUFFICIENT_PERMISSIONS);
    }

    const { id } = req.params;
    const validatedData = updateUserSchema.parse(req.body);
    
    logger.info('Updating user', { 
      userId: req.user.id, 
      targetUserId: id,
      updates: Object.keys(validatedData)
    });

    // Check if user exists
    const existingUser = await executeQueryOne(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (!existingUser) {
      return ResponseHelper.notFound(res, MESSAGES.USER.ERROR.NOT_FOUND);
    }

    // Check if email already exists (if email is being updated)
    if (validatedData.email) {
      const emailExists = await executeQueryOne(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [validatedData.email, id]
      );

      if (emailExists) {
        return ResponseHelper.conflict(res, MESSAGES.USER.ERROR.EMAIL_EXISTS);
      }
    }

    // Check if role exists (if role is being updated)
    if (validatedData.roleId) {
      const roleExists = await executeQueryOne(
        'SELECT id FROM roles WHERE id = ? AND is_active = true',
        [validatedData.roleId]
      );

      if (!roleExists) {
        return ResponseHelper.badRequest(res, MESSAGES.USER.ERROR.INVALID_ROLE);
      }
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (validatedData.email !== undefined) {
      updateFields.push('email = ?');
      updateValues.push(validatedData.email);
    }
    if (validatedData.firstName !== undefined) {
      updateFields.push('first_name = ?');
      updateValues.push(validatedData.firstName);
    }
    if (validatedData.lastName !== undefined) {
      updateFields.push('last_name = ?');
      updateValues.push(validatedData.lastName);
    }
    if (validatedData.portalSlug !== undefined) {
      updateFields.push('portal_slug = ?');
      updateValues.push(validatedData.portalSlug);
    }
    if (validatedData.roleId !== undefined) {
      updateFields.push('role_id = ?');
      updateValues.push(validatedData.roleId);
    }
    if (validatedData.isActive !== undefined) {
      updateFields.push('is_active = ?');
      updateValues.push(validatedData.isActive);
    }

    if (updateFields.length === 0) {
      return ResponseHelper.badRequest(res, MESSAGES.USER.ERROR.NO_UPDATES);
    }

    updateFields.push('updated_at = NOW()');
    updateValues.push(id);

    await executeUpdate(`
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `, updateValues);

    // Fetch the updated user
    const updatedUser = await executeQueryOne(`
      SELECT 
        u.id,
        u.unique_id as uniqueId,
        u.email,
        u.first_name as firstName,
        u.last_name as lastName,
        u.portal_slug as portalSlug,
        u.role_id as roleId,
        u.is_active as isActive,
        u.last_login_at as lastLoginAt,
        u.created_at as createdAt,
        u.updated_at as updatedAt,
        r.name as roleName,
        r.display_name as roleDisplayName,
        r.level as roleLevel
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `, [id]);

    logger.info('User updated successfully', { 
      userId: req.user.id, 
      targetUserId: id 
    });

    return ResponseHelper.success(res, updatedUser, MESSAGES.USER.SUCCESS.UPDATED);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return ResponseHelper.validationError(res, MESSAGES.USER.VALIDATION.VALIDATION_ERROR);
    }
    logger.error('Error updating user:', { error, userId: req.user?.id, targetUserId: req.params.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: User deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       400:
 *         description: Cannot delete own account
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user has permission to delete users (Super Admin only)
    if (!req.user || req.user.role?.name !== 'super_admin') {
      return ResponseHelper.forbidden(res, MESSAGES.USER.ERROR.INSUFFICIENT_PERMISSIONS);
    }

    const { id } = req.params;
    
    logger.info('Deleting user', { 
      userId: req.user.id, 
      targetUserId: id 
    });

    // Check if user exists
    const existingUser = await executeQueryOne(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (!existingUser) {
      return ResponseHelper.notFound(res, MESSAGES.USER.ERROR.NOT_FOUND);
    }

    // Prevent self-deletion
    if (req.user.id === parseInt(id, 10)) {
      return ResponseHelper.badRequest(res, MESSAGES.USER.ERROR.CANNOT_DELETE_SELF);
    }

    await executeDelete('DELETE FROM users WHERE id = ?', [id]);

    logger.info('User deleted successfully', { 
      userId: req.user.id, 
      targetUserId: id 
    });

    return ResponseHelper.success(res, null, MESSAGES.USER.SUCCESS.DELETED);
  } catch (error) {
    logger.error('Error deleting user:', { error, userId: req.user?.id, targetUserId: req.params.id });
    next(error);
  }
};
