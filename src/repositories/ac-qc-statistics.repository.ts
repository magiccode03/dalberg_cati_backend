import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import {
  IAcQcStatisticsItem,
  IAcQcStatisticsFilters,
  IAcQcStatisticsRepository,
  IAcQcStatisticsResponse
} from '@/interfaces/ac-qc-statistics.interfaces';

export class AcQcStatisticsRepository implements IAcQcStatisticsRepository {
  /**
   * Get AC-wise QC statistics
   */
  async getAcQcStatistics(filters: IAcQcStatisticsFilters): Promise<IAcQcStatisticsResponse> {
    try {
      logger.debug('AC QC Statistics Repository: Fetching statistics', { filters });

      // Build WHERE clause
      const conditions: string[] = [];
      const params: any[] = [];

      // Always exclude ac_code = 0
      conditions.push('ac.ac_code != 0');

      if (filters.ac_code) {
        conditions.push('ac.ac_code = ?');
        params.push(filters.ac_code);
      }

      if (filters.agency_id) {
        conditions.push('ac.agency_id = ?');
        params.push(filters.agency_id);
      }

      if (filters.qc_id) {
        conditions.push('interview.qc_id = ?');
        params.push(filters.qc_id);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Pagination - support both 'limit' and 'page_size'
      const page = filters.page || 1;
      const pageSize = filters.limit || filters.page_size || 20;
      const offset = (page - 1) * pageSize;

      // Count total ACs
      const countQuery = `
        SELECT COUNT(DISTINCT ac.ac_code) as total
        FROM master_ac ac
        LEFT JOIN agency ag ON ac.agency_id = ag.id
        LEFT JOIN interview ON ac.ac_code = interview.ac_code
        ${whereClause}
      `;

      logger.debug('Executing count query', { countQuery, params });

      const countResult = await executeAnalyticsQueryOne<{ total: number }>(countQuery, params);
      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / pageSize);

      // Main query for AC-wise QC statistics
      const query = `
        SELECT 
          ac.ac_code,
          ac.ac_name,
          ag.agency_name,
          ac.sample_target as sample,
          GROUP_CONCAT(DISTINCT CASE WHEN interview.audio_qc_status = 3 THEN interview.qc_id END ORDER BY interview.qc_id SEPARATOR ', ') as checker_ids,
          COUNT(CASE WHEN interview.qc_id IS NOT NULL THEN 1 END) as allotted,
          COUNT(CASE WHEN qc_id IS NOT NULL AND (interview.audio_qc_status = 2 OR interview.audio_qc_status = 1) THEN 1 END) as completed,
          COUNT(CASE WHEN qc_id IS NOT NULL AND interview.audio_qc_status = 1 THEN 1 END) as accepted,
          COUNT(CASE WHEN qc_id IS NOT NULL AND interview.audio_qc_status = 2 THEN 1 END) as rejected,
          COUNT(CASE WHEN qc_id IS NOT NULL AND interview.audio_qc_status = 3 THEN 1 END) as under_qc
        FROM master_ac ac
        LEFT JOIN agency ag ON ac.agency_id = ag.id
        LEFT JOIN interview ON ac.ac_code = interview.ac_code
        ${whereClause}
        GROUP BY ac.ac_code, ac.ac_name, ag.agency_name, ac.sample_target
        ORDER BY ac.ac_code ASC
        LIMIT ${pageSize} OFFSET ${offset}
      `;

      logger.debug('Executing AC QC statistics query', { query, params });

      const results = await executeAnalyticsQuery<any>(query, params);

      const acQcStatistics: IAcQcStatisticsItem[] = results.map((row: any) => ({
        ac_code: parseInt(row.ac_code) || 0,
        ac_name: row.ac_name || '',
        agency_name: row.agency_name || null,
        sample: parseInt(row.sample) || 0,
        checker_ids: row.checker_ids || '-',
        allotted: parseInt(row.allotted) || 0,
        completed: parseInt(row.completed) || 0,
        accepted: parseInt(row.accepted) || 0,
        rejected: parseInt(row.rejected) || 0,
        under_qc: parseInt(row.under_qc) || 0
      }));

      logger.info('AC QC Statistics Repository: Statistics retrieved successfully', {
        total_acs: acQcStatistics.length,
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        filters
      });

      return {
        data: acQcStatistics,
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
      logger.error('AC QC Statistics Repository: Error fetching statistics', { filters, error });
      throw error;
    }
  }
}

