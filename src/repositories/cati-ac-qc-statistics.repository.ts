import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import { logger } from '@/utils/logger';
import { ICatiAcQcStatisticsFilters, ICatiAcQcStatisticsResponse, ICatiAcQcStatisticsItem } from '@/interfaces/cati-ac-qc-statistics.interfaces';

export class CatiAcQcStatisticsRepository {
  /**
   * Get CATI AC QC statistics
   */
  async getCatiAcQcStatistics(filters: ICatiAcQcStatisticsFilters): Promise<ICatiAcQcStatisticsResponse> {
    try {
      const page = filters.page || 1;
      const pageSize = filters.limit || filters.page_size || 20;
      const offset = (page - 1) * pageSize;

      // Build parameters for filters
      const params: any[] = [];
      
      if (filters.ac_code !== undefined) {
        params.push(filters.ac_code);
      }
      
      if (filters.qc_id !== undefined) {
        params.push(filters.qc_id);
      }

      // Count query for pagination - get all ACs from survey_master_ac
      const countQuery = `
        SELECT COUNT(DISTINCT sma.ac_code) as total
        FROM survey_master_ac sma
        LEFT JOIN cati_survey_calling_interview csci ON sma.ac_code = csci.ac_code
        WHERE sma.ac_code != 0
        ${filters.ac_code !== undefined ? 'AND sma.ac_code = ?' : ''}
        ${filters.qc_id !== undefined ? 'AND csci.qc_teleform_user_id = ?' : ''}
      `;

      const countResult = await executeCatiQueryOne<{ total: number }>(countQuery, params);
      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / pageSize);

      // Main query for AC QC statistics
      // Define common conditions for valid surveys
      const validSurveyConditions = `
        csci.status = 2 
        AND csci.consent = 1 
        AND csci.resp_age >= 18 
        AND csci.resp_registered_voter = 1 
        AND (csci.qc_teleform_user_id IS NOT NULL OR csci.qc_teleform_user_id = 0)
        AND csci.qc_status > 0
      `;

      const query = `
        SELECT 
          sma.ac_code,
          sma.ac_name,
          NULL as agency_name,
          COUNT(DISTINCT csci.id) as sample,
          GROUP_CONCAT(
            DISTINCT CASE 
              WHEN csci.qc_status = 3 THEN csci.qc_teleform_user_id 
            END 
            ORDER BY csci.qc_teleform_user_id 
            SEPARATOR ', '
          ) as checker_ids,
          COUNT(CASE 
            WHEN ${validSurveyConditions}
            THEN 1 
          END) as allotted,
          COUNT(CASE 
            WHEN ${validSurveyConditions} AND csci.qc_status IN (1, 2) 
            THEN 1 
          END) as completed,
          COUNT(CASE 
            WHEN ${validSurveyConditions} AND csci.qc_status = 1 
            THEN 1 
          END) as accepted,
          COUNT(CASE 
            WHEN ${validSurveyConditions} AND csci.qc_status = 2 
            THEN 1 
          END) as rejected,
          COUNT(CASE 
            WHEN ${validSurveyConditions} AND csci.qc_status = 3 
            THEN 1 
          END) as under_qc
        FROM survey_master_ac sma
        LEFT JOIN cati_survey_calling_interview csci ON sma.ac_code = csci.ac_code
        WHERE sma.ac_code != 0
        ${filters.ac_code !== undefined ? 'AND sma.ac_code = ?' : ''}
        ${filters.qc_id !== undefined ? 'AND csci.qc_teleform_user_id = ?' : ''}
        GROUP BY sma.ac_code, sma.ac_name
        ORDER BY sma.ac_code ASC
        LIMIT ${pageSize} OFFSET ${offset}
      `;

      const results = await executeCatiQuery(query, params);

      const data: ICatiAcQcStatisticsItem[] = results.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name || '',
        agency_name: row.agency_name,
        sample: row.sample,
        checker_ids: row.checker_ids || '',
        allotted: row.allotted,
        completed: row.completed,
        accepted: row.accepted,
        rejected: row.rejected,
        under_qc: row.under_qc
      }));

      logger.info('CatiAcQcStatisticsRepository: Data retrieved successfully', {
        totalCount,
        dataCount: data.length,
        page,
        pageSize
      });

      return {
        data,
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
      logger.error('CatiAcQcStatisticsRepository: Error getting AC QC statistics', { error });
      throw error;
    }
  }
}
