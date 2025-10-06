/**
 * User Management Controller - Refactored with Enterprise Architecture
 * Handles user CRUD operations and user management
 */

import { Response, NextFunction } from 'express';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { UserService } from '@/services/user.service';
import { RoleService } from '@/services/role.service';
import { getUserService } from '@/container/service-container';
import { container } from '@/container/service-container';
import { 
  RegisterUserDto,
  UpdateUserDto,
  UserFiltersDto,
  UserResponseDto,
  PaginatedUsersResponseDto
} from '@/dto/auth.dto';
import { validateBody, validateQuery } from '@/middleware/validation';
import { AuthenticatedRequest } from '@/types';

/**
 * User Management Controller with proper enterprise architecture
 */
export class UserManagementController {
  private userService: UserService;

  constructor(userService?: UserService) {
    this.userService = userService || getUserService();
  }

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
   *               $ref: '#/components/schemas/PaginatedUsers'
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
  public getAllUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { 
        page = 1, 
        limit = 10, 
        roleId, 
        isActive, 
        agency,
        search 
      } = req.query as any;

      const filters = {
        roleId: roleId ? Number(roleId) : undefined,
        isActive: isActive !== undefined ? isActive === 'true' : undefined,
        agency: agency ? Number(agency) : undefined,
        search
      };

      const pagination = {
        page: Number(page),
        limit: Number(limit)
      };

      const result = await this.userService.getAllUsers(filters, pagination);
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('USER', 'LIST_RETRIEVED'));
    } catch (error) {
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
  public getUserById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      
      const user = await this.userService.getUserById(Number(id));
      
      return ResponseHelper.success(res, user, MessageHelper.getSuccess('USER', 'RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/users/unique/{uniqueId}:
   *   get:
   *     summary: Get user by unique ID
   *     description: Retrieve a specific user by their unique ID
   *     tags: [User Management]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: uniqueId
   *         required: true
   *         schema:
   *           type: string
   *         description: User unique ID
   *         example: "USER001"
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
   *                   example: true
   *                 data:
   *                   $ref: '#/components/schemas/User'
   *                 message:
   *                   type: string
   *                   example: "User retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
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
  public getUserByUniqueId = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { uniqueId } = req.params;
      
      const user = await this.userService.getUserByUniqueId(uniqueId);
      
      return ResponseHelper.success(res, user, MessageHelper.getSuccess('USER', 'RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/users:
   *   post:
   *     summary: Create new user
   *     description: Create a new user. Super Admin, Portal Admin, and Admin can create any role. PPM and DQM can only create SS role users.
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
  public createUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user has permission to create users (Super Admin, Portal Admin, PPM, or DQM)
      const adminRoles = ['super_admin', 'portal_admin', 'admin'];
      const limitedRoles = ['ppm', 'dqm'];
      const allAllowedRoles = [...adminRoles, ...limitedRoles];
      
      const currentUserRole = req.user?.role?.name || '';
      
      if (!req.user || !allAllowedRoles.includes(currentUserRole)) {
        return ResponseHelper.forbidden(res, `Insufficient permissions. Current role: ${currentUserRole || 'none'}`);
      }

      // If user is PPM or DQM, they can only create SS role users
      // Super Admin, Portal Admin, and Admin can create any role users
      if (limitedRoles.includes(currentUserRole)) {
        // First, we need to check what role they're trying to create
        const { roleId } = req.body;
        
        // Get the role details to check if it's SS role
        const roleService = container.get<RoleService>('RoleService');
        const targetRole = await roleService.getRoleById(roleId);
        
        if (!targetRole) {
          return ResponseHelper.badRequest(res, `Target role with ID ${roleId} not found`);
        }
        
        if (targetRole.name !== 'ss') {
          return ResponseHelper.forbidden(
            res, 
            `PPM and DQM users can only create SS (Survey Specialist) role users. Attempted to create: ${targetRole.name} (${targetRole.displayName})`
          );
        }
      }
      
      // Admin roles (super_admin, portal_admin, admin) can create any role users
      // Log for debugging
      console.log(`User ${currentUserRole} creating user with roleId: ${req.body.roleId}`);

      const newUser = await this.userService.createUser(
        req.body as RegisterUserDto, 
        req.user.id
      );
      
      return ResponseHelper.created(res, newUser, MessageHelper.getSuccess('USER', 'CREATE_SUCCESS'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/users/{id}:
   *   put:
   *     summary: Update user
   *     description: Update user information. Super Admin, Portal Admin, and Admin can update any user. PPM and DQM can only update SS role users.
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
  public updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user has permission to update users (Super Admin, Portal Admin, PPM, or DQM)
      const adminRoles = ['super_admin', 'portal_admin', 'admin'];
      const limitedRoles = ['ppm', 'dqm'];
      const allAllowedRoles = [...adminRoles, ...limitedRoles];
      
      if (!req.user || !allAllowedRoles.includes(req.user.role?.name || '')) {
        return ResponseHelper.forbidden(res, MessageHelper.getError('USER', 'INSUFFICIENT_PERMISSIONS'));
      }

      // If user is PPM or DQM, they can only update SS role users
      // Super Admin, Portal Admin, and Admin can update any role users
      if (limitedRoles.includes(req.user.role?.name || '')) {
        const { id } = req.params;
        
        // Get the target user to check their role
        const targetUser = await this.userService.getUserById(Number(id));
        if (!targetUser) {
          return ResponseHelper.notFound(res, MessageHelper.getError('USER', 'NOT_FOUND'));
        }
        
        if (targetUser.role?.name !== 'ss') {
          return ResponseHelper.forbidden(res, 'PPM and DQM users can only update SS (Survey Specialist) role users');
        }
        
        // Also check if they're trying to change the role to something other than SS
        const { roleId } = req.body;
        if (roleId) {
          const roleService = container.get<RoleService>('RoleService');
          const targetRole = await roleService.getRoleById(roleId);
          
          if (!targetRole || targetRole.name !== 'ss') {
            return ResponseHelper.forbidden(res, 'PPM and DQM users can only assign SS (Survey Specialist) role');
          }
        }
      }

      const { id } = req.params;
      
      const updatedUser = await this.userService.updateUser(Number(id), req.body as UpdateUserDto);
      
      return ResponseHelper.success(res, updatedUser, MessageHelper.getSuccess('USER', 'UPDATED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/users/{id}:
   *   delete:
   *     summary: Delete user
   *     description: Delete a user. Super Admin can delete any user, PPM and DQM can only delete SS role users.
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
  public deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user has permission to delete users (Super Admin, Portal Admin, PPM, or DQM)
      const adminRoles = ['super_admin', 'portal_admin', 'admin'];
      const limitedRoles = ['ppm', 'dqm'];
      const allAllowedRoles = [...adminRoles, ...limitedRoles];
      
      if (!req.user || !allAllowedRoles.includes(req.user.role?.name || '')) {
        return ResponseHelper.forbidden(res, MessageHelper.getError('USER', 'INSUFFICIENT_PERMISSIONS'));
      }

      const { id } = req.params;
      
      // Prevent self-deletion
      if (req.user.id === Number(id)) {
        return ResponseHelper.badRequest(res, MessageHelper.getError('USER', 'CANNOT_DELETE_SELF'));
      }

      // If user is PPM or DQM, they can only delete SS role users
      // Super Admin, Portal Admin, and Admin can delete any role users
      if (limitedRoles.includes(req.user.role?.name || '')) {
        // Get the target user to check their role
        const targetUser = await this.userService.getUserById(Number(id));
        if (!targetUser) {
          return ResponseHelper.notFound(res, MessageHelper.getError('USER', 'NOT_FOUND'));
        }
        
        if (targetUser.role?.name !== 'ss') {
          return ResponseHelper.forbidden(res, 'PPM and DQM users can only delete SS (Survey Specialist) role users');
        }
      }

      await this.userService.deleteUser(Number(id));
      
      return ResponseHelper.success(res, null, MessageHelper.getSuccess('USER', 'DELETED'));
    } catch (error) {
      next(error);
    }
  };
}

// Export singleton instance
export const userManagementController = new UserManagementController();

// Export individual methods for backward compatibility
export const getAllUsers = userManagementController.getAllUsers;
export const getUserById = userManagementController.getUserById;
export const getUserByUniqueId = userManagementController.getUserByUniqueId;
export const createUser = userManagementController.createUser;
export const updateUser = userManagementController.updateUser;
export const deleteUser = userManagementController.deleteUser;
