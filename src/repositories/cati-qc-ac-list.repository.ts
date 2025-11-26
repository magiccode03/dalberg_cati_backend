import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ICatiQcAcListItem,
  ICatiTotalQcRecordsItem,
  ICatiQcAcListFilters,
  ICatiTotalQcListFilters,
  ICatiQcAcListRepository,
  ICatiQcAcListResponse,
  ICatiTotalQcRecordsResponse,
  IPagination
} from '@/interfaces/cati-qc-ac-list.interfaces';
import { logger } from '@/utils/logger';

export class CatiQcAcListRepository implements ICatiQcAcListRepository {
  /**
   * Get AC list with QC statistics
   */
  async getAcList(filters: ICatiQcAcListFilters = {}): Promise<ICatiQcAcListResponse> {
    logger.info('Fetching CATI QC AC list', { filters });

    try {
      // Pagination parameters
      const page = filters.page || 1;
      const limit = filters.limit || filters.pageSize || 20;
      const offset = (page - 1) * limit;

      // Optimized: Use subquery to pre-filter and aggregate data before joining
      // This reduces the number of rows processed in the main query
      const baseFilterConditions = `
        csci.updated_at > 1759967400
        AND csci.callid IS NOT NULL 
        AND csci.callid != ''
        AND csci.resp_age >= 18
        AND csci.resp_registered_voter = 1
        AND csci.status = 2
        AND csci.consent = 1
        AND csci.thanks_future > 0
        AND cr.talk_duration > 60
      `;

      // Optimized count query - count distinct ACs from master table only
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM survey_master_ac sma
        ${filters.ac_code ? 'WHERE sma.ac_code = ?' : ''}
      `;

      let totalCount = 0;
      try {
        logger.debug('Executing count query', { countQuery, params: filters.ac_code ? [filters.ac_code] : [] });
        const countResult = await executeCatiQueryOne<{ total_count: number }>(
          countQuery, 
          filters.ac_code ? [filters.ac_code] : []
        );
        totalCount = countResult?.total_count || 0;
        logger.debug('Count query result', { countResult, totalCount });
      } catch (countError) {
        logger.warn('Count query failed, will use fallback estimation', { countError, countQuery });
        totalCount = 0;
      }

      // Optimized main query using subquery for better performance
      // Pre-aggregate interview data to reduce join complexity
      const query = `
        SELECT 
          sma.ac_code,
          sma.ac_name,
          COALESCE(stats.total_interviews, 0) as total_interviews,
          COALESCE(stats.total_assigned, 0) as total_assigned,
          COALESCE(stats.total_not_assigned, 0) as total_not_assigned,
          COALESCE(stats.total_pass, 0) as total_pass,
          COALESCE(stats.total_fail, 0) as total_fail,
          COALESCE(stats.total_pending, 0) as total_pending
        FROM survey_master_ac sma
        LEFT JOIN (
          SELECT 
            csci.ac_code,
            COUNT(CASE WHEN csci.q5 IS NOT NULL AND csci.q6 IS NOT NULL THEN 1 END) as total_interviews,
            COUNT(CASE WHEN csci.qc_teleform_user_id > 0 THEN 1 END) as total_assigned,
            COUNT(CASE WHEN csci.status = 2 AND csci.q_call_status=1 AND csci.assign_qc = 1 AND (csci.qc_teleform_user_id = 0 OR csci.qc_teleform_user_id IS NULL) THEN 1 END) AS total_not_assigned,
            COUNT(CASE WHEN csci.qc_status = 1 THEN 1 END) as total_pass,
            COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as total_fail,
            COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as total_pending
          FROM cati_survey_calling_interview csci
          INNER JOIN call_reports cr ON csci.callid = cr.call_id
          WHERE ${baseFilterConditions}
            ${filters.ac_code ? 'AND csci.ac_code = ?' : ''}
          GROUP BY csci.ac_code
        ) stats ON sma.ac_code = stats.ac_code
        ${filters.ac_code ? 'WHERE sma.ac_code = ?' : ''}
        ORDER BY sma.ac_code
        LIMIT ? OFFSET ?
      `;

      // Build query parameters - handle ac_code filter for both subquery and main query
      const queryParams: any[] = [];
      if (filters.ac_code) {
        queryParams.push(filters.ac_code); // For subquery
        queryParams.push(filters.ac_code); // For main query WHERE
      }
      queryParams.push(limit, offset);

      logger.debug('Executing CATI QC AC list query', { query, params: queryParams });
      const results = await executeCatiQuery<any>(query, queryParams);

      const acList: ICatiQcAcListItem[] = results.map((row: any) => ({
        ac_code: parseInt(row.ac_code) || 0,
        ac_name: row.ac_name || '',
        total_interviews: parseInt(row.total_interviews) || 0,
        total_assigned: parseInt(row.total_assigned) || 0,
        total_not_assigned: parseInt(row.total_not_assigned) || 0,
        total_pass: parseInt(row.total_pass) || 0,
        total_fail: parseInt(row.total_fail) || 0,
        total_pending: parseInt(row.total_pending) || 0,
      }));

      // If totalCount is 0 or invalid, try to get a better estimate
      let finalTotalCount = totalCount;
      if (totalCount === 0 && acList.length > 0) {
        // If we got results but count query returned 0, estimate based on current page
        // If we got a full page, assume there are more pages
        if (acList.length === limit) {
          // We got a full page, so there are likely more pages
          finalTotalCount = (page * limit) + 1; // At least one more page
        } else {
          // We got less than a full page, so this is likely the last page
          finalTotalCount = (page - 1) * limit + acList.length;
        }
        logger.warn('Count query returned 0, using estimated total count', { 
          estimatedTotal: finalTotalCount, 
          page, 
          limit, 
          resultsCount: acList.length 
        });
      }

      // Calculate pagination metadata
      const totalPages = Math.ceil(finalTotalCount / limit);
      const pagination: IPagination = {
        current_page: page,
        total_pages: totalPages,
        total_count: finalTotalCount,
        page_size: limit,
        has_next: page < totalPages,
        has_previous: page > 1
      };

      logger.debug('Pagination calculation', { 
        originalTotalCount: totalCount,
        finalTotalCount,
        limit, 
        totalPages, 
        page,
        pagination 
      });

      logger.info('CATI QC AC list retrieved successfully', { 
        totalACs: acList.length,
        totalCount: finalTotalCount,
        page,
        limit,
        totalPages,
        filters 
      });

      return {
        data: acList,
        pagination
      };
    } catch (error) {
      logger.error('Error fetching CATI QC AC list', { filters, error });
      throw error;
    }
  }

  
  /**
   * Get total QC records aggregated across all ACs (not AC-wise)
   */
  async getTotalRecordsQc(filters: ICatiTotalQcListFilters = {}): Promise<ICatiTotalQcRecordsResponse> {
    logger.info('Fetching total records QC (aggregate across all ACs)', { filters });

    try {
      const baseFilterConditions = `
        csci.updated_at > 1759967400
        AND csci.callid IS NOT NULL 
        AND csci.callid != ''
        AND csci.resp_age >= 18
        AND csci.resp_registered_voter = 1
        AND csci.status = 2
        AND csci.consent = 1
        AND csci.thanks_future > 0
        AND cr.talk_duration > 60
      `;

      const whereClause = filters.ac_code ? 'WHERE csci.ac_code = ?' : '';

      const query = `
        SELECT
          COALESCE(COUNT(CASE WHEN csci.q5 IS NOT NULL AND csci.q6 IS NOT NULL THEN 1 END), 0) as total_interviews,
          COALESCE(COUNT(CASE WHEN csci.qc_teleform_user_id > 0 THEN 1 END), 0) as total_assigned,
          COALESCE(COUNT(CASE WHEN csci.status = 2 AND csci.q_call_status=1 AND csci.assign_qc = 1 AND (csci.qc_teleform_user_id = 0 OR csci.qc_teleform_user_id IS NULL) THEN 1 END), 0) as total_unassigned,
          COALESCE(COUNT(CASE WHEN csci.qc_status = 1 THEN 1 END), 0) as total_pass,
          COALESCE(COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END), 0) as total_fail,
          COALESCE(COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END), 0) as total_pending
        FROM cati_survey_calling_interview csci
        INNER JOIN call_reports cr ON csci.callid = cr.call_id
        WHERE ${baseFilterConditions}
        ${filters.ac_code ? 'AND csci.ac_code = ?' : ''}
      `;

      const params: any[] = [];
      if (filters.ac_code) params.push(filters.ac_code);

      const row = await executeCatiQueryOne<any>(query, params);

      return {
        data: {
          total_interviews: row?.total_interviews || 0,
          total_assigned: row?.total_assigned || 0,
          total_unassigned: row?.total_unassigned || 0,
          total_pass: row?.total_pass || 0,
          total_fail: row?.total_fail || 0,
          total_pending: row?.total_pending || 0
        }
      };
    } catch (error) {
      logger.error('Error fetching total records QC', { filters, error });
      throw error;
    }
  }
}

