import { BaseRepository } from './base.repository';
import { executeCatiQuery, executeCatiQueryOne, executeCatiInsert } from '@/database/cati';
import { logger } from '@/utils/logger';
import {
  IDataEntryUser,
  ICreateDataEntryUserData,
  IUpdateDataEntryUserData,
  IDataEntryUserFilters,
  IDataEntryUserVerification,
  IDataEntryUserRepository
} from '@/interfaces/data-entry-user.interfaces';

export class DataEntryUserRepository extends BaseRepository implements IDataEntryUserRepository {
  private readonly TABLE_NAME = 'teleform_user';

  /**
   * Map database result to IDataEntryUser interface
   */
  private mapToDataEntryUser(dbResult: any): IDataEntryUser {
    return {
      id: dbResult.id,
      data_entry_user_id: dbResult.teleform_user_id, // Map teleform_user_id to data_entry_user_id
      name: dbResult.name,
      mobile_number: dbResult.mobile_number,
      form_id: dbResult.form_id,
      fill_form: dbResult.fill_form,
      form_data: dbResult.form_data,
      qc: dbResult.qc,
      qc_recheck: dbResult.qc_recheck,
      supervisor_id: dbResult.supervisor_id,
      agency_id: dbResult.agency_id,
      data_entry_group_id: dbResult.telecalling_group_id, // Map telecalling_group_id to data_entry_group_id
      under_training: dbResult.under_training,
      data_entry: dbResult.data_entry,
      created_at: dbResult.created_at,
      created_by: dbResult.created_by,
      updated_at: dbResult.updated_at,
      updated_by: dbResult.updated_by,
      status: dbResult.status
    };
  }

  /**
   * Create a new data entry user
   */
  async create(data: ICreateDataEntryUserData): Promise<IDataEntryUser> {
    try {
      const currentTimestamp = Math.floor(Date.now() / 1000);
      
      const query = `
        INSERT INTO ${this.TABLE_NAME} (
          teleform_user_id, name, mobile_number, form_id, fill_form, form_data,
          qc, qc_recheck, supervisor_id, agency_id, telecalling_group_id,
          under_training, created_at, created_by, updated_at, updated_by, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        data.data_entry_user_id, // Map data_entry_user_id to teleform_user_id
        data.name,
        data.mobile_number,
        data.form_id,
        data.fill_form || 0,
        data.form_data || 0,
        data.qc || 0,
        data.qc_recheck || 0,
        data.supervisor_id || 1,
        data.agency_id || 1,
        data.data_entry_group_id || 1, // Map data_entry_group_id to telecalling_group_id
        data.under_training || 0,
        currentTimestamp,
        data.created_by || null,
        currentTimestamp,
        data.created_by || null,
        data.status || 1
      ];

      const result = await executeCatiInsert(query, params);
      
      this.logInfo('create', 'Data entry user created successfully', { 
        id: result.insertId, 
        dataEntryUserId: data.data_entry_user_id 
      });

      return await this.findById(result.insertId) as IDataEntryUser;
    } catch (error) {
      this.logError('Error creating data entry user', { error, data });
      throw error;
    }
  }

  /**
   * Find data entry user by ID
   */
  async findById(id: number): Promise<IDataEntryUser | null> {
    try {
      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE id = ?`;
      const result = await executeCatiQueryOne(query, [id]);
      
      this.logInfo('findById', 'Data entry user found by ID', { id, found: !!result });
      return result ? this.mapToDataEntryUser(result) : null;
    } catch (error) {
      this.logError('Error finding data entry user by ID', { error, id });
      throw error;
    }
  }

  /**
   * Find data entry user by data_entry_user_id
   */
  async findByDataEntryId(dataEntryUserId: number): Promise<IDataEntryUser | null> {
    try {
      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE teleform_user_id = ?`;
      const result = await executeCatiQueryOne(query, [dataEntryUserId]);
      
      this.logInfo('findByDataEntryId', 'Data entry user found by data_entry_user_id', { dataEntryUserId, found: !!result });
      return result ? this.mapToDataEntryUser(result) : null;
    } catch (error) {
      this.logError('Error finding data entry user by data_entry_user_id', { error, dataEntryUserId });
      throw error;
    }
  }

  /**
   * Find data entry user by mobile number
   */
  async findByMobileNumber(mobileNumber: string): Promise<IDataEntryUser | null> {
    try {
      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE mobile_number = ?`;
      const result = await executeCatiQueryOne(query, [mobileNumber]);
      
      this.logInfo('findByMobileNumber', 'Data entry user found by mobile number', { mobileNumber, found: !!result });
      return result ? this.mapToDataEntryUser(result) : null;
    } catch (error) {
      this.logError('Error finding data entry user by mobile number', { error, mobileNumber });
      throw error;
    }
  }

  /**
   * Find all data entry users with filters
   */
  async findAll(filters?: IDataEntryUserFilters): Promise<IDataEntryUser[]> {
    try {
      let query = `SELECT * FROM ${this.TABLE_NAME}`;
      const params: any[] = [];
      const conditions: string[] = [];

      // Apply filters
      if (filters) {
        if (filters.data_entry_user_id) {
          conditions.push('teleform_user_id = ?');
          params.push(filters.data_entry_user_id);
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

        if (filters.supervisor_id) {
          conditions.push('supervisor_id = ?');
          params.push(filters.supervisor_id);
        }

        if (filters.agency_id) {
          conditions.push('agency_id = ?');
          params.push(filters.agency_id);
        }

        if (filters.data_entry_group_id) {
          conditions.push('telecalling_group_id = ?');
          params.push(filters.data_entry_group_id);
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
      
      this.logInfo('findAll', 'Data entry users found', { 
        count: results.length, 
        filters: filters 
      });
      
      return results.map(result => this.mapToDataEntryUser(result));
    } catch (error) {
      this.logError('Error finding data entry users', { error, filters });
      throw error;
    }
  }

  /**
   * Update data entry user
   */
  async update(id: number, data: IUpdateDataEntryUserData): Promise<IDataEntryUser> {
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
      
      this.logInfo('update', 'Data entry user updated successfully', { id, updatedFields: Object.keys(data) });

      return await this.findById(id) as IDataEntryUser;
    } catch (error) {
      this.logError('Error updating data entry user', { error, id, data });
      throw error;
    }
  }

  /**
   * Delete data entry user
   */
  async delete(id: number): Promise<void> {
    try {
      const query = `DELETE FROM ${this.TABLE_NAME} WHERE id = ?`;
      await executeCatiQuery(query, [id]);
      
      this.logInfo('delete', 'Data entry user deleted successfully', { id });
    } catch (error) {
      this.logError('Error deleting data entry user', { error, id });
      throw error;
    }
  }

  /**
   * Count data entry users with filters
   */
  async count(filters?: IDataEntryUserFilters): Promise<number> {
    try {
      let query = `SELECT COUNT(*) as count FROM ${this.TABLE_NAME}`;
      const params: any[] = [];
      const conditions: string[] = [];

      // Apply same filters as findAll
      if (filters) {
        if (filters.data_entry_user_id) {
          conditions.push('data_entry_user_id = ?');
          params.push(filters.data_entry_user_id);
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

        if (filters.supervisor_id) {
          conditions.push('supervisor_id = ?');
          params.push(filters.supervisor_id);
        }

        if (filters.agency_id) {
          conditions.push('agency_id = ?');
          params.push(filters.agency_id);
        }

        if (filters.data_entry_group_id) {
          conditions.push('telecalling_group_id = ?');
          params.push(filters.data_entry_group_id);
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
      
      this.logInfo('count', 'Data entry users counted', { count, filters });
      return count;
    } catch (error) {
      this.logError('Error counting data entry users', { error, filters });
      throw error;
    }
  }

  /**
   * Verify data entry user by data_entry_user_id or mobile_number
   */
  async verify(verification: IDataEntryUserVerification): Promise<IDataEntryUser | null> {
    try {
      if (!verification.data_entry_user_id && !verification.mobile_number) {
        throw new Error('Either data_entry_user_id or mobile_number must be provided for verification');
      }

      let query = `SELECT * FROM ${this.TABLE_NAME} WHERE`;
      const params: any[] = [];
      const conditions: string[] = [];

      if (verification.data_entry_user_id) {
        conditions.push('teleform_user_id = ?');
        params.push(verification.data_entry_user_id);
      }

      if (verification.mobile_number) {
        conditions.push('mobile_number = ?');
        params.push(verification.mobile_number);
      }

      query += ` ${conditions.join(' AND ')} AND status = 1`;

      const result = await executeCatiQueryOne(query, params);
      
      this.logInfo('verify', 'Data entry user verification', { 
        verification, 
        found: !!result 
      });
      
      return result ? this.mapToDataEntryUser(result) : null;
    } catch (error) {
      this.logError('Error verifying data entry user', { error, verification });
      throw error;
    }
  }
}
