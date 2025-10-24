import { executeCatiQuery } from '@/database/cati';
import {
  ICatiQcAcListItem,
  ICatiQcAcListFilters,
  ICatiQcAcListRepository
} from '@/interfaces/cati-qc-ac-list.interfaces';
import { logger } from '@/utils/logger';

export class CatiQcAcListRepository implements ICatiQcAcListRepository {
  /**
   * Get AC list with QC statistics
   */
  async getAcList(filters: ICatiQcAcListFilters = {}): Promise<ICatiQcAcListItem[]> {
    logger.info('Fetching CATI QC AC list', { filters });

    try {
      const conditions: string[] = [];
      const params: any[] = [];

      // Filter by AC code if provided
      if (filters.ac_code) {
        conditions.push('csci.ac_code = ?');
        params.push(filters.ac_code);
      }

      // Query to get AC list with QC statistics (only surveys with call records)
      const query = `
        SELECT 
          csci.ac_code,
          sma.ac_name,
          COUNT(*) as total_interviews,
          COUNT(CASE WHEN csci.qc_teleform_user_id > 0 THEN 1 END) as total_assigned,
          COUNT(CASE WHEN (csci.qc_status IS NULL OR csci.qc_status=0) THEN 1 END) as total_not_assigned,
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as total_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as total_fail,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as total_pending
        FROM cati_survey_calling_interview csci
        INNER JOIN call_reports cr ON csci.callid = cr.call_id
        LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
        WHERE csci.callid IS NOT NULL 
          AND csci.callid != ''
          AND cr.talk_duration > 180
          AND csci.resp_age >= 18
          AND csci.resp_registered_voter = 1
          AND csci.status = 2
          AND csci.consent = 1
          AND csci.thanks_future > 0
          ${conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : ''}
        GROUP BY csci.ac_code, sma.ac_name
        ORDER BY csci.ac_code
      `;

      logger.debug('Executing CATI QC AC list query', { query, params });
      const results = await executeCatiQuery<any>(query, params);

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

      logger.info('CATI QC AC list retrieved successfully', { 
        totalACs: acList.length,
        filters 
      });

      return acList;
    } catch (error) {
      logger.error('Error fetching CATI QC AC list', { filters, error });
      throw error;
    }
  }
}

