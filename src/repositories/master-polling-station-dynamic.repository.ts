/**
 * Master Polling Station Dynamic Repository
 * 
 * Handles database operations for Master Polling Station Dynamic API
 * with search functionality for polling_station_name, polling_station_no, and ac_code
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate, executeAnalyticsInsert, executeAnalyticsTransaction } from '@/database/analytics';
import { executeQueryOne, executeInsert, executeQuery } from '@/database/mysql';
import { logger } from '@/utils/logger';
import {
  IMasterPollingStationDynamic,
  IMasterPollingStationDynamicSearch,
  IMasterPollingStationDynamicList,
  IMasterPollingStationDynamicFilters,
  IMasterPollingStationDynamicRepository,
  IMasterPollingStationDynamicLogsSearch,
  IMasterPollingStationDynamicListLogs,
  IMasterPollingStationDynamicLogs
} from '@/interfaces/master-polling-station-dynamic.interfaces';
import * as fs from 'fs';
import * as path from 'path';

export class MasterPollingStationDynamicRepository implements IMasterPollingStationDynamicRepository {


  private readonly UPLOAD_DIR = path.join(process.cwd(), 'downloads', 'uploads');

  /**
   * Get all column names from master_polling_station_dynamic table (dynamically)
   * This ensures future schema changes don't require code updates
   */
  async getDatabaseColumnNames(): Promise<string[]> {
    try {
      const query = `DESCRIBE master_polling_station_dynamic`;
      const result = await executeAnalyticsQuery<{ Field: string }>(query, []);
      if (!result || result.length === 0) {
        throw new Error('Failed to fetch table schema');
      }
      // Return ALL columns including 'id' - don't filter anything
      return result.map(row => row.Field);
    } catch (error) {
      logger.error('Error fetching database column names:', { error });
      throw error;
    }
  }

  /**
   * Validate CSV headers against database columns and create a mapping
   * Returns only valid columns present in both CSV headers and database
   * Handles case-insensitive matching
   */
  validateAndMapHeaders(csvHeaders: string[], dbColumns: string[]): { validColumns: string[], unmappedCsvColumns: string[], missingDbColumns: string[] } {
    const csvHeadersLower = csvHeaders.map(h => h.toLowerCase());
    const dbColumnsLower = dbColumns.map(h => h.toLowerCase());

    // Find valid columns (present in both CSV and DB)
    const validColumns: string[] = [];
    const unmappedCsvColumns: string[] = [];

    csvHeaders.forEach((csvHeader, index) => {
      const csvHeaderLower = csvHeadersLower[index];

      // Find matching DB column (case-insensitive)
      const dbColumnIndex = dbColumnsLower.indexOf(csvHeaderLower);

      if (dbColumnIndex >= 0) {
        // Use actual DB column name (preserves original casing from DB)
        validColumns.push(dbColumns[dbColumnIndex]);
      } else {
        unmappedCsvColumns.push(csvHeader); // CSV column not found in DB
      }
    });

    // Find DB columns that are not in CSV (these won't be updated)
    const missingDbColumns = dbColumns.filter(dbCol =>
      !csvHeadersLower.includes(dbCol.toLowerCase())
    );

    logger.info('Header mapping details', {
      csvHeaders,
      dbColumns,
      csvHeadersLower,
      dbColumnsLower,
      validColumns,
      unmappedCsvColumns,
      missingDbColumns
    });

    return { validColumns, unmappedCsvColumns, missingDbColumns };
  }

  async getMasterPollingStationDynamicList(searchParams: IMasterPollingStationDynamicSearch): Promise<IMasterPollingStationDynamicList> {
    try {
      const { polling_station_name, polling_station_no, ac_code, page, limit } = searchParams;
      const offset = (page - 1) * limit;

      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Build WHERE conditions for search and filtering
      if (polling_station_name) {
        whereConditions.push('polling_station_name LIKE ?');
        queryParams.push(`%${polling_station_name}%`);
      }

      if (polling_station_no) {
        whereConditions.push('polling_station_no LIKE ?');
        queryParams.push(`%${polling_station_no}%`);
      }

      if (ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(ac_code);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_polling_station_dynamic
        ${whereClause}
      `;

      // Main data query with 10 required fields (including id), ordered by ac_code ASC
      const dataQuery = `
        SELECT 
          id,
          ac_code,
          lot_no,
          ac_lot,
          polling_station_no,
          polling_station_name,
          polling_station_name_l2,
          valid_interview,
          valid_interview_limit
        FROM master_polling_station_dynamic
        ${whereClause}
        ORDER BY id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{ total: number }>(countQuery, queryParams),
        executeAnalyticsQuery<IMasterPollingStationDynamic>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        polling_stations: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master polling station dynamic list:', { error, searchParams });
      throw error;
    }
  }

  async getMasterPollingStationDynamicListUploadLogs(searchParams: IMasterPollingStationDynamicLogsSearch): Promise<IMasterPollingStationDynamicListLogs> {
    try {
      const { page, limit } = searchParams;
      const offset = (page - 1) * limit;

      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total
        FROM upload_file_logs
        ${whereClause}
      `;

      // Main data query with 10 required fields (including id), ordered by ac_code ASC
      const dataQuery = `
        SELECT 
            uf.id as id,
            ufl.id as log_id,
            ufl.file_id,
            ufl.log_status,
            uf.file_name,
            uf.status,
            uf.uploaded_by,
            u.unique_id AS uploader_name,
            ufl.execute_start_at,
            ufl.execute_end_at,
            ufl.logger
        FROM upload_file_logs AS ufl
        LEFT JOIN upload_file uf ON ufl.file_id = uf.id
        LEFT JOIN user u ON uf.uploaded_by = u.id
        ${whereClause}
        ORDER BY ufl.id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeQueryOne<{ total: number }>(countQuery, queryParams),
        executeQuery<IMasterPollingStationDynamicLogs>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        logs: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master polling station dynamic list:', { error, searchParams });
      throw error;
    }
  }

  async getMasterPollingStationDynamicFilters(): Promise<IMasterPollingStationDynamicFilters> {
    try {
      // Get distinct AC codes with count for dropdown
      const acCodesQuery = `
        SELECT 
          ac_code, 
          COUNT(*) as count
        FROM master_polling_station_dynamic 
        GROUP BY ac_code 
        ORDER BY id ASC
      `;

      const acCodesResult = await executeAnalyticsQuery<{ ac_code: number, count: number }>(acCodesQuery);

      return {
        ac_codes: acCodesResult || []
      };

    } catch (error) {
      logger.error('Error fetching master polling station dynamic filters:', { error });
      throw error;
    }
  }

  async getMasterPollingStationDynamicSearch(searchParams: { polling_station_no?: string, polling_station_name?: string, ac_code?: number, page: number, limit: number }): Promise<IMasterPollingStationDynamicList> {
    try {
      const { polling_station_no, polling_station_name, ac_code, page, limit } = searchParams;
      const offset = (page - 1) * limit;

      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Build WHERE conditions for the 3 specific search filters
      if (polling_station_no) {
        whereConditions.push('polling_station_no LIKE ?');
        queryParams.push(`%${polling_station_no}%`);
      }

      if (polling_station_name) {
        whereConditions.push('polling_station_name LIKE ?');
        queryParams.push(`%${polling_station_name}%`);
      }

      if (ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(ac_code);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_polling_station_dynamic
        ${whereClause}
      `;

      // Main data query with 10 required fields (including id), ordered by id DESC
      const dataQuery = `
        SELECT 
          id,
          ac_code,
          lot_no,
          ac_lot,
          polling_station_no,
          polling_station_name,
          polling_station_name_l2,
          valid_interview,
          valid_interview_limit
        FROM master_polling_station_dynamic
        ${whereClause}
        ORDER BY id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{ total: number }>(countQuery, queryParams),
        executeAnalyticsQuery<IMasterPollingStationDynamic>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        polling_stations: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master polling station dynamic search results:', { error, searchParams });
      throw error;
    }
  }

  /**
   * Get Master Polling Station Dynamic data for update form
   * Returns polling station data with all fields for update form
   */
  async getMasterPollingStationDynamicForUpdate(id: number): Promise<IMasterPollingStationDynamic & { id: number } | null> {
    try {
      const query = `
        SELECT 
          id,
          ac_code,
          lot_no,
          ac_lot,
          polling_station_no,
          polling_station_name,
          polling_station_name_l2,
          valid_interview,
          valid_interview_limit
        FROM master_polling_station_dynamic
        WHERE id = ?
      `;

      const result = await executeAnalyticsQueryOne<IMasterPollingStationDynamic & { id: number }>(query, [id]);
      return result || null;

    } catch (error) {
      logger.error('Error fetching master polling station dynamic for update:', { error, id });
      throw error;
    }
  }

  /**
   * Update Master Polling Station Dynamic data
   * Updates the specified fields for a specific polling station
   */
  async updateMasterPollingStationDynamic(id: number, updateData: {
    polling_station_name?: string;
    polling_station_name_l2?: string;
    valid_interview_limit?: number;
  }): Promise<boolean> {
    try {
      // First check if polling station exists
      const existingStation = await this.getMasterPollingStationDynamicForUpdate(id);
      if (!existingStation) {
        throw new Error('Master Polling Station Dynamic not found');
      }

      // Build dynamic update query
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (updateData.polling_station_name !== undefined) {
        updateFields.push('polling_station_name = ?');
        updateValues.push(updateData.polling_station_name);
      }

      if (updateData.polling_station_name_l2 !== undefined) {
        updateFields.push('polling_station_name_l2 = ?');
        updateValues.push(updateData.polling_station_name_l2);
      }

      if (updateData.valid_interview_limit !== undefined) {
        updateFields.push('valid_interview_limit = ?');
        updateValues.push(updateData.valid_interview_limit);
      }

      if (updateFields.length === 0) {
        throw new Error('No fields provided for update');
      }

      // Add ID to the end of values array
      updateValues.push(id);

      const updateQuery = `
        UPDATE master_polling_station_dynamic 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      const result = await executeAnalyticsUpdate(updateQuery, updateValues);

      if (result.affectedRows === 0) {
        throw new Error('Master Polling Station Dynamic not found');
      }

      logger.info('Master Polling Station Dynamic updated successfully', {
        id,
        updatedFields: updateFields.length,
        affectedRows: result.affectedRows
      });

      return result.affectedRows > 0;

    } catch (error) {
      logger.error('Error updating master polling station dynamic:', { error, id, updateData });
      throw error;
    }
  }

  async getAllMasterPollingStationDynamicRecords(): Promise<IMasterPollingStationDynamic[]> {
    try {
      const query = `
        SELECT
          id,
          ac_code,
          lot_no,
          ac_lot,
          polling_station_no,
          polling_station_name,
          polling_station_name_l2,
          gps,
          gps_lat,
          gps_lng,
          booster,
          valid_interview_limit,
          round_code,
          round_name
        FROM master_polling_station_dynamic
        ORDER BY id ASC
      `;

      const results = await executeAnalyticsQuery<any>(query);

      return results.map(row => ({
        id: row.id,
        ac_code: row.ac_code,
        round_code: row.round_code,
        round_name: row.round_name,
        lot_no: row.lot_no,
        ac_lot: row.ac_lot,
        polling_station_no: row.polling_station_no,
        polling_station_name: row.polling_station_name,
        polling_station_name_l2: row.polling_station_name_l2,
        gps: row.gps || '',
        gps_lat: row.gps_lat || '',
        gps_lng: row.gps_lng || '',
        booster: row.booster || 0,
        valid_interview_limit: row.valid_interview_limit,
      }));
    } catch (error) {
      logger.error('Error getting all master polling station dynamic records:', error);
      throw error;
    }
  }

  /**
   * Calculate and update valid_interview count for all polling stations
   * Updates valid_interview based on count of interviews with status IN (10,30,40,50,60,70)
   * where interview.ps_code matches polling_station_no and interview.ac_code matches ac_code
   */
  async calculateValidInterview(): Promise<{ affectedRows: number }> {
    try {
      logger.info('Starting calculation of valid interviews for all polling stations');

      const updateQuery = `
        UPDATE master_polling_station_dynamic 
        SET valid_interview = (
          SELECT COUNT(1) 
          FROM interview 
          WHERE interview.ps_code = master_polling_station_dynamic.polling_station_no 
            AND interview.ac_code = master_polling_station_dynamic.ac_code 
            AND interview.status IN (10, 30, 40, 50, 60, 70)
        )
      `;

      const result = await executeAnalyticsUpdate(updateQuery, []);

      logger.info('Valid interview calculation completed successfully', {
        affectedRows: result.affectedRows
      });

      return { affectedRows: result.affectedRows };
    } catch (error) {
      logger.error('Error calculating valid interviews:', error);
      throw error;
    }
  }

  /*
   * Insert metadata row into main portal upload_file table
   */
  async insertUploadFile(fileName: string, fileType: string = 'csv', uploadedBy: number | null = null, fileSize: number | null = null, rowCount: number | null = null): Promise<number> {
    try {
      const query = `
        INSERT INTO upload_file (file_name, file_type, uploaded_by, upload_date, status, file_size, row_count)
        VALUES (?, ?, ?, NOW(), 1, ?, ?)
      `;

      const result = await executeInsert(query, [fileName, fileType, uploadedBy, fileSize, rowCount]);
      return result.insertId;
    } catch (error) {
      logger.error('Error inserting upload_file metadata:', { error, fileName });
      throw error;
    }
  }

  async updateUploadFileStatus(fileId: number, status: number, rowCount?: number | null, fileSize?: number | null): Promise<void> {
    try {
      const setParts: string[] = [];
      const params: any[] = [];

      setParts.push('status = ?');
      params.push(status);

      if (rowCount !== undefined) {
        setParts.push('row_count = ?');
        params.push(rowCount);
      }

      if (fileSize !== undefined) {
        setParts.push('file_size = ?');
        params.push(fileSize);
      }

      const query = `UPDATE upload_file SET ${setParts.join(', ')}, upload_date = NOW() WHERE id = ?`;
      params.push(fileId);

      await executeQueryOne(query, params);
    } catch (error) {
      logger.error('Error updating upload_file status:', { error, fileId });
      throw error;
    }
  }

  async updateUploadFileName(fileId: number, fileName: string): Promise<void> {
    try {
      const query = `UPDATE upload_file SET file_name = ? WHERE id = ?`;
      await executeQueryOne(query, [fileName, fileId]);
    } catch (error) {
      logger.error('Error updating upload_file filename:', { error, fileId, fileName });
      throw error;
    }
  }

  async insertUploadFileLog(fileId: number, loggerObj: any, logStatus: number = 2, executeStartAt?: Date, executeEndAt?: Date): Promise<number> {
    try {
      // Use provided timestamps or default to now
      const startTime = executeStartAt || new Date();
      const endTime = executeEndAt || new Date();

      const query = `
        INSERT INTO upload_file_logs (file_id, execute_start_at, execute_end_at, log_status, logger)
        VALUES (?, ?, ?, ?, ?)
      `;

      const loggerJson = JSON.stringify(loggerObj || {});
      const result = await executeInsert(query, [fileId, startTime, endTime, logStatus, loggerJson]);
      return result.insertId;
    } catch (error) {
      logger.error('Error inserting upload file log:', { error, fileId, logStatus });
      throw error;
    }
  }

  /**
   * Process CSV rows: insert/update analytics table with transaction support
   * If ANY row fails, ALL changes are rolled back (atomic operation)
   * Returns detailed log array with row_id, action, previous, current, row_number, error
   */
  async processUploadRows(fileId: number, rows: any[], options?: { validColumns?: string[] }): Promise<{ inserted: number; updated: number; skipped: number; errors: string[]; logs: any[] }> {
    const results = { inserted: 0, updated: 0, skipped: 0, errors: [] as string[], logs: [] as any[] };
    const rowOperations: Array<{ type: 'insert' | 'update' | 'skip' | 'error', id: number, rowNumber: number, data: any }> = [];

    // First pass: validate and prepare all operations (no database changes yet)
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 1;

      // Accept id keys case-insensitively
      const id = row.id !== undefined ? parseInt(row.id) : (row.ID !== undefined ? parseInt(row.ID) : NaN);
      if (isNaN(id)) {
        results.errors.push(`Row ${rowNumber}: missing or invalid id`);
        rowOperations.push({ type: 'error', id: NaN, rowNumber, data: row });
        continue;
      }

      rowOperations.push({ type: 'insert', id, rowNumber, data: row }); // Placeholder, will be determined in transaction
    }

    // If there are validation errors already, return early
    if (results.errors.length > 0) {
      logger.warn('CSV validation failed, skipping database operations', {
        fileId,
        validationErrors: results.errors.length
      });
      return results;
    }

    // Second pass: execute all operations in a single transaction
    try {
      await executeAnalyticsTransaction(async (analyticsConn) => {
        for (let i = 0; i < rowOperations.length; i++) {
          const operation = rowOperations[i];
          const { id, rowNumber, data: row } = operation;

          try {
            // Query existing row
            const selectQuery = `SELECT * FROM master_polling_station_dynamic WHERE id = ? FOR UPDATE`;
            const [existingRows] = await analyticsConn.query(selectQuery, [id]) as any;
            const existing = existingRows.length > 0 ? existingRows[0] : null;

            if (existing) {
              // UPDATE case
              const changedPrev: any = {};
              const changedCurr: any = {};

              for (const keyRaw of Object.keys(row)) {
                const key = keyRaw.toLowerCase();
                if (key === 'id') continue;

                const csvVal = row[keyRaw];
                const existingVal = existing[key] !== undefined ? existing[key] : null;
                const csvValNormalized = csvVal === '' ? null : csvVal;

                if ((existingVal === null || existingVal === undefined ? null : String(existingVal)) !== (csvValNormalized === null || csvValNormalized === undefined ? null : String(csvValNormalized))) {
                  changedPrev[key] = existingVal;
                  const num = Number(csvValNormalized);
                  changedCurr[key] = !isNaN(num) && csvValNormalized !== null && csvValNormalized !== '' ? num : csvValNormalized;
                }
              }

              if (Object.keys(changedCurr).length === 0) {
                // No changes
                results.skipped++;
                continue;
              }

              // Perform UPDATE
              const fields = Object.keys(changedCurr);
              const setClause = fields.map(f => `${f} = ?`).join(', ');
              const values = fields.map(f => changedCurr[f]);
              values.push(id);

              const updateSql = `UPDATE master_polling_station_dynamic SET ${setClause} WHERE id = ?`;
              const [updateResult] = await analyticsConn.query(updateSql, values) as any;

              if (!updateResult || updateResult.affectedRows === 0) {
                throw new Error(`Failed to update analytics row id ${id}`);
              }

              results.updated++;
              results.logs.push({
                row_id: id,
                row_number: rowNumber,
                action: 'update',
                previous: changedPrev,
                current: changedCurr,
                error: null
              });

            } else {
              // INSERT case
              const fields: string[] = [];
              const placeholders: string[] = [];
              const values: any[] = [];

              fields.push('id');
              placeholders.push('?');
              values.push(id);

              for (const keyRaw of Object.keys(row)) {
                const key = keyRaw.toLowerCase();
                if (key === 'id') continue;
                fields.push(key);
                placeholders.push('?');
                const val = row[keyRaw] === '' ? null : row[keyRaw];
                const num = Number(val);
                values.push(!isNaN(num) && val !== '' ? num : val);
              }

              const insertSql = `INSERT INTO master_polling_station_dynamic (${fields.join(', ')}) VALUES (${placeholders.join(', ')})`;
              const [insertResult] = await analyticsConn.query(insertSql, values) as any;

              if (!insertResult || insertResult.affectedRows === 0) {
                throw new Error(`Failed to insert analytics row id ${id}`);
              }

              results.inserted++;
              const insertedObj: any = {};
              fields.forEach((f, idx) => {
                insertedObj[f] = values[idx];
              });
              results.logs.push({
                row_id: id,
                row_number: rowNumber,
                action: 'insert',
                previous: null,
                current: insertedObj,
                error: null
              });
            }
          } catch (err: any) {
            // If any row fails, the entire transaction will rollback
            const errorMessage = err?.message || String(err);
            logger.error('Error processing CSV row (transaction will rollback):', {
              rowNumber,
              id,
              errorMessage
            });
            throw new Error(`Row ${rowNumber} (id ${id}): ${errorMessage}`);
          }
        }
      });

      logger.info('All CSV rows processed successfully within single transaction', {
        fileId,
        inserted: results.inserted,
        updated: results.updated,
        skipped: results.skipped
      });

    } catch (transactionError: any) {
      // If transaction fails, ALL changes are rolled back
      const errorMessage = transactionError?.message || String(transactionError);
      logger.error('CSV processing transaction failed - ALL changes rolled back', {
        fileId,
        errorMessage,
        insertedBeforeRollback: results.inserted,
        updatedBeforeRollback: results.updated
      });

      // Reset counts since transaction was rolled back
      results.inserted = 0;
      results.updated = 0;
      results.errors.push(errorMessage);

      // Add error log for the failed row
      results.logs.push({
        row_id: null,
        row_number: null,
        action: 'error',
        previous: null,
        current: null,
        error: errorMessage
      });
    }

    return results;
  }

  /**
   * Find uploaded file by upload ID
   * Files are stored with pattern: {uploadId}_polingstation_{timestamp}-{originalname}
   * This method searches for files matching this pattern
   */
  public findUploadedFileByIdSync(uploadId: number): { filePath: string; fileName: string } | null {
    try {
      if (!fs.existsSync(this.UPLOAD_DIR)) {
        logger.warn('Upload directory does not exist', { uploadDir: this.UPLOAD_DIR });
        return null;
      }

      const files = fs.readdirSync(this.UPLOAD_DIR);
      const prefix = `${uploadId}_polingstation_`;
      const matchedFile = files.find(f => f.startsWith(prefix));

      if (!matchedFile) {
        logger.warn('No file found with ID prefix', { uploadId, prefix, filesInDir: files.length });
        return null;
      }

      return {
        filePath: path.join(this.UPLOAD_DIR, matchedFile),
        fileName: matchedFile
      };
    } catch (error) {
      logger.error('Error finding uploaded file by ID:', { error, uploadId });
      return null;
    }
  }

  public async findById(id: number) {
    const row = await executeQueryOne(
      `SELECT file_name FROM upload_file WHERE id = ?`,
      [id]
    );

    return row;
  }

}
