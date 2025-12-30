import { BaseRepository } from './base.repository';
import { executeCatiQuery, executeCatiQueryOne, executeCatiInsert } from '@/database/cati';
import { logger } from '@/utils/logger';
import {
  ITeleformUser,
  ICreateTeleformUserData,
  IUpdateTeleformUserData,
  ITeleformUserFilters,
  ITeleformUserVerification,
  ITeleformUserRepository
} from '@/interfaces/teleform-user.interfaces';

export class TeleformUserRepository extends BaseRepository implements ITeleformUserRepository {
  private readonly TABLE_NAME = 'teleform_user';

  /**
   * Create a new teleform user
   */
  async create(data: ICreateTeleformUserData): Promise<ITeleformUser> {
    try {
      const currentTimestamp = Math.floor(Date.now() / 1000);
      
      const query = `
        INSERT INTO ${this.TABLE_NAME} (
          teleform_user_id, name, mobile_number, form_id, fill_form, form_data,
          qc, qc_recheck, data_entry, state_id, supervisor_id, agency_id, telecalling_group_id,
          under_training, created_at, created_by, updated_at, updated_by, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        data.teleform_user_id,
        data.name,
        data.mobile_number,
        data.form_id,
        data.fill_form || 0,
        data.form_data || 0,
        data.qc || 0,
        data.qc_recheck || 0,
        data.data_entry || 0,
        data.state_id || null,
        data.supervisor_id || 1,
        data.agency_id || 1,
        data.telecalling_group_id || 1,
        data.under_training || 0,
        currentTimestamp,
        data.created_by || null,
        currentTimestamp,
        data.created_by || null,
        data.status || 1
      ];

      const result = await executeCatiInsert(query, params);
      
      this.logInfo('create', 'Teleform user created successfully', { 
        id: result.insertId, 
        teleformUserId: data.teleform_user_id 
      });

      return await this.findById(result.insertId) as ITeleformUser;
    } catch (error) {
      this.logError('Error creating teleform user', { error, data });
      throw error;
    }
  }

  /**
   * Find teleform user by ID
   */
  async findById(id: number): Promise<ITeleformUser | null> {
    try {
      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE id = ?`;
      const result = await executeCatiQueryOne(query, [id]);
      
      this.logInfo('findById', 'Teleform user found by ID', { id, found: !!result });
      return result as ITeleformUser | null;
    } catch (error) {
      this.logError('Error finding teleform user by ID', { error, id });
      throw error;
    }
  }

  /**
   * Find teleform user by teleform_user_id
   */
  async findByTeleformId(teleformUserId: number): Promise<ITeleformUser | null> {
    try {
      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE teleform_user_id = ?`;
      const result = await executeCatiQueryOne(query, [teleformUserId]);
      
      this.logInfo('findByTeleformId', 'Teleform user found by teleform_user_id', { teleformUserId, found: !!result });
      return result as ITeleformUser | null;
    } catch (error) {
      this.logError('Error finding teleform user by teleform_user_id', { error, teleformUserId });
      throw error;
    }
  }

  /**
   * Find teleform user by mobile number
   */
  async findByMobileNumber(mobileNumber: string): Promise<ITeleformUser | null> {
    try {
      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE mobile_number = ?`;
      const result = await executeCatiQueryOne(query, [mobileNumber]);
      
      this.logInfo('findByMobileNumber', 'Teleform user found by mobile number', { mobileNumber, found: !!result });
      return result as ITeleformUser | null;
    } catch (error) {
      this.logError('Error finding teleform user by mobile number', { error, mobileNumber });
      throw error;
    }
  }

  /**
   * Find all teleform users with filters
   */
  async findAll(filters?: ITeleformUserFilters, groupId?: number | null): Promise<ITeleformUser[]> {
    try {
      let query = `SELECT * FROM ${this.TABLE_NAME}`;
      const params: any[] = [];
      const conditions: string[] = [];

      // Build group filter: if groupId is provided, filter by it
      if (groupId !== undefined && groupId !== null) {
        conditions.push('telecalling_group_id = ?');
        params.push(groupId);
      }

      // Apply filters
      if (filters) {
        if (filters.teleform_user_id) {
          conditions.push('teleform_user_id = ?');
          params.push(filters.teleform_user_id);
        }

        if (filters.mobile_number) {
          conditions.push('mobile_number = ?');
          params.push(filters.mobile_number);
        }

        if (filters.name) {
          conditions.push('name LIKE ?');
          params.push(`%${filters.name}%`);
        }

        if (filters.form_id) {
          conditions.push('form_id = ?');
          params.push(filters.form_id);
        }

        if (filters.fill_form !== undefined) {
          conditions.push('fill_form = ?');
          params.push(filters.fill_form);
        }

        if (filters.qc !== undefined) {
          conditions.push('qc = ?');
          params.push(filters.qc);
        }
         if (filters.data_entry !== undefined) {
          conditions.push('data_entry = ?');
          params.push(filters.data_entry);
        }

        if (filters.state_id) {
          conditions.push('state_id = ?');
          params.push(filters.state_id);
        }

        if (filters.supervisor_id) {
          conditions.push('supervisor_id = ?');
          params.push(filters.supervisor_id);
        }

        if (filters.agency_id) {
          conditions.push('agency_id = ?');
          params.push(filters.agency_id);
        }

        if (filters.telecalling_group_id) {
          conditions.push('telecalling_group_id = ?');
          params.push(filters.telecalling_group_id);
        }

        if (filters.under_training !== undefined) {
          conditions.push('under_training = ?');
          params.push(filters.under_training);
        }

        if (filters.status !== undefined) {
          conditions.push('status = ?');
          params.push(filters.status);
        }

        if (filters.search) {
          conditions.push('(name LIKE ? OR mobile_number LIKE ?)');
          params.push(`%${filters.search}%`, `%${filters.search}%`);
        }
      }

      // Add WHERE clause if conditions exist
      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }

      // Add ORDER BY
      query += ` ORDER BY created_at DESC`;

      // Add pagination
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query += ` LIMIT ? OFFSET ?`;
        params.push(filters.limit, offset);
      }

      const results = await executeCatiQuery(query, params);
      
      this.logInfo('findAll', 'Teleform users found', { 
        count: results.length, 
        filters: filters,
        groupId
      });
      
      return results as ITeleformUser[];
    } catch (error) {
      this.logError('Error finding teleform users', { error, filters, groupId });
      throw error;
    }
  }

  /**
   * Update teleform user
   */
  async update(id: number, data: IUpdateTeleformUserData): Promise<ITeleformUser> {
    try {
      const currentTimestamp = Math.floor(Date.now() / 1000);
      const updateFields: string[] = [];
      const params: any[] = [];

      // Build dynamic update query
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          updateFields.push(`${key} = ?`);
          params.push(value);
        }
      });

      if (updateFields.length === 0) {
        throw new Error('No fields to update');
      }

      // Add updated_at
      updateFields.push('updated_at = ?');
      params.push(currentTimestamp);

      const query = `UPDATE ${this.TABLE_NAME} SET ${updateFields.join(', ')} WHERE id = ?`;
      params.push(id);

      await executeCatiQuery(query, params);
      
      this.logInfo('update', 'Teleform user updated successfully', { id, updatedFields: Object.keys(data) });

      return await this.findById(id) as ITeleformUser;
    } catch (error) {
      this.logError('Error updating teleform user', { error, id, data });
      throw error;
    }
  }

  /**
   * Delete teleform user
   */
  async delete(id: number): Promise<void> {
    try {
      const query = `DELETE FROM ${this.TABLE_NAME} WHERE id = ?`;
      await executeCatiQuery(query, [id]);
      
      this.logInfo('delete', 'Teleform user deleted successfully', { id });
    } catch (error) {
      this.logError('Error deleting teleform user', { error, id });
      throw error;
    }
  }

  /**
   * Count teleform users with filters
   */
  async count(filters?: ITeleformUserFilters, groupId?: number | null): Promise<number> {
    try {
      let query = `SELECT COUNT(*) as count FROM ${this.TABLE_NAME}`;
      const params: any[] = [];
      const conditions: string[] = [];

      // Build group filter: if groupId is provided, filter by it
      if (groupId !== undefined && groupId !== null) {
        conditions.push('telecalling_group_id = ?');
        params.push(groupId);
      }

      // Apply same filters as findAll
      if (filters) {
        if (filters.teleform_user_id) {
          conditions.push('teleform_user_id = ?');
          params.push(filters.teleform_user_id);
        }

        if (filters.mobile_number) {
          conditions.push('mobile_number = ?');
          params.push(filters.mobile_number);
        }

        if (filters.name) {
          conditions.push('name LIKE ?');
          params.push(`%${filters.name}%`);
        }

        if (filters.form_id) {
          conditions.push('form_id = ?');
          params.push(filters.form_id);
        }

        if (filters.fill_form !== undefined) {
          conditions.push('fill_form = ?');
          params.push(filters.fill_form);
        }

        if (filters.qc !== undefined) {
          conditions.push('qc = ?');
          params.push(filters.qc);
        }
        if (filters.data_entry !== undefined) {
          conditions.push('data_entry = ?');
          params.push(filters.data_entry);
        }

        if (filters.state_id) {
          conditions.push('state_id = ?');
          params.push(filters.state_id);
        }

        if (filters.supervisor_id) {
          conditions.push('supervisor_id = ?');
          params.push(filters.supervisor_id);
        }

        if (filters.agency_id) {
          conditions.push('agency_id = ?');
          params.push(filters.agency_id);
        }

        if (filters.telecalling_group_id) {
          conditions.push('telecalling_group_id = ?');
          params.push(filters.telecalling_group_id);
        }

        if (filters.under_training !== undefined) {
          conditions.push('under_training = ?');
          params.push(filters.under_training);
        }

        if (filters.status !== undefined) {
          conditions.push('status = ?');
          params.push(filters.status);
        }

        if (filters.search) {
          conditions.push('(name LIKE ? OR mobile_number LIKE ?)');
          params.push(`%${filters.search}%`, `%${filters.search}%`);
        }
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }

      const result = await executeCatiQueryOne(query, params) as any;
      const count = result?.count || 0;
      
      this.logInfo('count', 'Teleform users counted', { count, filters, groupId });
      return count;
    } catch (error) {
      this.logError('Error counting teleform users', { error, filters, groupId });
      throw error;
    }
  }

  /**
   * Verify teleform user by teleform_user_id or mobile_number
   */
  async verify(verification: ITeleformUserVerification): Promise<ITeleformUser | null> {
    try {
      if (!verification.teleform_user_id && !verification.mobile_number) {
        throw new Error('Either teleform_user_id or mobile_number must be provided for verification');
      }

      let query = `SELECT * FROM ${this.TABLE_NAME} WHERE`;
      const params: any[] = [];
      const conditions: string[] = [];

      if (verification.teleform_user_id) {
        conditions.push('teleform_user_id = ?');
        params.push(verification.teleform_user_id);
      }

      if (verification.mobile_number) {
        conditions.push('mobile_number = ?');
        params.push(verification.mobile_number);
      }

      query += ` ${conditions.join(' AND ')} AND status = 1`;

      const result = await executeCatiQueryOne(query, params);
      
      this.logInfo('verify', 'Teleform user verification', { 
        verification, 
        found: !!result 
      });
      
      return result as ITeleformUser | null;
    } catch (error) {
      this.logError('Error verifying teleform user', { error, verification });
      throw error;
    }
  }

  /**
   * Get all distinct telecalling groups
   * Returns all groups from telecalling_group table with user counts
   */
  async getAllTelecallingGroups(): Promise<Array<{ id: number; telecalling_group_id: number; telecalling_group_name: string; user_count: number }>> {
    try {
      const query = `
        SELECT 
          tg.id,
          tg.id as telecalling_group_id,
          tg.telecalling_group_name,
          COUNT(tu.id) as user_count
        FROM telecalling_group tg
        LEFT JOIN ${this.TABLE_NAME} tu ON tg.id = tu.telecalling_group_id AND tu.status = 1
        WHERE tg.status = 1
        GROUP BY tg.id, tg.telecalling_group_name
        ORDER BY tg.id ASC
      `;

      const results = await executeCatiQuery<any>(query, []);
      
      this.logInfo('getAllTelecallingGroups', 'Telecalling groups retrieved', { count: results.length });
      return results.map((row: any) => ({
        id: row.id,
        telecalling_group_id: row.telecalling_group_id,
        telecalling_group_name: row.telecalling_group_name || '',
        user_count: row.user_count || 0
      }));
    } catch (error) {
      this.logError('getAllTelecallingGroups', 'Error retrieving telecalling groups', { error });
      throw error;
    }
  }

  /**
   * Get all states from master_state table
   * Returns all active states ordered by id
   */
  async getAllStates(): Promise<Array<{ id: number; state_name: string; status: number }>> {
    try {
      const query = `
        SELECT 
          id,
          state_name,
          status
        FROM master_state
        WHERE status = 1
        ORDER BY id ASC
      `;

      const results = await executeCatiQuery<any>(query, []);
      
      this.logInfo('getAllStates', 'States retrieved', { count: results.length });
      return results.map((row: any) => ({
        id: row.id,
        state_name: row.state_name || '',
        status: row.status || 1
      }));
    } catch (error) {
      this.logError('getAllStates', 'Error retrieving states', { error });
      throw error;
    }
  }
}
