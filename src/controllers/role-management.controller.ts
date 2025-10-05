/**
 * Role Management Controller - Refactored with Enterprise Architecture
 * Handles role CRUD operations and role-based access control
 */

import { Response, NextFunction } from 'express';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { RoleService } from '@/services/role.service';
import { getRoleService } from '@/container/service-container';
import { 
  CreateRoleDto,
  UpdateRoleDto,
  RoleFiltersDto,
  RoleResponseDto
} from '@/dto/auth.dto';
import { validateBody, validateQuery } from '@/middleware/validation';
import { AuthenticatedRequest } from '@/types';

/**
 * Role Management Controller with proper enterprise architecture
 */
export class RoleManagementController {
  private roleService: RoleService;

  constructor(roleService?: RoleService) {
    this.roleService = roleService || getRoleService();
  }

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
  public getAllRoles = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { isActive } = req.query as any;

      const filters = {
        isActive: isActive !== undefined ? isActive === 'true' : undefined
      };

      const roles = await this.roleService.getAllRoles(filters);
      
      return ResponseHelper.success(res, roles, MessageHelper.getSuccess('ROLE', 'LIST_RETRIEVED'));
    } catch (error) {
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
  public getRoleById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      
      const role = await this.roleService.getRoleById(Number(id));
      
      return ResponseHelper.success(res, role, MessageHelper.getSuccess('ROLE', 'RETRIEVED'));
    } catch (error) {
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
  public createRole = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user has permission to create roles (Super Admin, Portal Admin, or Admin)
      const allowedRoles = ['super_admin', 'portal_admin', 'admin'];
      if (!req.user || !allowedRoles.includes(req.user.role?.name || '')) {
        return ResponseHelper.forbidden(res, MessageHelper.getError('ROLE', 'INSUFFICIENT_PERMISSIONS'));
      }

      const newRole = await this.roleService.createRole(req.body as CreateRoleDto);
      
      return ResponseHelper.created(res, newRole, MessageHelper.getSuccess('ROLE', 'CREATED'));
    } catch (error) {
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
  public updateRole = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user has permission to update roles (Super Admin, Portal Admin, or Admin)
      const allowedRoles = ['super_admin', 'portal_admin', 'admin'];
      if (!req.user || !allowedRoles.includes(req.user.role?.name || '')) {
        return ResponseHelper.forbidden(res, MessageHelper.getError('ROLE', 'INSUFFICIENT_PERMISSIONS'));
      }

      const { id } = req.params;
      
      const updatedRole = await this.roleService.updateRole(Number(id), req.body as UpdateRoleDto);
      
      return ResponseHelper.success(res, updatedRole, MessageHelper.getSuccess('ROLE', 'UPDATED'));
    } catch (error) {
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
  public deleteRole = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user has permission to delete roles (Super Admin, Portal Admin, or Admin)
      const allowedRoles = ['super_admin', 'portal_admin', 'admin'];
      if (!req.user || !allowedRoles.includes(req.user.role?.name || '')) {
        return ResponseHelper.forbidden(res, MessageHelper.getError('ROLE', 'INSUFFICIENT_PERMISSIONS'));
      }

      const { id } = req.params;
      
      await this.roleService.deleteRole(Number(id));
      
      return ResponseHelper.success(res, null, MessageHelper.getSuccess('ROLE', 'DELETED'));
    } catch (error) {
      next(error);
    }
  };
}

// Export singleton instance
export const roleManagementController = new RoleManagementController();

// Export individual methods for backward compatibility
export const getAllRoles = roleManagementController.getAllRoles;
export const getRoleById = roleManagementController.getRoleById;
export const createRole = roleManagementController.createRole;
export const updateRole = roleManagementController.updateRole;
export const deleteRole = roleManagementController.deleteRole;
