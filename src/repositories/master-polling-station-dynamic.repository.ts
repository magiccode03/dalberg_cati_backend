/**
 * Master Polling Station Dynamic Repository
 * 
 * Handles database operations for Master Polling Station Dynamic API
 * with search functionality for polling_station_name, polling_station_no, and ac_code
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate } from '@/database/analytics';
import { logger } from '@/utils/logger';
import { 
  IMasterPollingStationDynamic, 
  IMasterPollingStationDynamicSearch, 
  IMasterPollingStationDynamicList,
  IMasterPollingStationDynamicFilters,
  IMasterPollingStationDynamicRepository
} from '@/interfaces/master-polling-station-dynamic.interfaces';

export class MasterPollingStationDynamicRepository implements IMasterPollingStationDynamicRepository {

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
          polling_station_location,
          valid_interview,
          valid_interview_limit
        FROM master_polling_station_dynamic
        ${whereClause}
        ORDER BY id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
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

      const acCodesResult = await executeAnalyticsQuery<{ac_code: number, count: number}>(acCodesQuery);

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
          polling_station_location,
          valid_interview,
          valid_interview_limit
        FROM master_polling_station_dynamic
        ${whereClause}
        ORDER BY id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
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
          polling_station_location,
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
    polling_station_location?: string;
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

      if (updateData.polling_station_location !== undefined) {
        updateFields.push('polling_station_location = ?');
        updateValues.push(updateData.polling_station_location);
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
          polling_station_location,
          valid_interview,
          valid_interview_limit
        FROM master_polling_station_dynamic
        ORDER BY id ASC
      `;

      const results = await executeAnalyticsQuery<any>(query);

      return results.map(row => ({
        id: row.id,
        ac_code: row.ac_code,
        lot_no: row.lot_no,
        ac_lot: row.ac_lot,
        polling_station_no: row.polling_station_no,
        polling_station_name: row.polling_station_name,
        polling_station_name_l2: row.polling_station_name_l2,
        polling_station_location: row.polling_station_location,
        valid_interview: row.valid_interview,
        valid_interview_limit: row.valid_interview_limit
      }));
    } catch (error) {
      logger.error('Error getting all master polling station dynamic records:', error);
      throw error;
    }
  }
}
