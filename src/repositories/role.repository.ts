/**
 * Role Repository
 * Data access layer for role management operations
 */

import { BaseRepository } from './base.repository';
import { 
  IRoleRepository, 
  IRole, 
  ICreateRoleData, 
  IUpdateRoleData, 
  IRoleFilters 
} from '@/interfaces/auth.interfaces';

export class RoleRepository extends BaseRepository implements IRoleRepository {
  /**
   * Find all roles with optional filters
   */
  async findAll(filters?: IRoleFilters): Promise<IRole[]> {
    try {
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
      
      if (filters?.isActive !== undefined) {
        query += ' WHERE r.is_active = ?';
        params.push(filters.isActive);
      }

      query += ' GROUP BY r.id ORDER BY r.level ASC, r.name ASC';

      const roles = await this.executeQuery(query, params);

      return roles as IRole[];
    } catch (error) {
      this.logError('Error finding all roles', { error, filters });
      throw error;
    }
  }

  /**
   * Find role by ID
   */
  async findById(id: number): Promise<IRole | null> {
    try {
      const role = await this.executeQueryOne(`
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

      return role as IRole | null;
    } catch (error) {
      this.logError('Error finding role by ID', { error, id });
      throw error;
    }
  }

  /**
   * Find role by name
   */
  async findByName(name: string): Promise<IRole | null> {
    try {
      const role = await this.executeQueryOne(`
        SELECT 
          r.id,
          r.name,
          r.display_name as displayName,
          r.description,
          r.level,
          r.is_active as isActive,
          r.created_at as createdAt,
          r.updated_at as updatedAt
        FROM roles r
        WHERE r.name = ?
      `, [name]);

      return role as IRole | null;
    } catch (error) {
      this.logError('Error finding role by name', { error, name });
      throw error;
    }
  }

  /**
   * Create new role
   */
  async create(roleData: ICreateRoleData): Promise<IRole> {
    try {
      const result = await this.executeInsert(`
        INSERT INTO roles (name, display_name, description, level, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        roleData.name,
        roleData.displayName,
        roleData.description || null,
        roleData.level,
        roleData.isActive !== undefined ? roleData.isActive : true
      ]);

      // Fetch the created role
      const newRole = await this.findById(result.insertId);
      if (!newRole) {
        throw new Error('Failed to retrieve created role');
      }

      return newRole;
    } catch (error) {
      this.logError('Error creating role', { error, roleData });
      throw error;
    }
  }

  /**
   * Update role
   */
  async update(id: number, roleData: IUpdateRoleData): Promise<IRole> {
    try {
      // Build update query dynamically
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (roleData.name !== undefined) {
        updateFields.push('name = ?');
        updateValues.push(roleData.name);
      }
      if (roleData.displayName !== undefined) {
        updateFields.push('display_name = ?');
        updateValues.push(roleData.displayName);
      }
      if (roleData.description !== undefined) {
        updateFields.push('description = ?');
        updateValues.push(roleData.description);
      }
      if (roleData.level !== undefined) {
        updateFields.push('level = ?');
        updateValues.push(roleData.level);
      }
      if (roleData.isActive !== undefined) {
        updateFields.push('is_active = ?');
        updateValues.push(roleData.isActive);
      }

      if (updateFields.length === 0) {
        throw new Error('No fields to update');
      }

      updateFields.push('updated_at = NOW()');
      updateValues.push(id);

      await this.executeUpdate(`
        UPDATE roles 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `, updateValues);

      // Fetch the updated role
      const updatedRole = await this.findById(id);
      if (!updatedRole) {
        throw new Error('Failed to retrieve updated role');
      }

      return updatedRole;
    } catch (error) {
      this.logError('Error updating role', { error, id, roleData });
      throw error;
    }
  }

  /**
   * Delete role
   */
  async delete(id: number): Promise<void> {
    try {
      await this.executeDelete('DELETE FROM roles WHERE id = ?', [id]);
    } catch (error) {
      this.logError('Error deleting role', { error, id });
      throw error;
    }
  }

  /**
   * Get user count for a role
   */
  async getUserCount(roleId: number): Promise<number> {
    try {
      const result = await this.executeQueryOne<{ count: number }>(
        'SELECT COUNT(*) as count FROM users WHERE role_id = ? AND is_active = true',
        [roleId]
      );

      return result?.count || 0;
    } catch (error) {
      this.logError('Error getting user count for role', { error, roleId });
      throw error;
    }
  }
}
