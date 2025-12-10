import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ITelecallerSummaryItem,
  ITelecallerSummaryFilters,
  ITelecallerSummaryResponse,
  ITelecallerSummaryRepository
} from '@/interfaces/telecaller-summary.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerSummaryRepository implements ITelecallerSummaryRepository {
  /**
   * Build WHERE clause from filters
   */
  private buildWhereClause(filters: ITelecallerSummaryFilters): { clause: string; params: any[] } {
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

    if (filters.telecalling_group_id) {
      conditions.push('tu.telecalling_group_id = ?');
      params.push(filters.telecalling_group_id);
    }

    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    // Date filtering using updated_at with FROM_UNIXTIME
    if (filters.date_from && filters.date_to) {
      conditions.push('DATE(call_date_time) BETWEEN ? AND ?');
      params.push(filters.date_from, filters.date_to);
    } else if (filters.date_from) {
      conditions.push('DATE(call_date_time) >= ?');
      params.push(filters.date_from);
    } else if (filters.date_to) {
      conditions.push('DATE(call_date_time) <= ?');
      params.push(filters.date_to);
    }

    const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { clause, params };
  }

  /**
   * Format seconds to HH:MM:SS
   */
  private formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  /**
   * Get telecaller summary list
   * Uses 3-step optimized approach like telecaller-wise-data
   */
  async getTelecallerSummary(filters: ITelecallerSummaryFilters = {}, groupId?: number | null): Promise<ITelecallerSummaryResponse> {
    logger.info('Fetching telecaller summary list', { filters, groupId });

    try {
      const { clause, params } = this.buildWhereClause(filters);
      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const offset = (page - 1) * limit;

      // Build group filter: if groupId is provided, filter by it; otherwise show all
      let groupFilterClause = '';
      let groupFilterParams: any[] = [];
      if (groupId !== undefined && groupId !== null) {
        groupFilterClause = ' AND tu.telecalling_group_id = ?';
        groupFilterParams = [groupId];
      }

      // Step 1: Get telecaller IDs with pagination
      const telecallerIdsQuery = `
        SELECT DISTINCT 
          tu.teleform_user_id, 
          tu.name, 
          tu.mobile_number,
          tu.telecalling_group_id,
          tg.telecalling_group_name
        FROM cati_survey_calling_interview csci
        INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id
        LEFT JOIN telecalling_group tg ON tu.telecalling_group_id = tg.id
        ${clause}${groupFilterClause}
        GROUP BY tu.teleform_user_id, tu.name, tu.mobile_number, tu.telecalling_group_id, tg.telecalling_group_name
        ORDER BY tu.teleform_user_id
        LIMIT ? OFFSET ?
      `;

      const telecallerParams = [...params, ...groupFilterParams, limit, offset];
      const telecallerIds = await executeCatiQuery<any>(telecallerIdsQuery, telecallerParams);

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

      // Step 2: Get main metrics for these telecallers
      const { clause: metricsClause, params: metricsParams } = this.buildWhereClause(filters);
      const metricsQuery = `
        SELECT 
          csci.teleform_user_id,
          
          -- Basic metrics
          COUNT(CASE WHEN csci.status > 0 THEN 1 END) as number_of_dials,
          COUNT(CASE WHEN csci.call_ring_status = 1 THEN 1 END) as number_of_calls_connected,
          COALESCE(SUM(CASE WHEN (csci.status = 2 OR csci.status = 3) THEN csci.form_duration_seconds ELSE 0 END), 0) as talk_duration_seconds,

          -- Number Status
          COUNT(CASE WHEN csci.number_status = 3 THEN 1 END) as call_not_received_to_telecaller,
          COUNT(CASE WHEN csci.number_status = 1 THEN 1 END) as ringing,
          COUNT(CASE WHEN csci.number_status = 2 THEN 1 END) as not_ringing,
          
          -- Call Not Ring Status
          COUNT(CASE WHEN csci.call_not_ring = 1 THEN 1 END) as switch_off,
          COUNT(CASE WHEN csci.call_not_ring = 2 THEN 1 END) as number_not_reachable,
          COUNT(CASE WHEN csci.call_not_ring = 3 THEN 1 END) as number_does_not_exist,
          
          -- Call Ring Status
          COUNT(CASE WHEN csci.call_ring_status = 1 THEN 1 END) as picked,
          COUNT(CASE WHEN csci.call_ring_status = 2 THEN 1 END) as did_not_picked,
          
          -- Call Status
          COUNT(CASE WHEN csci.q_call_status = 1 THEN 1 END) as continue_status,
          COUNT(CASE WHEN csci.q_call_status = 3 THEN 1 END) as refuse_to_respond,
          COUNT(CASE WHEN csci.q_call_status = 4 THEN 1 END) as call_back_later,
          
          -- Interview Metrics
          COUNT(CASE WHEN csci.status = 2 and csci.q_call_status=1 and data_entry_status=0 and data_entry_user is null THEN 1 END) as successful,
          COUNT(CASE WHEN (csci.status = 6 OR csci.status = 7) AND csci.q_call_status=1 THEN 1 END) as terminated_count,
          COUNT(CASE WHEN (csci.status = 4 OR (csci.status = 2 AND csci.data_entry_status = 1) ) AND csci.q_call_status=1 THEN 1 END) as incompleted,
          COUNT(CASE WHEN csci.status = 5 AND csci.q_call_status=1 THEN 1 END) as ineligible,
          
          -- Final Status Metrics
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.status = 2 THEN 1 END) as pass,
          COUNT(CASE WHEN (csci.qc_status = 3 OR csci.qc_status IS NULL) AND csci.status = 2 AND csci.q_call_status=1 AND cr.talk_duration > 60 THEN 1 END) as under_qc,
          COUNT(CASE WHEN csci.qc_status = 2 AND csci.status = 2 THEN 1 END) as qc_rejected,
          MAX(DATE(csci.call_date)) as call_date
        FROM cati_survey_calling_interview csci
        LEFT JOIN call_reports cr ON cr.call_id = csci.callid
        INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id
        WHERE csci.teleform_user_id IN (${telecallerIdList.map(() => '?').join(',')})
        ${metricsClause ? metricsClause.replace('WHERE', 'AND') : ''}${groupFilterClause}
        GROUP BY csci.teleform_user_id
      `;

      const metricsResults = await executeCatiQuery<any>(metricsQuery, [...telecallerIdList, ...metricsParams, ...groupFilterParams]);

      // Step 3: Get short_interview count (requires join with call_reports)
      const shortInterviewConditions: string[] = [];
      const shortInterviewQueryParams: any[] = [];

      // Add telecaller filter
      shortInterviewConditions.push(`csci.teleform_user_id IN (${telecallerIdList.map(() => '?').join(',')})`);
      shortInterviewQueryParams.push(...telecallerIdList);

      // Add group filter if groupId is provided
      if (groupId !== undefined && groupId !== null) {
        shortInterviewConditions.push('tu.telecalling_group_id = ?');
        shortInterviewQueryParams.push(groupId);
      }

      // Apply same filters as main query
      if (filters.ac_code) {
        shortInterviewConditions.push('csci.ac_code = ?');
        shortInterviewQueryParams.push(filters.ac_code);
      }
      if (filters.teleform_user_id) {
        shortInterviewConditions.push('csci.teleform_user_id = ?');
        shortInterviewQueryParams.push(filters.teleform_user_id);
      }
      if (filters.telecalling_group_id) {
        shortInterviewConditions.push('tu.telecalling_group_id = ?');
        shortInterviewQueryParams.push(filters.telecalling_group_id);
      }
      if (filters.status !== undefined) {
        if (filters.status === 2) {
          shortInterviewConditions.push('tu.status = ?');
        } else {
          shortInterviewConditions.push('tu.status = ?');
          shortInterviewQueryParams.push(filters.status);
        }
      }
      if (filters.date_from && filters.date_to) {
        shortInterviewConditions.push('DATE(csci.call_date_time) BETWEEN ? AND ?');
        shortInterviewQueryParams.push(filters.date_from, filters.date_to);
      } else if (filters.date_from) {
        shortInterviewConditions.push('DATE(csci.call_date_time) >= ?');
        shortInterviewQueryParams.push(filters.date_from);
      } else if (filters.date_to) {
        shortInterviewConditions.push('DATE(csci.call_date_time) <= ?');
        shortInterviewQueryParams.push(filters.date_to);
      }

      // Add specific conditions for short interview
      // Dynamic talk_duration based on call_date
      // If call_date < '2025-10-07': talk_duration <= 180, else talk_duration <= 60
      shortInterviewConditions.push(`(
        (csci.call_date < '2025-11-07' AND cr.talk_duration <= 180)
        OR (csci.call_date >= '2025-11-07' AND cr.talk_duration <= 60)
      )`);
      shortInterviewConditions.push('csci.status = 2 AND csci.q_call_status = 1');

      const shortInterviewWhere = shortInterviewConditions.length > 0
        ? `WHERE ${shortInterviewConditions.join(' AND ')}`
        : '';

      const shortInterviewQuery = `
        SELECT 
          csci.teleform_user_id,
          COUNT(cr.id) as short_interview
        FROM cati_survey_calling_interview csci
        INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id
        LEFT JOIN call_reports cr ON cr.call_id = csci.callid
        ${shortInterviewWhere}
        GROUP BY csci.teleform_user_id
      `;
      const shortInterviewResults = await executeCatiQuery<any>(shortInterviewQuery, shortInterviewQueryParams);
      const shortInterviewMap = new Map(shortInterviewResults.map((si: any) => [si.teleform_user_id, si]));

      // Step 4: Get call_reports data for these telecallers
      // Handle phone number formats: 10-digit and 12-digit (with 91 prefix)
      const { clause: reportsClause, params: reportsParams } = this.buildWhereClause(filters);
      // const callReportsQuery = `
      //   SELECT 
      //     csci.teleform_user_id,
      //     COUNT(CASE WHEN cr.talk_duration IS NOT NULL AND cr.talk_duration < 180 THEN 1 END) as less_than_180_sec,
      //     COUNT(CASE WHEN cr.talk_duration IS NOT NULL AND cr.talk_duration > 180 THEN 1 END) as greater_than_180_sec,
      //     COUNT(CASE WHEN cr.id IS NOT NULL THEN 1 END) as total_matched_reports,
      //     MIN(cr.talk_duration) as min_talk_duration,
      //     MAX(cr.talk_duration) as max_talk_duration
      //   FROM cati_survey_calling_interview csci
      //   LEFT JOIN call_reports cr ON (
      //     cr.customer_number = csci.phone 
      //   )
      //   WHERE csci.teleform_user_id IN (${telecallerIdList.map(() => '?').join(',')})
      //   ${reportsClause ? reportsClause.replace('WHERE', 'AND') : ''}
      //   GROUP BY csci.teleform_user_id
      // `;

      // const callReportsResults = await executeCatiQuery<any>(callReportsQuery, [...telecallerIdList, ...reportsParams]);

      // Build maps for quick lookup
      const metricsMap = new Map(metricsResults.map((m: any) => [m.teleform_user_id, m]));
      // const callReportsMap = new Map(callReportsResults.map((cr: any) => [cr.teleform_user_id, cr]));

      // Get total count for pagination
      const { clause: countClause, params: countParams } = this.buildWhereClause(filters);
      const countQuery = `
        SELECT COUNT(DISTINCT csci.teleform_user_id) as total
        FROM cati_survey_calling_interview csci
        INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id
        ${countClause}${groupFilterClause}
      `;

      const countResult = await executeCatiQueryOne<{ total: number }>(countQuery, [...countParams, ...groupFilterParams]);
      const total = countResult?.total || 0;

      // Step 5: Merge all data
      const data: ITelecallerSummaryItem[] = telecallerIds.map((tc: any) => {
        const metrics = metricsMap.get(tc.teleform_user_id) || {};
        const shortInterview = shortInterviewMap.get(tc.teleform_user_id) || {};
        // const callReports = callReportsMap.get(tc.teleform_user_id) || {};

        return {
          caller_id: tc.teleform_user_id,
          caller_name: tc.name || '',
          caller_mobile_no: tc.mobile_number || '',
          telecalling_group_id: tc.telecalling_group_id || null,
          telecalling_group_name: tc.telecalling_group_name || '',
          number_of_dials: parseInt(metrics.number_of_dials) || 0,
          number_of_calls_connected: parseInt(metrics.number_of_calls_connected) || 0,
          talk_duration: this.formatDuration(parseInt(metrics.talk_duration_seconds) || 0),
          call_not_received_to_telecaller: parseInt(metrics.call_not_received_to_telecaller) || 0,
          ringing: parseInt(metrics.ringing) || 0,
          not_ringing: parseInt(metrics.not_ringing) || 0,
          switch_off: parseInt(metrics.switch_off) || 0,
          number_not_reachable: parseInt(metrics.number_not_reachable) || 0,
          number_does_not_exist: parseInt(metrics.number_does_not_exist) || 0,
          picked: parseInt(metrics.picked) || 0,
          did_not_picked: parseInt(metrics.did_not_picked) || 0,
          continue: parseInt(metrics.continue_status) || 0,
          refuse_to_respond: parseInt(metrics.refuse_to_respond) || 0,
          call_back_later: parseInt(metrics.call_back_later) || 0,
          successful: parseInt(metrics.successful) || 0,
          terminated: parseInt(metrics.terminated_count) || 0,
          incompleted: parseInt(metrics.incompleted) || 0,
          ineligible: parseInt(metrics.ineligible) || 0,
          call_date: metrics.call_date,
          // less_than_180_sec: parseInt(callReports.less_than_180_sec) || 0,
          // greater_than_180_sec: parseInt(callReports.greater_than_180_sec) || 0,
          less_than_180_sec: 0,
          greater_than_180_sec: 0,
          pass: parseInt(metrics.pass) || 0,
          under_qc: parseInt(metrics.under_qc) || 0,
          qc_rejected: parseInt(metrics.qc_rejected) || 0,
          short_interview: parseInt(shortInterview.short_interview) || 0,
        };
      });

      logger.info('Telecaller summary list retrieved successfully', {
        count: data.length,
        total,
        page,
        filters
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
      logger.error('Error fetching telecaller summary list', { filters, error });
      throw error;
    }
  }
}

