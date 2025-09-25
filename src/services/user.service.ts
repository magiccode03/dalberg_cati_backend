/**
 * User Service
 * Business logic layer for user management operations
 */

import { BaseService } from './base.service';
import { UserRepository } from '@/repositories/user.repository';
import { RoleRepository } from '@/repositories/role.repository';
import { 
  IUserService, 
  IUserWithRole, 
  IRegisterUserData, 
  IUpdateUserData, 
  IUserFilters, 
  IPagination, 
  IPaginatedUsers 
} from '@/interfaces/auth.interfaces';
import { AppError } from '@/utils/errors';

export class UserService extends BaseService implements IUserService {
  private userRepository: UserRepository;
  private roleRepository: RoleRepository;

  constructor(userRepository?: UserRepository, roleRepository?: RoleRepository) {
    super();
    this.userRepository = userRepository || new UserRepository();
    this.roleRepository = roleRepository || new RoleRepository();
  }

  /**
   * Get all users with filters and pagination
   */
  async getAllUsers(filters: IUserFilters, pagination: IPagination): Promise<IPaginatedUsers> {
    try {
      this.logInfo('Getting all users', { filters, pagination });

      const result = await this.userRepository.findAll(filters, pagination);

      this.logInfo('Users retrieved successfully', { 
        count: result.users.length,
        total: result.pagination.total,
        page: result.pagination.page
      });

      return result;
    } catch (error) {
      this.handleServiceError(error, 'Get all users failed', { filters, pagination });
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(id: number): Promise<IUserWithRole> {
    try {
      this.logInfo('Getting user by ID', { id });

      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      this.logInfo('User retrieved successfully', { 
        userId: user.id,
        uniqueId: user.uniqueId
      });

      return user;
    } catch (error) {
      this.handleServiceError(error, 'Get user by ID failed', { id });
    }
  }

  /**
   * Create new user
   */
  async createUser(userData: IRegisterUserData, createdBy: number): Promise<IUserWithRole> {
    try {
      this.logInfo('Creating new user', { 
        email: userData.email,
        uniqueId: userData.uniqueId,
        createdBy
      });

      // Validate role exists
      const role = await this.roleRepository.findById(userData.roleId);
      if (!role || !role.isActive) {
        throw new AppError('Invalid role', 400);
      }

      // Check if unique ID already exists
      const existingUserByUniqueId = await this.userRepository.findByUniqueId(userData.uniqueId);
      if (existingUserByUniqueId) {
        throw new AppError('User with this unique ID already exists', 409);
      }

      // Check if email already exists
      const existingUserByEmail = await this.userRepository.findByEmail(userData.email);
      if (existingUserByEmail) {
        throw new AppError('User with this email already exists', 409);
      }

      const newUser = await this.userRepository.create(userData, createdBy);

      this.logInfo('User created successfully', { 
        newUserId: newUser.id,
        email: newUser.email,
        uniqueId: newUser.uniqueId,
        createdBy
      });

      return newUser;
    } catch (error) {
      this.handleServiceError(error, 'Create user failed', { 
        email: userData.email,
        uniqueId: userData.uniqueId,
        createdBy
      });
    }
  }

  /**
   * Update user
   */
  async updateUser(id: number, userData: IUpdateUserData): Promise<IUserWithRole> {
    try {
      this.logInfo('Updating user', { id, updates: Object.keys(userData) });

      // Check if user exists
      const existingUser = await this.userRepository.findById(id);
      if (!existingUser) {
        throw new AppError('User not found', 404);
      }

      // Validate role if being updated
      if (userData.roleId) {
        const role = await this.roleRepository.findById(userData.roleId);
        if (!role || !role.isActive) {
          throw new AppError('Invalid role', 400);
        }
      }

      // Check if email already exists (if email is being updated)
      if (userData.email) {
        const existingUserByEmail = await this.userRepository.findByEmail(userData.email);
        if (existingUserByEmail && existingUserByEmail.id !== id) {
          throw new AppError('User with this email already exists', 409);
        }
      }

      const updatedUser = await this.userRepository.update(id, userData);

      this.logInfo('User updated successfully', { 
        userId: id,
        updates: Object.keys(userData)
      });

      return updatedUser;
    } catch (error) {
      this.handleServiceError(error, 'Update user failed', { id, userData });
    }
  }

  /**
   * Delete user
   */
  async deleteUser(id: number): Promise<void> {
    try {
      this.logInfo('Deleting user', { id });

      // Check if user exists
      const existingUser = await this.userRepository.findById(id);
      if (!existingUser) {
        throw new AppError('User not found', 404);
      }

      await this.userRepository.delete(id);

      this.logInfo('User deleted successfully', { userId: id });
    } catch (error) {
      this.handleServiceError(error, 'Delete user failed', { id });
    }
  }
}
