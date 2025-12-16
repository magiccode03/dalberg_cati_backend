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
import { executeQuery, executeQueryOne, executeInsert } from '@/database/mysql';
import { executeAnalyticsTransaction } from '@/database/analytics';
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

  // --- Upload file helpers ---
  async insertUploadFile(fileName: string, fileType: string = 'csv', uploadedBy: number | null = null, fileSize: number | null = null, rowCount: number | null = null): Promise<number> {
    try {
      const query = `
        INSERT INTO upload_file (file_name, file_type, uploaded_by, upload_date, status, file_size, row_count)
        VALUES (?, ?, ?, NOW(), 1, ?, ?)
      `;
      const result = await executeInsert(query, [fileName, fileType, uploadedBy, fileSize, rowCount]);
      return result.insertId;
    } catch (error) {
      this.logError('insertUploadFile', error);
      throw error;
    }
  }

  async updateUploadFileStatus(fileId: number, status: number, rowCount?: number | null, fileSize?: number | null): Promise<void> {
    try {
      const setParts: string[] = [];
      const params: any[] = [];
      setParts.push('status = ?'); params.push(status);
      if (rowCount !== undefined) { setParts.push('row_count = ?'); params.push(rowCount); }
      if (fileSize !== undefined) { setParts.push('file_size = ?'); params.push(fileSize); }
      const query = `UPDATE upload_file SET ${setParts.join(', ')}, upload_date = NOW() WHERE id = ?`;
      params.push(fileId);
      await executeQueryOne(query, params);
    } catch (error) {
      this.logError('updateUploadFileStatus', error);
      throw error;
    }
  }

  async insertUploadFileLog(fileId: number, loggerObj: any, logStatus: number = 2): Promise<number> {
    try {
      const query = `
        INSERT INTO upload_file_logs (file_id, execute_start_at, execute_end_at, log_status, logger)
        VALUES (?, NOW(), NOW(), ?, ?)
      `;
      const loggerJson = JSON.stringify(loggerObj || {});
      const result = await executeInsert(query, [fileId, logStatus, loggerJson]);
      return result.insertId;
    } catch (error) {
      this.logError('insertUploadFileLog', error);
      throw error;
    }
  }

  async processUploadRows(fileId: number, rows: any[]): Promise<{ inserted: number; updated: number; skipped: number; errors: string[] }> {
    const results = { inserted: 0, updated: 0, skipped: 0, errors: [] as string[] };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 1;
      const id = row.id !== undefined ? parseInt(row.id) : (row.ID !== undefined ? parseInt(row.ID) : NaN);
      if (isNaN(id)) { results.errors.push(`Row ${rowNumber}: missing or invalid id`); continue; }

      try {
        await executeAnalyticsTransaction(async (analyticsConn) => {
          const selectQuery = `SELECT * FROM ${this.tableName} WHERE id = ? FOR UPDATE`;
          const [existingRows] = await analyticsConn.query(selectQuery, [id]) as any;
          const existing = existingRows.length > 0 ? existingRows[0] : null;

          if (existing) {
            const changedPrev: any = {}; const changedCurr: any = {};
            for (const keyRaw of Object.keys(row)) {
              const key = keyRaw.toLowerCase(); if (key === 'id') continue;
              const csvVal = row[keyRaw];
              const existingVal = existing[key] !== undefined ? existing[key] : null;
              const csvValNormalized = csvVal === '' ? null : csvVal;
              if ((existingVal === null || existingVal === undefined ? null : String(existingVal)) !== (csvValNormalized === null || csvValNormalized === undefined ? null : String(csvValNormalized))) {
                changedPrev[key] = existingVal;
                const num = Number(csvValNormalized);
                changedCurr[key] = !isNaN(num) && csvValNormalized !== null && csvValNormalized !== '' ? num : csvValNormalized;
              }
            }

            if (Object.keys(changedCurr).length === 0) { results.skipped++; return; }

            const fields = Object.keys(changedCurr);
            const setClause = fields.map(f => `${f} = ?`).join(', ');
            const values = fields.map(f => changedCurr[f]); values.push(id);
            const updateSql = `UPDATE ${this.tableName} SET ${setClause}, updated_at = NOW() WHERE id = ?`;
            const [updateResult] = await analyticsConn.query(updateSql, values) as any;
            if (!updateResult || updateResult.affectedRows === 0) { throw new Error(`Failed to update analytics row id ${id}`); }

            const logObj = { row_id: id, action: 'update', previous: changedPrev, current: changedCurr, row_number: rowNumber };
            try { await this.insertUploadFileLog(fileId, logObj, 2); } catch (logErr) { throw logErr; }
            results.updated++; return;
          } else {
            const fields: string[] = []; const placeholders: string[] = []; const values: any[] = [];
            fields.push('id'); placeholders.push('?'); values.push(id);
            for (const keyRaw of Object.keys(row)) { const key = keyRaw.toLowerCase(); if (key === 'id') continue; fields.push(key); placeholders.push('?'); const val = row[keyRaw] === '' ? null : row[keyRaw]; const num = Number(val); values.push(!isNaN(num) && val !== '' ? num : val); }
            const insertSql = `INSERT INTO ${this.tableName} (${fields.join(', ')}, created_at, updated_at) VALUES (${placeholders.join(', ')}, NOW(), NOW())`;
            const [insertResult] = await analyticsConn.query(insertSql, values) as any;
            if (!insertResult || insertResult.affectedRows === 0) { throw new Error(`Failed to insert analytics row id ${id}`); }

            const logObj = { row_id: id, action: 'insert', previous: null, current: row, row_number: rowNumber };
            try { await this.insertUploadFileLog(fileId, logObj, 2); } catch (logErr) { throw logErr; }

            results.inserted++; return;
          }
        });
      } catch (err: any) {
        this.logError('processUploadRows - row error', err);
        results.errors.push(`Row ${rowNumber} (id ${id}): ${err.message || String(err)}`);
        continue;
      }
    }

    return results;
  }
}
