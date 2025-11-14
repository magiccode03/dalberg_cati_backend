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
   * Uses updated_at with FROM_UNIXTIME for date filtering (matching telecaller-performance pattern)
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

    // Date filtering - using updated_at with FROM_UNIXTIME (matching telecaller-performance pattern)
    if (filters.date) {
      conditions.push('DATE(FROM_UNIXTIME(csci.updated_at)) = ?');
      params.push(filters.date);
    } else if (filters.date_from && filters.date_to) {
      conditions.push('DATE(FROM_UNIXTIME(csci.updated_at)) BETWEEN ? AND ?');
      params.push(filters.date_from, filters.date_to);
    } else if (filters.date_from) {
      conditions.push('DATE(FROM_UNIXTIME(csci.updated_at)) >= ?');
      params.push(filters.date_from);
    } else if (filters.date_to) {
      conditions.push('DATE(FROM_UNIXTIME(csci.updated_at)) <= ?');
      params.push(filters.date_to);
    }

    const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    console.log('buildWhereClause result:', { conditions, params, clause });
    return { clause, params };
  }

  /**
   * Get telecaller-wise performance data
   * 
   * Performance optimizations:
   * - Uses 3-step approach to avoid complex JOINs
   * - Simple phone number matching (direct match only)
   * - Minimal logging to reduce overhead
   * 
   * Recommended indexes:
   * - cati_survey_calling_interview: (teleform_user_id, updated_at) - for FROM_UNIXTIME filtering
   * - call_reports: (customer_number)
   */
  async getTelecallerWiseData(filters: ITelecallerWiseDataFilters = {}): Promise<ITelecallerWiseDataResponse> {
    logger.debug('Fetching telecaller-wise data', { filters });
    console.log('Date filters received:', { 
      date: filters.date, 
      date_from: filters.date_from, 
      date_to: filters.date_to,
      all_filters: filters
    });
    
    try {
      const { clause, params } = this.buildWhereClause(filters);
      console.log('Generated WHERE clause:', { clause, params });
      
      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const offset = (page - 1) * limit;

      // Step 1: Get telecaller IDs first (fast query with pagination)
      const telecallerIdsQuery = `
        SELECT DISTINCT tu.teleform_user_id, tu.name
        FROM cati_survey_calling_interview csci
        INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id
        ${clause}
        GROUP BY tu.teleform_user_id, tu.name
        ORDER BY tu.teleform_user_id
        LIMIT ? OFFSET ?
      `;

      params.push(limit, offset);
      console.log('Step 1 - Telecaller IDs Query:', { query: telecallerIdsQuery, params });
      const telecallerIds = await executeCatiQuery<any>(telecallerIdsQuery, params);
      console.log('Step 1 - Results:', { telecallerCount: telecallerIds.length, telecallerIds });

      if (telecallerIds.length === 0) {
        return {
          data: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        };
      }

      // Extract telecaller IDs for next queries
      const telecallerIdList = telecallerIds.map((t: any) => t.teleform_user_id);

      // Step 2: Get main metrics for these telecallers only
      const { clause: metricsClause, params: metricsParams } = this.buildWhereClause(filters);
      const metricsQuery = `
        SELECT 
          csci.teleform_user_id as telecaller_id,
          
          COUNT(CASE WHEN csci.status > 0 THEN 1 END) as number_of_dials,
          COUNT(CASE WHEN csci.call_ring_status = 2 THEN 1 END) as caller_did_not_pick,
          COUNT(CASE WHEN csci.call_not_ring = 3 THEN 1 END) as number_does_not_exist,
          COUNT(CASE WHEN csci.call_ring_status = 1 THEN 1 END) as respondent_picked_call,
          COUNT(CASE WHEN csci.q_call_status > 1 THEN 1 END) as picked_and_refused,
          COUNT(CASE WHEN csci.status > 0 THEN 1 END) as number_exhausted,
          COUNT(CASE WHEN csci.consent = 1 AND csci.resp_registered_voter = 1 AND csci.status = 2 THEN 1 END) as successful_interviews,
          COUNT(CASE WHEN csci.status > 2 THEN 1 END) as incomplete_interviews,
          COUNT(CASE WHEN csci.call_ring_status = 1 THEN 1 END) as number_picked_the_call,
          COUNT(CASE WHEN csci.number_status = 2 THEN 1 END) as number_does_not_working
          
        FROM cati_survey_calling_interview csci
        WHERE csci.teleform_user_id IN (${telecallerIdList.map(() => '?').join(',')})
        ${metricsClause ? metricsClause.replace('WHERE', 'AND') : ''}
        GROUP BY csci.teleform_user_id
      `;

      const metricsResults = await executeCatiQuery<any>(metricsQuery, [...telecallerIdList, ...metricsParams]);

      // Step 3: Get call_reports data for these telecallers' phones (optimized for performance)
      const { clause: phonesClause, params: phonesParams } = this.buildWhereClause(filters);
      const callReportsQuery = `
        SELECT 
          csci.teleform_user_id,
          COALESCE(SUM(cr.ivr_duration), 0) as total_ivr_duration,
          COALESCE(SUM(cr.talk_duration), 0) as total_talk_duration,
          COUNT(CASE WHEN (
            (csci.call_date < '2025-11-07' AND cr.talk_duration < 180)
            OR (csci.call_date >= '2025-11-07' AND cr.talk_duration < 60)
          ) THEN 1 END) as rejected_count
        FROM cati_survey_calling_interview csci
        LEFT JOIN call_reports cr ON cr.call_id = csci.callid
        WHERE csci.teleform_user_id IN (${telecallerIdList.map(() => '?').join(',')})
        ${phonesClause ? phonesClause.replace('WHERE', 'AND') : ''}
        GROUP BY csci.teleform_user_id
      `;


      const callReportsResults = await executeCatiQuery<any>(callReportsQuery, [...telecallerIdList, ...phonesParams]);

      // Build maps for quick lookup
      const metricsMap = new Map(metricsResults.map((m: any) => [m.telecaller_id, m]));
      const callReportsMap = new Map(callReportsResults.map((cr: any) => [cr.teleform_user_id, cr]));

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

      // Step 4: Merge all data
      // Convert seconds to HH:MM:SS format helper
      const formatDuration = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      };

      const data: ITelecallerWiseData[] = telecallerIds.map((tc: any) => {
        const metrics = metricsMap.get(tc.teleform_user_id) || {};
        const callReports = callReportsMap.get(tc.teleform_user_id) || {};

        return {
          telecaller_id: tc.teleform_user_id,
          caller_name: tc.name || '',
          number_of_dials: parseInt(metrics.number_of_dials) || 0,
          ivr_duration: formatDuration(parseInt(callReports.total_ivr_duration) || 0),
          talk_duration: formatDuration(parseInt(callReports.total_talk_duration) || 0),
          caller_did_not_pick: parseInt(metrics.caller_did_not_pick) || 0,
          number_does_not_exist: parseInt(metrics.number_does_not_exist) || 0,
          respondent_picked_call: parseInt(metrics.respondent_picked_call) || 0,
          picked_and_refused: parseInt(metrics.picked_and_refused) || 0,
          number_exhausted: parseInt(metrics.number_exhausted) || 0,
          successful_interviews: parseInt(metrics.successful_interviews) || 0,
          rejected_interviews: parseInt(callReports.rejected_count) || 0,
          incomplete_interviews: parseInt(metrics.incomplete_interviews) || 0,
          number_picked_the_call: parseInt(metrics.number_picked_the_call) || 0,
          number_does_not_working: parseInt(metrics.number_does_not_working) || 0,
        };
      });

      // Data retrieved successfully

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

