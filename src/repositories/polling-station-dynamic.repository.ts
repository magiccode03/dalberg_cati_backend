/**
 * Master Polling Station Dynamic Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for polling station dynamic functionality
 */

import {
  IMasterPollingStationDynamicRepository,
  IMasterPollingStationDynamic,
  IMasterPollingStationDynamicSearchFilters,
  ICreateMasterPollingStationDynamic,
  IUpdateMasterPollingStationDynamic,
  ICalculateValidInterview,
  IDownloadPSList,
  IMasterPollingStationDynamicDBResult
} from '@/interfaces/polling-station-dynamic.interfaces';
import { executeQuery, executeQueryOne } from '@/database/mysql';
import { BaseRepository } from './base.repository';

export class MasterPollingStationDynamicRepository extends BaseRepository implements IMasterPollingStationDynamicRepository {
  
  private readonly tableName = 'master_polling_station_dynamic';

  async findAll(filters: IMasterPollingStationDynamicSearchFilters): Promise<{
    data: IMasterPollingStationDynamic[];
    total: number;
  }> {
    try {
      const { page = 1, limit = 20, sortBy = 'id', sortOrder = 'asc', ...searchFilters } = filters;
      const offset = (page - 1) * limit;

      // Build WHERE conditions
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Add search filters
      if (searchFilters.ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(searchFilters.ac_code);
      }

      if (searchFilters.lot_no) {
        whereConditions.push('lot_no = ?');
        queryParams.push(searchFilters.lot_no);
      }

      if (searchFilters.ac_lot) {
        whereConditions.push('ac_lot LIKE ?');
        queryParams.push(`%${searchFilters.ac_lot}%`);
      }

      if (searchFilters.polling_station_no) {
        whereConditions.push('polling_station_no LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_no}%`);
      }

      if (searchFilters.polling_station_name) {
        whereConditions.push('polling_station_name LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_name}%`);
      }

      if (searchFilters.polling_station_name_l2) {
        whereConditions.push('polling_station_name_l2 LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_name_l2}%`);
      }

      if (searchFilters.polling_station_location) {
        whereConditions.push('polling_station_location LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_location}%`);
      }

      if (searchFilters.booth_no) {
        whereConditions.push('booth_no = ?');
        queryParams.push(searchFilters.booth_no);
      }

      if (searchFilters.ps_no_location) {
        whereConditions.push('ps_no_location LIKE ?');
        queryParams.push(`%${searchFilters.ps_no_location}%`);
      }

      if (searchFilters.valid_interview !== undefined) {
        whereConditions.push('valid_interview = ?');
        queryParams.push(searchFilters.valid_interview);
      }

      if (searchFilters.valid_interview_limit !== undefined) {
        whereConditions.push('valid_interview_limit = ?');
        queryParams.push(searchFilters.valid_interview_limit);
      }

      if (searchFilters.gps) {
        whereConditions.push('gps LIKE ?');
        queryParams.push(`%${searchFilters.gps}%`);
      }

      if (searchFilters.week_no) {
        whereConditions.push('week_no = ?');
        queryParams.push(searchFilters.week_no);
      }

      if (searchFilters.pc_code) {
        whereConditions.push('pc_code = ?');
        queryParams.push(searchFilters.pc_code);
      }

      if (searchFilters.gps_qc_required !== undefined) {
        whereConditions.push('gps_qc_required = ?');
        queryParams.push(searchFilters.gps_qc_required);
      }

      if (searchFilters.booster !== undefined) {
        whereConditions.push('booster = ?');
        queryParams.push(searchFilters.booster);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total count
      const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
      const countResult = await executeQueryOne<{ total: number }>(countQuery, queryParams);
      const total = countResult?.total || 0;

      // Get data with pagination
      const dataQuery = `
        SELECT * FROM ${this.tableName}
        ${whereClause}
        ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
        LIMIT ? OFFSET ?
      `;
      const dataParams = [...queryParams, limit, offset];
      const data = await executeQuery<IMasterPollingStationDynamicDBResult>(dataQuery, dataParams);

      return {
        data: data.map(this.mapDBResultToInterface),
        total
      };
    } catch (error) {
      this.logError('findAll', error);
      throw error;
    }
  }

  async findById(id: number): Promise<IMasterPollingStationDynamic | null> {
    try {
      const query = `SELECT * FROM ${this.tableName} WHERE id = ?`;
      const result = await executeQueryOne<IMasterPollingStationDynamicDBResult>(query, [id]);
      
      return result ? this.mapDBResultToInterface(result) : null;
    } catch (error) {
      this.logError('findById', error);
      throw error;
    }
  }

  async create(data: ICreateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamic> {
    try {
      const fields = Object.keys(data).filter(key => data[key as keyof ICreateMasterPollingStationDynamic] !== undefined);
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.map(field => data[field as keyof ICreateMasterPollingStationDynamic]);

      const query = `
        INSERT INTO ${this.tableName} (${fields.join(', ')}, created_at, updated_at)
        VALUES (${placeholders}, NOW(), NOW())
      `;

      const result = await executeQueryOne<{ insertId: number }>(query, values);
      const newId = result?.insertId;

      if (!newId) {
        throw new Error('Failed to create polling station dynamic record');
      }

      const created = await this.findById(newId);
      if (!created) {
        throw new Error('Failed to retrieve created polling station dynamic record');
      }

      return created;
    } catch (error) {
      this.logError('create', error);
      throw error;
    }
  }

  async update(id: number, data: IUpdateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamic> {
    try {
      const fields = Object.keys(data).filter(key => data[key as keyof IUpdateMasterPollingStationDynamic] !== undefined);
      
      if (fields.length === 0) {
        throw new Error('No fields to update');
      }

      const setClause = fields.map(field => `${field} = ?`).join(', ');
      const values = fields.map(field => data[field as keyof IUpdateMasterPollingStationDynamic]);

      const query = `
        UPDATE ${this.tableName}
        SET ${setClause}, updated_at = NOW()
        WHERE id = ?
      `;

      const result = await executeQueryOne<{ affectedRows: number }>(query, [...values, id]);
      
      if (!result?.affectedRows) {
        throw new Error('Polling station dynamic record not found or no changes made');
      }

      const updated = await this.findById(id);
      if (!updated) {
        throw new Error('Failed to retrieve updated polling station dynamic record');
      }

      return updated;
    } catch (error) {
      this.logError('update', error);
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      const query = `DELETE FROM ${this.tableName} WHERE id = ?`;
      const result = await executeQueryOne<{ affectedRows: number }>(query, [id]);
      
      return (result?.affectedRows || 0) > 0;
    } catch (error) {
      this.logError('delete', error);
      throw error;
    }
  }

  async bulkUpdate(ids: number[], data: IUpdateMasterPollingStationDynamic): Promise<number> {
    try {
      if (ids.length === 0) {
        return 0;
      }

      const fields = Object.keys(data).filter(key => data[key as keyof IUpdateMasterPollingStationDynamic] !== undefined);
      
      if (fields.length === 0) {
        throw new Error('No fields to update');
      }

      const setClause = fields.map(field => `${field} = ?`).join(', ');
      const placeholders = ids.map(() => '?').join(', ');
      const values = fields.map(field => data[field as keyof IUpdateMasterPollingStationDynamic]);

      const query = `
        UPDATE ${this.tableName}
        SET ${setClause}, updated_at = NOW()
        WHERE id IN (${placeholders})
      `;

      const result = await executeQueryOne<{ affectedRows: number }>(query, [...values, ...ids]);
      
      return result?.affectedRows || 0;
    } catch (error) {
      this.logError('bulkUpdate', error);
      throw error;
    }
  }

  async bulkDelete(ids: number[]): Promise<number> {
    try {
      if (ids.length === 0) {
        return 0;
      }

      const placeholders = ids.map(() => '?').join(', ');
      const query = `DELETE FROM ${this.tableName} WHERE id IN (${placeholders})`;
      
      const result = await executeQueryOne<{ affectedRows: number }>(query, ids);
      
      return result?.affectedRows || 0;
    } catch (error) {
      this.logError('bulkDelete', error);
      throw error;
    }
  }

  async calculateValidInterview(filters: ICalculateValidInterview): Promise<number> {
    try {
      let whereConditions: string[] = [];
      let queryParams: any[] = [];

      if (filters.ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(filters.ac_code);
      }

      if (filters.lot_no) {
        whereConditions.push('lot_no = ?');
        queryParams.push(filters.lot_no);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // This is a placeholder implementation - the actual calculation logic would depend on business requirements
      // For now, we'll just update valid_interview to match valid_interview_limit where it's not already set
      const query = `
        UPDATE ${this.tableName}
        SET valid_interview = valid_interview_limit,
            updated_at = NOW()
        ${whereClause}
        AND (valid_interview IS NULL OR valid_interview = 0)
        AND valid_interview_limit IS NOT NULL
        AND valid_interview_limit > 0
      `;

      const result = await executeQueryOne<{ affectedRows: number }>(query, queryParams);
      
      return result?.affectedRows || 0;
    } catch (error) {
      this.logError('calculateValidInterview', error);
      throw error;
    }
  }

  async getPollingStationsForDownload(filters: IDownloadPSList): Promise<IMasterPollingStationDynamic[]> {
    try {
      let whereConditions: string[] = [];
      let queryParams: any[] = [];

      if (filters.ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(filters.ac_code);
      }

      if (filters.lot_no) {
        whereConditions.push('lot_no = ?');
        queryParams.push(filters.lot_no);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const query = `
        SELECT * FROM ${this.tableName}
        ${whereClause}
        ORDER BY ac_code, lot_no, polling_station_no
      `;

      const results = await executeQuery<IMasterPollingStationDynamicDBResult>(query, queryParams);
      
      return results.map(this.mapDBResultToInterface);
    } catch (error) {
      this.logError('getPollingStationsForDownload', error);
      throw error;
    }
  }

  async bulkInsert(data: ICreateMasterPollingStationDynamic[]): Promise<{ inserted: number; skipped: number }> {
    try {
      if (data.length === 0) {
        return { inserted: 0, skipped: 0 };
      }

      let inserted = 0;
      let skipped = 0;

      for (const record of data) {
        try {
          await this.create(record);
          inserted++;
        } catch (error) {
          this.logError('bulkInsert - individual record', error);
          skipped++;
        }
      }

      return { inserted, skipped };
    } catch (error) {
      this.logError('bulkInsert', error);
      throw error;
    }
  }

  async exists(id: number): Promise<boolean> {
    try {
      const query = `SELECT 1 FROM ${this.tableName} WHERE id = ? LIMIT 1`;
      const result = await executeQueryOne<{ '1': number }>(query, [id]);
      
      return !!result;
    } catch (error) {
      this.logError('exists', error);
      throw error;
    }
  }

  async count(filters: IMasterPollingStationDynamicSearchFilters): Promise<number> {
    try {
      const { ...searchFilters } = filters;
      
      // Build WHERE conditions (same logic as findAll)
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Add search filters (same as findAll method)
      if (searchFilters.ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(searchFilters.ac_code);
      }

      if (searchFilters.lot_no) {
        whereConditions.push('lot_no = ?');
        queryParams.push(searchFilters.lot_no);
      }

      if (searchFilters.ac_lot) {
        whereConditions.push('ac_lot LIKE ?');
        queryParams.push(`%${searchFilters.ac_lot}%`);
      }

      if (searchFilters.polling_station_no) {
        whereConditions.push('polling_station_no LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_no}%`);
      }

      if (searchFilters.polling_station_name) {
        whereConditions.push('polling_station_name LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_name}%`);
      }

      if (searchFilters.polling_station_name_l2) {
        whereConditions.push('polling_station_name_l2 LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_name_l2}%`);
      }

      if (searchFilters.polling_station_location) {
        whereConditions.push('polling_station_location LIKE ?');
        queryParams.push(`%${searchFilters.polling_station_location}%`);
      }

      if (searchFilters.booth_no) {
        whereConditions.push('booth_no = ?');
        queryParams.push(searchFilters.booth_no);
      }

      if (searchFilters.ps_no_location) {
        whereConditions.push('ps_no_location LIKE ?');
        queryParams.push(`%${searchFilters.ps_no_location}%`);
      }

      if (searchFilters.valid_interview !== undefined) {
        whereConditions.push('valid_interview = ?');
        queryParams.push(searchFilters.valid_interview);
      }

      if (searchFilters.valid_interview_limit !== undefined) {
        whereConditions.push('valid_interview_limit = ?');
        queryParams.push(searchFilters.valid_interview_limit);
      }

      if (searchFilters.gps) {
        whereConditions.push('gps LIKE ?');
        queryParams.push(`%${searchFilters.gps}%`);
      }

      if (searchFilters.week_no) {
        whereConditions.push('week_no = ?');
        queryParams.push(searchFilters.week_no);
      }

      if (searchFilters.pc_code) {
        whereConditions.push('pc_code = ?');
        queryParams.push(searchFilters.pc_code);
      }

      if (searchFilters.gps_qc_required !== undefined) {
        whereConditions.push('gps_qc_required = ?');
        queryParams.push(searchFilters.gps_qc_required);
      }

      if (searchFilters.booster !== undefined) {
        whereConditions.push('booster = ?');
        queryParams.push(searchFilters.booster);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const query = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
      const result = await executeQueryOne<{ total: number }>(query, queryParams);
      
      return result?.total || 0;
    } catch (error) {
      this.logError('count', error);
      throw error;
    }
  }

  /**
   * Map database result to interface
   */
  private mapDBResultToInterface(dbResult: IMasterPollingStationDynamicDBResult): IMasterPollingStationDynamic {
    return {
      id: dbResult.id,
      pc_code: dbResult.pc_code,
      ac_lot: dbResult.ac_lot,
      week_no: dbResult.week_no,
      lot_no: dbResult.lot_no,
      ac_code: dbResult.ac_code,
      polling_station_no: dbResult.polling_station_no,
      polling_station_name: dbResult.polling_station_name,
      gps_lng: dbResult.gps_lng,
      gps_lat: dbResult.gps_lat,
      gps: dbResult.gps,
      polling_station_name_l2: dbResult.polling_station_name_l2,
      polling_station_name_l3: dbResult.polling_station_name_l3,
      polling_station_location: dbResult.polling_station_location,
      booth_no: dbResult.booth_no,
      ps_no_location: dbResult.ps_no_location,
      valid_interview: dbResult.valid_interview,
      valid_interview_limit: dbResult.valid_interview_limit,
      gps_qc_required: dbResult.gps_qc_required,
      booster: dbResult.booster,
      created_at: dbResult.created_at,
      updated_at: dbResult.updated_at
    };
  }
}
