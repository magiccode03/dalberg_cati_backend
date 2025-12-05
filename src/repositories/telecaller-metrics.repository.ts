import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ITelecallerMetrics,
  ITelecallerMetricsFilters,
  ITelecallerMetricsRepository
} from '@/interfaces/telecaller-metrics.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerMetricsRepository implements ITelecallerMetricsRepository {
  /**
   * Build WHERE clause from filters
   */
  private buildWhereClause(filters: ITelecallerMetricsFilters): {
    clause: string;
    params: any[];
    joinTeleformUser: boolean;
  } {
    const conditions: string[] = [];
    const params: any[] = [];
    let joinTeleformUser = false;

    if (filters.ac_code) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.teleform_user_id) {
      conditions.push('csci.teleform_user_id = ?');
      params.push(filters.teleform_user_id);
    }

    if (filters.telecalling_group_id) {
      joinTeleformUser = true;
      conditions.push('tu.telecalling_group_id = ?');
      params.push(filters.telecalling_group_id);
    }

    if (filters.status !== undefined) {
      joinTeleformUser = true;
      conditions.push('tu.status = ?');
        params.push(filters.status);
    }

    // Date filtering
    if (filters.date_from && filters.date_to) {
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
    return { clause, params, joinTeleformUser };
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
   * Get telecaller metrics
   */
  async getTelecallerMetrics(filters: ITelecallerMetricsFilters = {}, groupId?: number | null): Promise<ITelecallerMetrics> {
    logger.info('Fetching telecaller metrics', { filters, groupId });

    try {
      const { clause, params, joinTeleformUser } = this.buildWhereClause(filters);
      
      // Build group filter: if groupId is provided, filter by it
      let groupFilterClause = '';
      let groupFilterParams: any[] = [];
      if (groupId !== undefined && groupId !== null) {
        groupFilterClause = ' AND tu.telecalling_group_id = ?';
        groupFilterParams = [groupId];
      }
      
      const joinClause = joinTeleformUser || (groupId !== undefined && groupId !== null)
        ? 'INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id'
        : '';

      // Single comprehensive query to get all metrics
      const query = `
        SELECT 
          -- Number Status
          COUNT(CASE WHEN csci.number_status = 3 THEN 1 END) as call_not_received_to_telecaller,
          COUNT(CASE WHEN csci.number_status = 1 THEN 1 END) as ringing,
          COUNT(CASE WHEN csci.number_status = 2 THEN 1 END) as not_ringing,
          
          -- Call Not Ring Status
          COUNT(CASE WHEN csci.call_not_ring = 1 THEN 1 END) AS switch_off,
          COUNT(CASE WHEN csci.call_not_ring = 2 THEN 1 END) AS number_not_reachable,
          COUNT(CASE WHEN csci.call_not_ring = 3 THEN 1 END) AS number_does_not_exist,
          COUNT(CASE WHEN csci.call_not_ring > 0 AND csci.status = 4 THEN 1 END) AS call_not_ring_no_response,

          -- Call Ring Status
          COUNT(CASE WHEN csci.call_ring_status = 1 THEN 1 END) AS picked,
          COUNT(CASE WHEN csci.call_ring_status = 2 THEN 1 END) AS did_not_picked,
          COUNT(CASE WHEN csci.call_ring_status > 0 AND csci.status = 4 THEN 1 END) AS call_ring_no_response,

          
          -- Call Status
          COUNT(CASE WHEN csci.q_call_status = 1 THEN 1 END) as continue_status,
          COUNT(CASE WHEN csci.q_call_status = 3 THEN 1 END) as refuse_to_respond,
          COUNT(CASE WHEN csci.q_call_status = 4 THEN 1 END) as call_back_later,
          
          -- Status Metrics
          COUNT(CASE WHEN csci.status = 1 THEN 1 END) as tele_no_response,
          COUNT(CASE WHEN csci.status = 4 THEN 1 END) as partial_system,
          COUNT(CASE WHEN csci.status = 3 THEN 1 END) as partial_tele,
          COUNT(CASE WHEN csci.status = 2 THEN 1 END) as submitted,
          
          -- Caller Performance
          COUNT(DISTINCT CASE WHEN csci.status > 0 THEN csci.teleform_user_id END) as total_callers,
          COUNT(CASE WHEN csci.status > 0 THEN 1 END) as number_of_dials_attempted,
          COUNT(CASE WHEN csci.call_ring_status = 1 THEN 1 END) as number_of_calls_connected,
          COALESCE(SUM(CASE WHEN (csci.status = 2 OR csci.status = 3) THEN csci.form_duration_seconds ELSE 0 END), 0) as total_talk_duration_seconds,
          
          -- Interview Metrics
          COUNT(CASE WHEN csci.status = 2 AND csci.q_call_status=1 THEN 1 END) as successful,
          COUNT(CASE WHEN (csci.status = 6 OR csci.status = 7) AND csci.q_call_status=1 THEN 1 END) as terminated_count,
          COUNT(CASE WHEN csci.status = 4 AND csci.q_call_status=1 THEN 1 END) as incompleted,
          COUNT(CASE WHEN csci.status = 5 AND csci.q_call_status=1 THEN 1 END) as ineligible,

          -- Final Status Metrics
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.status = 2 THEN 1 END) as pass,
          COUNT(CASE WHEN (csci.qc_status = 3 OR csci.qc_status IS NULL) AND csci.status = 2 AND csci.q_call_status=1 AND cr.talk_duration > 60 THEN 1 END) as under_qc,
          COUNT(CASE WHEN csci.qc_status = 2 AND csci.status = 2 THEN 1 END) as qc_rejected,

          -- IVR Metrics from call_reports
          COUNT(CASE WHEN cr.id IS NOT NULL THEN 1 END) as ivr_total,
          COUNT(CASE WHEN cr.call_status = 7 THEN 1 END) as agent_unanswered,
          COUNT(CASE WHEN cr.call_status = 3 THEN 1 END) as both_answered,
          COUNT(CASE WHEN cr.call_status = 6 THEN 1 END) as cust_unans_agent_ans
          
          FROM cati_survey_calling_interview csci
          LEFT JOIN call_reports cr ON cr.call_id = csci.callid
          ${joinClause}
        ${clause}${groupFilterClause}
      `;

      logger.debug('Executing telecaller metrics query', { query, params });
      const result = await executeCatiQueryOne<any>(query, [...params, ...groupFilterParams]);

      if (!result) {
        throw new Error('No data returned from telecaller metrics query');
      }

      // Get short interview count (requires join with call_reports)
      const shortInterviewParams: any[] = [...params, ...groupFilterParams];

      const shortInterviewAdditionalCondition = `(
        (csci.call_date < '2025-11-07' AND cr.talk_duration <= 180)
        OR (csci.call_date >= '2025-11-07' AND cr.talk_duration <= 60)
      ) AND csci.status = 2 AND csci.q_call_status=1`;

      // short interview query optimization multiple where conditions
      const shortInterviewConditions: string[] = [];
      
      if (filters.ac_code) {
        shortInterviewConditions.push('csci.ac_code = ?');
      }
      if (filters.teleform_user_id) {
        shortInterviewConditions.push('csci.teleform_user_id = ?');
      }
      if (filters.telecalling_group_id) {
        shortInterviewConditions.push('tu.telecalling_group_id = ?');
      }
      if (filters.status !== undefined) {
        shortInterviewConditions.push('tu.status = ?');
      }
      if (filters.date_from && filters.date_to) {
        shortInterviewConditions.push('DATE(csci.call_date) BETWEEN ? AND ?');
      } else if (filters.date_from) {
        shortInterviewConditions.push('DATE(csci.call_date) >= ?');
      } else if (filters.date_to) {
        shortInterviewConditions.push('DATE(csci.call_date) <= ?');
      }
      
      // Add group filter if group user
      if (groupId !== undefined && groupId !== null) {
        shortInterviewConditions.push('tu.telecalling_group_id = ?');
      }
      
      // Add the short interview specific condition
      shortInterviewConditions.push(shortInterviewAdditionalCondition);
      
      const shortInterviewClause = shortInterviewConditions.length > 0 
        ? `WHERE ${shortInterviewConditions.join(' AND ')}`
        : '';

      const shortInterviewJoinClause = joinClause || (groupId !== undefined && groupId !== null
        ? 'INNER JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id'
        : '');

      const shortInterviewQuery = `
        SELECT COUNT(cr.id) as short_interview
        FROM cati_survey_calling_interview csci
        LEFT JOIN call_reports cr ON cr.call_id = csci.callid
        ${shortInterviewJoinClause}
        ${shortInterviewClause}
      `;
      const shortInterviewResult = await executeCatiQueryOne<{ short_interview: number }>(shortInterviewQuery, shortInterviewParams);

      // Format response
      const metrics: ITelecallerMetrics = {
        number_status: {
          call_not_received_to_telecaller: parseInt(result.call_not_received_to_telecaller) || 0,
          ringing: parseInt(result.ringing) || 0,
          not_ringing: parseInt(result.not_ringing) || 0,
        },
        call_not_ring_status: {
          switch_off: parseInt(result.switch_off) || 0,
          number_not_reachable: parseInt(result.number_not_reachable) || 0,
          number_does_not_exist: parseInt(result.number_does_not_exist) || 0,
          call_not_ring_no_response: parseInt(result.call_not_ring_no_response) || 0,
        },
        call_ring_status: {
          picked: parseInt(result.picked) || 0,
          did_not_picked: parseInt(result.did_not_picked) || 0,
          call_ring_no_response: parseInt(result.call_ring_no_response) || 0,
        },
        call_status: {
          continue: parseInt(result.continue_status) || 0,
          refuse_to_respond: parseInt(result.refuse_to_respond) || 0,
          call_back_later: parseInt(result.call_back_later) || 0,
        },
        status_metrics: {
          tele_no_response: parseInt(result.tele_no_response) || 0,
          partial_system: parseInt(result.partial_system) || 0,
          partial_tele: parseInt(result.partial_tele) || 0,
          submitted: parseInt(result.submitted) || 0,
        },
        caller_performance: {
          total_callers: parseInt(result.total_callers) || 0,
          number_of_dials_attempted: parseInt(result.number_of_dials_attempted) || 0,
          number_of_calls_connected: parseInt(result.number_of_calls_connected) || 0,
          total_talk_duration: this.formatDuration(parseInt(result.total_talk_duration_seconds) || 0),
        },
        interview_metrics: {
          successful: parseInt(result.successful) || 0,
          terminated: parseInt(result.terminated_count) || 0,
          incompleted: parseInt(result.incompleted) || 0,
          ineligible: parseInt(result.ineligible) || 0,
        },
        final_status: {
          pass: parseInt(result.pass) || 0,
          under_qc: parseInt(result.under_qc) || 0,
          qc_rejected: parseInt(result.qc_rejected) || 0,
          short_interview: shortInterviewResult?.short_interview || 0,
        },
        ivr_metrics: {
          total: parseInt(result.ivr_total) || 0,
          agent_unanswered: parseInt(result.agent_unanswered) || 0,
          both_answered: parseInt(result.both_answered) || 0,
          cust_unans_agent_ans: parseInt(result.cust_unans_agent_ans) || 0,
        },
      };

      logger.info('Telecaller metrics retrieved successfully', { 
        total_callers: metrics.caller_performance.total_callers,
        total_dials: metrics.caller_performance.number_of_dials_attempted,
        filters 
      });

      return metrics;
    } catch (error) {
      logger.error('Error fetching telecaller metrics', { filters, error });
      throw error;
    }
  }
}

