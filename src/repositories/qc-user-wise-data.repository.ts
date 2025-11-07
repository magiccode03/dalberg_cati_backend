import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import {
  IQcUserWiseDataItem,
  IQcUserWiseDataFilters,
  IQcUserWiseDataRepository,
  IAssignedAc,
  IQcUserWiseDataResponse
} from '@/interfaces/qc-user-wise-data.interfaces';

export class QcUserWiseDataRepository implements IQcUserWiseDataRepository {
  /**
   * Get QC user wise data with interview statistics
   */
  async getQcUserWiseData(filters: IQcUserWiseDataFilters): Promise<IQcUserWiseDataResponse> {
    try {
      logger.debug('QC User Wise Data Repository: Fetching data', { filters });

      // Build WHERE clause
      const conditions: string[] = [];
      const params: any[] = [];

      if (filters.qc_id) {
        conditions.push('qc_user.qc_id = ?');
        params.push(filters.qc_id);
      }

      if (filters.ac_id) {
        conditions.push('interview.ac_code = ?');
        params.push(filters.ac_id);
      }

      if (filters.qc_user_status !== undefined) {
        conditions.push('qc_user.status = ?');
        params.push(filters.qc_user_status);
      }

      // Legacy date filters (for backward compatibility)
      if (filters.date_from && filters.date_to) {
        conditions.push('DATE(interview.audio_qc_assigned_date) BETWEEN ? AND ?');
        params.push(filters.date_from, filters.date_to);
      } else if (filters.date_from) {
        conditions.push('DATE(interview.audio_qc_assigned_date) >= ?');
        params.push(filters.date_from);
      } else if (filters.date_to) {
        conditions.push('DATE(interview.audio_qc_assigned_date) <= ?');
        params.push(filters.date_to);
      }

      // Audio QC assigned date filters
      if (filters.audio_qc_assigned_date_from && filters.audio_qc_assigned_date_to) {
        conditions.push('DATE(interview.audio_qc_assigned_date) BETWEEN ? AND ?');
        params.push(filters.audio_qc_assigned_date_from, filters.audio_qc_assigned_date_to);
      } else if (filters.audio_qc_assigned_date_from) {
        conditions.push('DATE(interview.audio_qc_assigned_date) >= ?');
        params.push(filters.audio_qc_assigned_date_from);
      } else if (filters.audio_qc_assigned_date_to) {
        conditions.push('DATE(interview.audio_qc_assigned_date) <= ?');
        params.push(filters.audio_qc_assigned_date_to);
      }

      // Audio QC complete date filters
      if (filters.audio_qc_complete_date_from && filters.audio_qc_complete_date_to) {
        conditions.push('DATE(interview.audio_qc_complete_date) BETWEEN ? AND ?');
        params.push(filters.audio_qc_complete_date_from, filters.audio_qc_complete_date_to);
      } else if (filters.audio_qc_complete_date_from) {
        conditions.push('DATE(interview.audio_qc_complete_date) >= ?');
        params.push(filters.audio_qc_complete_date_from);
      } else if (filters.audio_qc_complete_date_to) {
        conditions.push('DATE(interview.audio_qc_complete_date) <= ?');
        params.push(filters.audio_qc_complete_date_to);
      }

      // Remove the filter that only shows QC users with assignments
      // This allows all QC users to be shown, even if they have no assignments
      // conditions.push('interview.qc_id IS NOT NULL');

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Pagination - support both 'limit' and 'pageSize'
      const page = filters.page || 1;
      const pageSize = filters.limit || filters.pageSize || 20;
      const offset = (page - 1) * pageSize;

      // Count total QC users
      const countQuery = `
        SELECT COUNT(DISTINCT qc_user.qc_id) as total
        FROM qc_user
        LEFT JOIN interview ON qc_user.qc_id = interview.qc_id
        ${whereClause}
      `;

      logger.debug('Executing count query', { countQuery, params });

      const countResult = await executeAnalyticsQueryOne<{ total: number }>(countQuery, params);
      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / pageSize);

      // Main query to get paginated QC users with their interview statistics
      // LEFT JOIN ensures all QC users are included, even those with no assignments
      const query = `
        SELECT 
          qc_user.name as caller_name,
          qc_user.qc_id as qc_id,
          COUNT(CASE WHEN interview.qc_id IS NOT NULL THEN 1 END) as audio_qc_total,
          COUNT(CASE WHEN (interview.audio_qc_status = 2 OR interview.audio_qc_status = 1) THEN 1 END) as audio_qc_completed,
          COUNT(CASE WHEN interview.audio_qc_status = 1 THEN 1 END) as audio_qc_pass,
          COUNT(CASE WHEN interview.audio_qc_status = 2 THEN 1 END) as audio_qc_fail,
          COUNT(CASE WHEN interview.audio_qc_status = 3 THEN 1 END) as audio_qc_pending
        FROM qc_user
        LEFT JOIN interview ON qc_user.qc_id = interview.qc_id
        ${whereClause}
        GROUP BY qc_user.qc_id, qc_user.name
        ORDER BY qc_user.qc_id
        LIMIT ${pageSize} OFFSET ${offset}
      `;

      logger.debug('Executing QC user wise query', { query, params });

      const results = await executeAnalyticsQuery<any>(query, params);

      // Fetch assigned ACs with statistics for each QC user
      const qcUserWiseData: IQcUserWiseDataItem[] = await Promise.all(
        results.map(async (row: any) => {
          const qcId = parseInt(row.qc_id) || 0;
          
          // Get assigned ACs with QC statistics for this QC user
          // If QC user has no assignments, this will return empty array
          const acQuery = `
            SELECT 
              interview.ac_code,
              ac.ac_name,
              COUNT(CASE WHEN interview.qc_id IS NOT NULL THEN 1 END) as audio_qc_total,
              COUNT(CASE WHEN (interview.audio_qc_status = 2 OR interview.audio_qc_status = 1) THEN 1 END) as audio_qc_completed,
              COUNT(CASE WHEN interview.audio_qc_status = 1 THEN 1 END) as audio_qc_pass,
              COUNT(CASE WHEN interview.audio_qc_status = 2 THEN 1 END) as audio_qc_fail,
              COUNT(CASE WHEN interview.audio_qc_status = 3 THEN 1 END) as audio_qc_pending
            FROM interview
            LEFT JOIN master_ac ac ON interview.ac_code = ac.ac_code
            WHERE interview.qc_id = ?
              AND interview.ac_code IS NOT NULL
            GROUP BY interview.ac_code, ac.ac_name
            ORDER BY interview.ac_code
          `;
          
          const acResults = await executeAnalyticsQuery<any>(acQuery, [qcId]);
          
          const assignedAc: IAssignedAc[] = acResults.map((acRow: any) => ({
            ac_code: parseInt(acRow.ac_code) || 0,
            ac_name: acRow.ac_name || '',
            audio_qc_total: parseInt(acRow.audio_qc_total) || 0,
            audio_qc_completed: parseInt(acRow.audio_qc_completed) || 0,
            audio_qc_pass: parseInt(acRow.audio_qc_pass) || 0,
            audio_qc_fail: parseInt(acRow.audio_qc_fail) || 0,
            audio_qc_pending: parseInt(acRow.audio_qc_pending) || 0
          }));

          return {
            caller_name: row.caller_name || '',
            qc_id: qcId,
            audio_qc_total: parseInt(row.audio_qc_total) || 0,
            audio_qc_completed: parseInt(row.audio_qc_completed) || 0,
            audio_qc_pass: parseInt(row.audio_qc_pass) || 0,
            audio_qc_fail: parseInt(row.audio_qc_fail) || 0,
            audio_qc_pending: parseInt(row.audio_qc_pending) || 0,
            assigned_ac: assignedAc
          };
        })
      );

      logger.info('QC User Wise Data Repository: Data retrieved successfully', {
        total_qc_users: qcUserWiseData.length,
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        filters
      });

      return {
        data: qcUserWiseData,
        pagination: {
          current_page: page,
          total_pages: totalPages,
          total_count: totalCount,
          page_size: pageSize,
          has_next: page < totalPages,
          has_previous: page > 1
        }
      };
    } catch (error) {
      logger.error('QC User Wise Data Repository: Error fetching data', { filters, error });
      throw error;
    }
  }
}

