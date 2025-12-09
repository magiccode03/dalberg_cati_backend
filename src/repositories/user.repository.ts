/**
 * User Repository
 * Data access layer for user management operations
 */

import { BaseRepository } from './base.repository';
import { logger } from '@/utils/logger';
import { 
  IUserRepository, 
  IUserWithRole, 
  IRegisterUserData, 
  IUpdateUserData, 
  IUserFilters, 
  IPagination, 
  IPaginatedUsers 
} from '@/interfaces/auth.interfaces';

export class UserRepository extends BaseRepository implements IUserRepository {
  /**
   * Find all users with filters and pagination
   */
  async findAll(filters: IUserFilters, pagination: IPagination): Promise<IPaginatedUsers> {
    try {
      const { page, limit } = pagination;
      const offset = (page - 1) * limit;

      // Build WHERE clause
      const whereConditions: string[] = [];
      const params: any[] = [];
      
      if (filters.roleId) {
        whereConditions.push('u.role_id = ?');
        params.push(filters.roleId);
      }
      
      if (filters.isActive !== undefined) {
        whereConditions.push('u.is_active = ?');
        params.push(filters.isActive);
      }
      
      if (filters.agency) {
        whereConditions.push('u.agency = ?');
        params.push(filters.agency);
      }

      if (filters.group) {
        whereConditions.push('u.group = ?');
        params.push(filters.group);
      }
      
      if (filters.search) {
        whereConditions.push('(u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)');
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total count
      let countQuery = `SELECT COUNT(*) as total FROM user u LEFT JOIN roles r ON u.role_id = r.id`;
      
      if (whereClause) {
        countQuery += ` ${whereClause}`;
      }
      
      const countResult = await this.executeQueryOne<{ total: number }>(countQuery, params);
      const total = countResult?.total || 0;

      // Get users with pagination
      let usersQuery = `SELECT u.id, u.unique_id as uniqueId, u.email, u.first_name as firstName, u.last_name as lastName, u.portal_slug as portalSlug, u.role_id as roleId, u.mobile, u.agency, u.group, u.is_active as isActive, u.last_login_at as lastLoginAt, u.created_at as createdAt, u.updated_at as updatedAt, r.name as roleName, r.display_name as roleDisplayName, r.level as roleLevel , FROM user u LEFT JOIN roles r ON u.role_id = r.id`;
      
      if (whereClause) {
        usersQuery += ` ${whereClause}`;
      }
      
      usersQuery += ` ORDER BY u.created_at DESC LIMIT ? OFFSET ?`;

      const users = await this.executeQuery(usersQuery, [...params, limit, offset]);

      const totalPages = Math.ceil(total / limit);

      return {
        users: users as IUserWithRole[],
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    } catch (error) {
      this.logError('Error finding all users', { error, filters, pagination });
      throw error;
    }
  }

  /**
   * Find user by ID
   */
  async findById(id: number): Promise<IUserWithRole | null> {
    try {
      const user = await this.executeQueryOne(`
        SELECT 
          u.id,
          u.unique_id as uniqueId,
          u.email,
          u.password,
          u.first_name as firstName,
          u.last_name as lastName,
          u.portal_slug as portalSlug,
          u.role_id as roleId,
          u.mobile,
          u.agency,
          u.group,
          u.is_active as isActive,
          u.last_login_at as lastLoginAt,
          u.created_at as createdAt,
          u.updated_at as updatedAt,
          r.name as roleName,
          r.display_name as roleDisplayName,
          r.level as roleLevel
        FROM user u
        LEFT JOIN roles r ON u.role_id = r.id
        WHERE u.id = ?
      `, [id]);

      return user as IUserWithRole | null;
    } catch (error) {
      this.logError('Error finding user by ID', { error, id });
      throw error;
    }
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<IUserWithRole | null> {
    try {
      const user = await this.executeQueryOne(`
        SELECT 
          u.id,
          u.unique_id as uniqueId,
          u.email,
          u.password,
          u.first_name as firstName,
          u.last_name as lastName,
          u.portal_slug as portalSlug,
          u.role_id as roleId,
          u.mobile,
          u.agency,
          u.group,
          u.is_active as isActive,
          u.last_login_at as lastLoginAt,
          u.created_at as createdAt,
          u.updated_at as updatedAt,
          r.name as roleName,
          r.display_name as roleDisplayName,
          r.level as roleLevel
        FROM user u
        LEFT JOIN roles r ON u.role_id = r.id
        WHERE u.email = ?
      `, [email]);

      return user as IUserWithRole | null;
    } catch (error) {
      this.logError('Error finding user by email', { error, email });
      throw error;
    }
  }

  /**
   * Find user by unique ID
   */
  async findByUniqueId(uniqueId: string): Promise<IUserWithRole | null> {
    try {
      const user = await this.executeQueryOne(`
        SELECT 
          u.id,
          u.unique_id as uniqueId,
          u.email,
          u.password,
          u.first_name as firstName,
          u.last_name as lastName,
          u.portal_slug as portalSlug,
          u.role_id as roleId,
          u.mobile,
          u.agency,
          u.group,
          u.is_active as isActive,
          u.last_login_at as lastLoginAt,
          u.password_changed_at as passwordChangedAt,
          u.created_at as createdAt,
          u.updated_at as updatedAt,
          r.name as roleName,
          r.display_name as roleDisplayName,
          r.level as roleLevel
        FROM user u
        LEFT JOIN roles r ON u.role_id = r.id
        WHERE u.unique_id = ? AND u.is_active = true
        LIMIT 1
      `, [uniqueId]);

      return user as IUserWithRole | null;
    } catch (error) {
      this.logError('Error finding user by unique ID', { error, uniqueId });
      throw error;
    }
  }

  /**
   * Create new user
   */
  async create(userData: IRegisterUserData, createdBy: number): Promise<IUserWithRole> {
    try {
      // Hash password
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      // Generate portal slug if not provided
      let portalSlug = userData.portalSlug;
      if (!portalSlug) {
        const baseSlug = `${userData.firstName.toLowerCase()}-${userData.lastName.toLowerCase()}`.replace(/[^a-z0-9-]/g, '');
        // Add timestamp to ensure uniqueness
        const timestamp = Date.now();
        portalSlug = `${baseSlug}-${timestamp}`;
      }

      const result = await this.executeInsert(`
        INSERT INTO user (
          unique_id, email, password, first_name, last_name, 
          portal_slug, role_id, mobile, agency, is_active, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, true, ?, NOW(), NOW())
      `, [
        userData.uniqueId,
        userData.email,
        hashedPassword,
        userData.firstName,
        userData.lastName,
        portalSlug,
        userData.roleId,
        userData.mobile || null,
        userData.agency || null,
        createdBy
      ]);

      // Fetch the created user
      const newUser = await this.findById(result.insertId);
      if (!newUser) {
        throw new Error('Failed to retrieve created user');
      }

      return newUser;
    } catch (error) {
      this.logError('Error creating user', { error, userData: { ...userData, password: '[HIDDEN]' } });
      throw error;
    }
  }

  /**
   * Update user
   */
  async update(id: number, userData: IUpdateUserData): Promise<IUserWithRole> {
    try {
      // Build update query dynamically
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (userData.email !== undefined) {
        updateFields.push('email = ?');
        updateValues.push(userData.email);
      }
      if (userData.firstName !== undefined) {
        updateFields.push('first_name = ?');
        updateValues.push(userData.firstName);
      }
      if (userData.lastName !== undefined) {
        updateFields.push('last_name = ?');
        updateValues.push(userData.lastName);
      }
      if (userData.portalSlug !== undefined) {
        updateFields.push('portal_slug = ?');
        updateValues.push(userData.portalSlug);
      }
      if (userData.roleId !== undefined) {
        updateFields.push('role_id = ?');
        updateValues.push(userData.roleId);
      }
      if (userData.isActive !== undefined) {
        updateFields.push('is_active = ?');
        updateValues.push(userData.isActive);
      }
      if (userData.mobile !== undefined) {
        updateFields.push('mobile = ?');
        updateValues.push(userData.mobile);
      }
      if (userData.agency !== undefined) {
        updateFields.push('agency = ?');
        updateValues.push(userData.agency);
      }

      if (updateFields.length === 0) {
        throw new Error('No fields to update');
      }

      updateFields.push('updated_at = NOW()');
      updateValues.push(id);

      await this.executeUpdate(`
        UPDATE user 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `, updateValues);

      // Fetch the updated user
      const updatedUser = await this.findById(id);
      if (!updatedUser) {
        throw new Error('Failed to retrieve updated user');
      }

      return updatedUser;
    } catch (error) {
      this.logError('Error updating user', { error, id, userData });
      throw error;
    }
  }

  /**
   * Delete user
   */
  async delete(id: number): Promise<void> {
    try {
      await this.executeDelete('DELETE FROM user WHERE id = ?', [id]);
    } catch (error) {
      this.logError('Error deleting user', { error, id });
      throw error;
    }
  }

  /**
   * Count users with filters
   */
  async count(filters: IUserFilters): Promise<number> {
    try {
      // Build WHERE clause
      const whereConditions: string[] = [];
      const params: any[] = [];
      
      if (filters.roleId) {
        whereConditions.push('role_id = ?');
        params.push(filters.roleId);
      }
      
      if (filters.isActive !== undefined) {
        whereConditions.push('is_active = ?');
        params.push(filters.isActive);
      }
      
      if (filters.agency) {
        whereConditions.push('agency = ?');
        params.push(filters.agency);
      }

      if (filters.group) {
        whereConditions.push('group = ?');
        params.push(filters.group);
      }
      
      
      if (filters.search) {
        whereConditions.push('(first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)');
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const result = await this.executeQueryOne<{ count: number }>(
        `SELECT COUNT(*) as count FROM user ${whereClause}`,
        params
      );

      return result?.count || 0;
    } catch (error) {
      this.logError('Error counting users', { error, filters });
      throw error;
    }
  }

  /**
   * Update last login timestamp
   */
  async updateLastLogin(userId: number): Promise<void> {
    try {
      await this.executeUpdate(
        'UPDATE user SET last_login_at = NOW() WHERE id = ?',
        [userId]
      );
    } catch (error: any) {
      // Log the actual database error for debugging
      this.logError('Error updating last login', { 
        error: {
          message: error?.message,
          code: error?.code,
          sqlState: error?.sqlState,
          sqlMessage: error?.sqlMessage,
          sql: error?.sql,
          originalError: error
        }, 
        userId 
      });
      // Don't throw error - last login update failure shouldn't block login
      // Just log it and continue
      logger.warn('Failed to update last_login_at, but login will continue', { userId, error: error?.message });
    }
  }
}
