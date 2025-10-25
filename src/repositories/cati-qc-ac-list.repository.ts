import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ICatiQcAcListItem,
  ICatiQcAcListFilters,
  ICatiQcAcListRepository,
  ICatiQcAcListResponse,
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
      const conditions: string[] = [];
      const params: any[] = [];

      // Filter by AC code if provided
      if (filters.ac_code) {
        conditions.push('csci.ac_code = ?');
        params.push(filters.ac_code);
      }

      // Pagination parameters
      const page = filters.page || 1;
      const limit = filters.limit || filters.pageSize || 20;
      const offset = (page - 1) * limit;

      // Note: We now use LEFT JOINs to include all ACs from master table
      // The filtering conditions are applied within the COUNT() functions

      // Count query for total records - get all ACs from master table
      const countQuery = `
        SELECT COUNT(DISTINCT sma.ac_code) as total_count
        FROM survey_master_ac sma
        LEFT JOIN cati_survey_calling_interview csci ON sma.ac_code = csci.ac_code
        LEFT JOIN call_reports cr ON csci.callid = cr.call_id
        WHERE 1=1
          ${conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : ''}
      `;

      let totalCount = 0;
      try {
        logger.debug('Executing count query', { countQuery, params });
        const countResult = await executeCatiQueryOne<{ total_count: number }>(countQuery, params);
        totalCount = countResult?.total_count || 0;
        logger.debug('Count query result', { countResult, totalCount });
      } catch (countError) {
        logger.warn('Count query failed, will use fallback estimation', { countError, countQuery });
        totalCount = 0;
      }
      
      // If count query fails or returns 0, we'll calculate from the main query results
      // This is a fallback approach for better reliability

      // Main query with pagination - show all ACs from master table
      const query = `
        SELECT 
          sma.ac_code,
          sma.ac_name,
          COUNT(CASE WHEN csci.callid IS NOT NULL 
            AND csci.callid != ''
            AND cr.talk_duration > 180
            AND csci.resp_age >= 18
            AND csci.resp_registered_voter = 1
            AND csci.status = 2
            AND csci.consent = 1
            AND csci.thanks_future > 0
            THEN 1 END) as total_interviews,
          COUNT(CASE WHEN csci.callid IS NOT NULL 
            AND csci.callid != ''
            AND cr.talk_duration > 180
            AND csci.resp_age >= 18
            AND csci.resp_registered_voter = 1
            AND csci.status = 2
            AND csci.consent = 1
            AND csci.thanks_future > 0
            AND csci.qc_teleform_user_id > 0 
            THEN 1 END) as total_assigned,
          COUNT(CASE WHEN csci.callid IS NOT NULL 
            AND csci.callid != ''
            AND cr.talk_duration > 180
            AND csci.resp_age >= 18
            AND csci.resp_registered_voter = 1
            AND csci.status = 2
            AND csci.consent = 1
            AND csci.thanks_future > 0
            AND (csci.qc_status IS NULL OR csci.qc_status=0) 
            THEN 1 END) as total_not_assigned,
          COUNT(CASE WHEN csci.callid IS NOT NULL 
            AND csci.callid != ''
            AND cr.talk_duration > 180
            AND csci.resp_age >= 18
            AND csci.resp_registered_voter = 1
            AND csci.status = 2
            AND csci.consent = 1
            AND csci.thanks_future > 0
            AND csci.qc_status = 1 
            THEN 1 END) as total_pass,
          COUNT(CASE WHEN csci.callid IS NOT NULL 
            AND csci.callid != ''
            AND cr.talk_duration > 180
            AND csci.resp_age >= 18
            AND csci.resp_registered_voter = 1
            AND csci.status = 2
            AND csci.consent = 1
            AND csci.thanks_future > 0
            AND csci.qc_status = 2 
            THEN 1 END) as total_fail,
          COUNT(CASE WHEN csci.callid IS NOT NULL 
            AND csci.callid != ''
            AND cr.talk_duration > 180
            AND csci.resp_age >= 18
            AND csci.resp_registered_voter = 1
            AND csci.status = 2
            AND csci.consent = 1
            AND csci.thanks_future > 0
            AND csci.qc_status = 3 
            THEN 1 END) as total_pending
        FROM survey_master_ac sma
        LEFT JOIN cati_survey_calling_interview csci ON sma.ac_code = csci.ac_code
        LEFT JOIN call_reports cr ON csci.callid = cr.call_id
        WHERE 1=1 AND csci.updated_at > 1759967400
          ${conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : ''}
        GROUP BY sma.ac_code, sma.ac_name
        ORDER BY sma.ac_code
        LIMIT ? OFFSET ?
      `;

      logger.debug('Executing CATI QC AC list query', { query, params: [...params, limit, offset] });
      const results = await executeCatiQuery<any>(query, [...params, limit, offset]);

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
}

