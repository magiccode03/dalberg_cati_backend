import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ITelecallerWiseData,
  ITelecallerWiseDataFilters,
  ITelecallerWiseDataResponse
} from '@/interfaces/cati.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerWiseDataRepository {
  /**
   * Build WHERE clause from filters
   */
  private buildWhereClause(filters: ITelecallerWiseDataFilters): { clause: string; params: any[] } {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.ac_code) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.teleform_user_id) {
      conditions.push('csci.teleform_user_id = ?');
      params.push(filters.teleform_user_id);
    }

    // Date filtering
    if (filters.date) {
      conditions.push('DATE(csci.call_date) = ?');
      params.push(filters.date);
    } else if (filters.date_from && filters.date_to) {
      conditions.push('DATE(csci.call_date) BETWEEN ? AND ?');
      params.push(filters.date_from, filters.date_to);
    } else if (filters.date_from) {
      conditions.push('DATE(csci.call_date) >= ?');
      params.push(filters.date_from);
    } else if (filters.date_to) {
      conditions.push('DATE(csci.call_date) <= ?');
      params.push(filters.date_to);
    }

    const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { clause, params };
  }

  /**
   * Get telecaller-wise performance data
   */
  async getTelecallerWiseData(filters: ITelecallerWiseDataFilters = {}): Promise<ITelecallerWiseDataResponse> {
    logger.debug('Fetching telecaller-wise data', { filters });

    try {
      const { clause, params } = this.buildWhereClause(filters);
      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const offset = (page - 1) * limit;

      // Main query with JOIN to call_reports
      // Handle both 10 and 12 digit numbers (remove "91" prefix from 12-digit numbers)
      const query = `
        SELECT 
          tu.teleform_user_id as telecaller_id,
          tu.name as caller_name,
          
          -- Number of dials (count of status > 0)
          SUM(CASE WHEN csci.status > 0 THEN 1 ELSE 0 END) as number_of_dials,
          
          -- IVR Duration (sum from call_reports)
          SEC_TO_TIME(COALESCE(SUM(
            CASE 
              WHEN cr.ivr_duration IS NOT NULL 
              THEN cr.ivr_duration 
              ELSE 0 
            END
          ), 0)) as ivr_duration,
          
          -- Talk Duration (sum from call_reports)
          SEC_TO_TIME(COALESCE(SUM(
            CASE 
              WHEN cr.talk_duration IS NOT NULL 
              THEN cr.talk_duration 
              ELSE 0 
            END
          ), 0)) as talk_duration,
          
          -- Caller did not pick (call_ring_status = 2)
          SUM(CASE WHEN csci.call_ring_status = 2 THEN 1 ELSE 0 END) as caller_did_not_pick,
          
          -- Number does not exist (call_not_ring = 3)
          SUM(CASE WHEN csci.call_not_ring = 3 THEN 1 ELSE 0 END) as number_does_not_exist,
          
          -- Respondent picked the call (call_ring_status = 1)
          SUM(CASE WHEN csci.call_ring_status = 1 THEN 1 ELSE 0 END) as respondent_picked_call,
          
          -- Picked and refused (call_ring_status = 1) - same as above
          SUM(CASE WHEN csci.call_ring_status = 1 THEN 1 ELSE 0 END) as picked_and_refused,
          
          -- Number exhausted (status > 0) - same as number_of_dials
          SUM(CASE WHEN csci.status > 0 THEN 1 ELSE 0 END) as number_exhausted,
          
          -- Successful interviews (final_submit = 1)
          SUM(CASE WHEN csci.final_submit = 1 THEN 1 ELSE 0 END) as successful_interviews,
          
          -- Rejected interviews (talk_duration < 180 seconds)
          SUM(CASE WHEN cr.talk_duration < 180 THEN 1 ELSE 0 END) as rejected_interviews,
          
          -- Incomplete interviews (final_submit > 2)
          SUM(CASE WHEN csci.final_submit > 2 THEN 1 ELSE 0 END) as incomplete_interviews,
          
          -- Number: Picked The Call (call_ring_status = 1)
          SUM(CASE WHEN csci.call_ring_status = 1 THEN 1 ELSE 0 END) as number_picked_the_call,
          
          -- Number: Does Not Working (number_status = 2)
          SUM(CASE WHEN csci.number_status = 2 THEN 1 ELSE 0 END) as number_does_not_working
          
        FROM cati_survey_calling_interview csci
        INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id
        LEFT JOIN call_reports cr ON (
          csci.phone = cr.customer_number 
          OR 
          csci.phone = CASE 
            WHEN LENGTH(cr.customer_number) = 12 AND LEFT(cr.customer_number, 2) = '91'
            THEN SUBSTRING(cr.customer_number, 3)
            ELSE cr.customer_number
          END
        )
        ${clause}
        GROUP BY tu.teleform_user_id, tu.name
        ORDER BY tu.teleform_user_id
        LIMIT ? OFFSET ?
      `;

      params.push(limit, offset);

      const results = await executeCatiQuery<any>(query, params);

      // Get total count for pagination
      const { clause: countClause, params: countParams } = this.buildWhereClause(filters);
      const countQuery = `
        SELECT COUNT(DISTINCT csci.teleform_user_id) as total
        FROM cati_survey_calling_interview csci
        INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id
        ${countClause}
      `;

      const countResult = await executeCatiQueryOne<{ total: number }>(countQuery, countParams);
      const total = countResult?.total || 0;

      const data: ITelecallerWiseData[] = results.map((row: any) => ({
        telecaller_id: parseInt(row.telecaller_id) || 0,
        caller_name: row.caller_name || '',
        number_of_dials: parseInt(row.number_of_dials) || 0,
        ivr_duration: row.ivr_duration || '00:00:00',
        talk_duration: row.talk_duration || '00:00:00',
        caller_did_not_pick: parseInt(row.caller_did_not_pick) || 0,
        number_does_not_exist: parseInt(row.number_does_not_exist) || 0,
        respondent_picked_call: parseInt(row.respondent_picked_call) || 0,
        picked_and_refused: parseInt(row.picked_and_refused) || 0,
        number_exhausted: parseInt(row.number_exhausted) || 0,
        successful_interviews: parseInt(row.successful_interviews) || 0,
        rejected_interviews: parseInt(row.rejected_interviews) || 0,
        incomplete_interviews: parseInt(row.incomplete_interviews) || 0,
        number_picked_the_call: parseInt(row.number_picked_the_call) || 0,
        number_does_not_working: parseInt(row.number_does_not_working) || 0,
      }));

      logger.debug('Telecaller-wise data retrieved successfully', {
        count: data.length,
        total
      });

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error fetching telecaller-wise data', { filters, error });
      throw error;
    }
  }
}

