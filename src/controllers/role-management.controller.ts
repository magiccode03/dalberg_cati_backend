import { Response, NextFunction } from 'express';
import { ResponseHelper } from '@/utils/response';
import { MESSAGES } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { executeQuery, executeQueryOne, executeInsert, executeUpdate, executeDelete } from '@/database/mysql';
import { AuthenticatedRequest } from '@/types';
import { z } from 'zod';

/**
 * Role Management Controller
 * Handles role CRUD operations and role-based access control
 */

// Validation schemas
const createRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50, 'Role name too long'),
  displayName: z.string().min(1, 'Display name is required').max(100, 'Display name too long'),
  description: z.string().optional(),
  level: z.number().int().min(1, 'Level must be at least 1').max(10, 'Level must be at most 10'),
  isActive: z.boolean().optional().default(true),
});

const updateRoleSchema = createRoleSchema.partial();

/**
 * @swagger
 * tags:
 *   name: Role Management
 *   description: Role management and access control operations
 */

/**
 * @swagger
 * /api/roles:
 *   get:
 *     summary: Get all roles
 *     tags: [Role Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *     responses:
 *       200:
 *         description: Roles retrieved successfully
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
 *                     $ref: '#/components/schemas/Role'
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
export const getAllRoles = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { isActive } = req.query;
    
    logger.info('Fetching all roles', { 
      userId: req.user?.id, 
      isActive: isActive 
    });

    let query = `
      SELECT 
        r.id,
        r.name,
        r.display_name as displayName,
        r.description,
        r.level,
        r.is_active as isActive,
        r.created_at as createdAt,
        r.updated_at as updatedAt,
        COUNT(u.id) as userCount
      FROM roles r
      LEFT JOIN users u ON r.id = u.role_id AND u.is_active = true
    `;

    const params: any[] = [];
    
    if (isActive !== undefined) {
      query += ' WHERE r.is_active = ?';
      params.push(isActive === 'true');
    }

    query += ' GROUP BY r.id ORDER BY r.level ASC, r.name ASC';

    const roles = await executeQuery(query, params);

    logger.info('Roles retrieved successfully', { 
      userId: req.user?.id, 
      count: roles.length 
    });

    return ResponseHelper.success(res, roles, MESSAGES.ROLE.SUCCESS.LIST_RETRIEVED);
  } catch (error) {
    logger.error('Error fetching roles:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/roles/{id}:
 *   get:
 *     summary: Get role by ID
 *     tags: [Role Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Role ID
 *     responses:
 *       200:
 *         description: Role retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Role'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       404:
 *         description: Role not found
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
export const getRoleById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    logger.info('Fetching role by ID', { 
      userId: req.user?.id, 
      roleId: id 
    });

    const role = await executeQueryOne(`
      SELECT 
        r.id,
        r.name,
        r.display_name as displayName,
        r.description,
        r.level,
        r.is_active as isActive,
        r.created_at as createdAt,
        r.updated_at as updatedAt,
        COUNT(u.id) as userCount
      FROM roles r
      LEFT JOIN users u ON r.id = u.role_id AND u.is_active = true
      WHERE r.id = ?
      GROUP BY r.id
    `, [id]);

    if (!role) {
      return ResponseHelper.notFound(res, MESSAGES.ROLE.ERROR.NOT_FOUND);
    }

    logger.info('Role retrieved successfully', { 
      userId: req.user?.id, 
      roleId: id 
    });

    return ResponseHelper.success(res, role, MESSAGES.ROLE.SUCCESS.RETRIEVED);
  } catch (error) {
    logger.error('Error fetching role:', { error, userId: req.user?.id, roleId: req.params.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/roles:
 *   post:
 *     summary: Create new role
 *     tags: [Role Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRoleInput'
 *     responses:
 *       201:
 *         description: Role created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Role'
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
export const createRole = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user has permission to create roles (Super Admin only)
    if (!req.user || req.user.role?.name !== 'super_admin') {
      return ResponseHelper.forbidden(res, MESSAGES.ROLE.ERROR.INSUFFICIENT_PERMISSIONS);
    }

    const validatedData = createRoleSchema.parse(req.body);
    
    logger.info('Creating new role', { 
      userId: req.user.id, 
      roleName: validatedData.name 
    });

    // Check if role name already exists
    const existingRole = await executeQueryOne(
      'SELECT id FROM roles WHERE name = ?',
      [validatedData.name]
    );

    if (existingRole) {
      return ResponseHelper.conflict(res, MESSAGES.ROLE.ERROR.ALREADY_EXISTS);
    }

    const result = await executeInsert(`
      INSERT INTO roles (name, display_name, description, level, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, NOW(), NOW())
    `, [
      validatedData.name,
      validatedData.displayName,
      validatedData.description || null,
      validatedData.level,
      validatedData.isActive
    ]);

    // Fetch the created role
    const newRole = await executeQueryOne(`
      SELECT 
        id,
        name,
        display_name as displayName,
        description,
        level,
        is_active as isActive,
        created_at as createdAt,
        updated_at as updatedAt
      FROM roles 
      WHERE id = ?
    `, [result.insertId]);

    logger.info('Role created successfully', { 
      userId: req.user.id, 
      roleId: result.insertId,
      roleName: validatedData.name 
    });

    return ResponseHelper.created(res, newRole, MESSAGES.ROLE.SUCCESS.CREATED);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return ResponseHelper.validationError(res, MESSAGES.ROLE.VALIDATION.VALIDATION_ERROR);
    }
    logger.error('Error creating role:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/roles/{id}:
 *   put:
 *     summary: Update role
 *     tags: [Role Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Role ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateRoleInput'
 *     responses:
 *       200:
 *         description: Role updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Role'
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
 *         description: Role not found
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
export const updateRole = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user has permission to update roles (Super Admin only)
    if (!req.user || req.user.role?.name !== 'super_admin') {
      return ResponseHelper.forbidden(res, MESSAGES.ROLE.ERROR.INSUFFICIENT_PERMISSIONS);
    }

    const { id } = req.params;
    const validatedData = updateRoleSchema.parse(req.body);
    
    logger.info('Updating role', { 
      userId: req.user.id, 
      roleId: id,
      updates: Object.keys(validatedData)
    });

    // Check if role exists
    const existingRole = await executeQueryOne(
      'SELECT id FROM roles WHERE id = ?',
      [id]
    );

    if (!existingRole) {
      return ResponseHelper.notFound(res, MESSAGES.ROLE.ERROR.NOT_FOUND);
    }

    // Check if role name already exists (if name is being updated)
    if (validatedData.name) {
      const nameExists = await executeQueryOne(
        'SELECT id FROM roles WHERE name = ? AND id != ?',
        [validatedData.name, id]
      );

      if (nameExists) {
        return ResponseHelper.conflict(res, MESSAGES.ROLE.ERROR.ALREADY_EXISTS);
      }
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (validatedData.name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(validatedData.name);
    }
    if (validatedData.displayName !== undefined) {
      updateFields.push('display_name = ?');
      updateValues.push(validatedData.displayName);
    }
    if (validatedData.description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(validatedData.description);
    }
    if (validatedData.level !== undefined) {
      updateFields.push('level = ?');
      updateValues.push(validatedData.level);
    }
    if (validatedData.isActive !== undefined) {
      updateFields.push('is_active = ?');
      updateValues.push(validatedData.isActive);
    }

    if (updateFields.length === 0) {
      return ResponseHelper.badRequest(res, MESSAGES.ROLE.ERROR.NO_UPDATES);
    }

    updateFields.push('updated_at = NOW()');
    updateValues.push(id);

    await executeUpdate(`
      UPDATE roles 
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `, updateValues);

    // Fetch the updated role
    const updatedRole = await executeQueryOne(`
      SELECT 
        id,
        name,
        display_name as displayName,
        description,
        level,
        is_active as isActive,
        created_at as createdAt,
        updated_at as updatedAt
      FROM roles 
      WHERE id = ?
    `, [id]);

    logger.info('Role updated successfully', { 
      userId: req.user.id, 
      roleId: id 
    });

    return ResponseHelper.success(res, updatedRole, MESSAGES.ROLE.SUCCESS.UPDATED);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return ResponseHelper.validationError(res, MESSAGES.ROLE.VALIDATION.VALIDATION_ERROR);
    }
    logger.error('Error updating role:', { error, userId: req.user?.id, roleId: req.params.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/roles/{id}:
 *   delete:
 *     summary: Delete role
 *     tags: [Role Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Role ID
 *     responses:
 *       200:
 *         description: Role deleted successfully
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
 *         description: Cannot delete role with users
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Role not found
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
export const deleteRole = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user has permission to delete roles (Super Admin only)
    if (!req.user || req.user.role?.name !== 'super_admin') {
      return ResponseHelper.forbidden(res, MESSAGES.ROLE.ERROR.INSUFFICIENT_PERMISSIONS);
    }

    const { id } = req.params;
    
    logger.info('Deleting role', { 
      userId: req.user.id, 
      roleId: id 
    });

    // Check if role exists
    const existingRole = await executeQueryOne(
      'SELECT id FROM roles WHERE id = ?',
      [id]
    );

    if (!existingRole) {
      return ResponseHelper.notFound(res, MESSAGES.ROLE.ERROR.NOT_FOUND);
    }

    // Check if role has users assigned
    const userCount = await executeQueryOne(
      'SELECT COUNT(*) as count FROM users WHERE role_id = ? AND is_active = true',
      [id]
    );

    if (userCount && userCount.count > 0) {
      return ResponseHelper.badRequest(res, MESSAGES.ROLE.ERROR.CANNOT_DELETE_WITH_USERS);
    }

    await executeDelete('DELETE FROM roles WHERE id = ?', [id]);

    logger.info('Role deleted successfully', { 
      userId: req.user.id, 
      roleId: id 
    });

    return ResponseHelper.success(res, MESSAGES.ROLE.SUCCESS.DELETED);
  } catch (error) {
    logger.error('Error deleting role:', { error, userId: req.user?.id, roleId: req.params.id });
    next(error);
  }
};
