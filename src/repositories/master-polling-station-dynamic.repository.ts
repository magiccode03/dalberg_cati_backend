/**
 * Master Polling Station Dynamic Repository
 * 
 * Handles database operations for Master Polling Station Dynamic API
 * with search functionality for polling_station_name, polling_station_no, and ac_code
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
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

      // Main data query with 9 required fields (without id), ordered by id DESC
      const dataQuery = `
        SELECT 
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
        ORDER BY id DESC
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
        ORDER BY ac_code ASC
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

      // Main data query with 9 required fields (without id), ordered by id DESC
      const dataQuery = `
        SELECT 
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
        ORDER BY id DESC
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
}
