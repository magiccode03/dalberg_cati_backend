import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ITelecallerPerformanceMetrics,
  IDaywisePerformanceMetrics,
  ITelecallerPerformanceFilters
} from '@/interfaces/telecaller-performance.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerPerformanceRepository {
  private readonly TABLE_NAME = 'cati_survey_calling_interview';

  /**
   * Build WHERE clause from filters
   * Uses updated_at for date filtering (for status > 1 records)
   */
  private buildWhereClause(filters: ITelecallerPerformanceFilters): { clause: string; params: any[] } {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.teleform_user_id) {
      conditions.push('teleform_user_id = ?');
      params.push(filters.teleform_user_id);
    }

    if (filters.ac_code) {
      conditions.push('ac_code = ?');
      params.push(filters.ac_code);
    }

    // Date filtering based on updated_at for status > 1 records
    if (filters.filter === 'today') {
      conditions.push('DATE(FROM_UNIXTIME(updated_at)) = CURDATE()');
      conditions.push('status > 1');
    } else if (filters.filter === 'week') {
      conditions.push('DATE(FROM_UNIXTIME(updated_at)) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)');
      conditions.push('status > 1');
    } else if (filters.date) {
      conditions.push('DATE(FROM_UNIXTIME(updated_at)) = ?');
      conditions.push('status > 1');
      params.push(filters.date);
    } else if (filters.start_date && filters.end_date) {
      conditions.push('DATE(FROM_UNIXTIME(updated_at)) BETWEEN ? AND ?');
      conditions.push('status > 1');
      params.push(filters.start_date, filters.end_date);
    } else if (filters.start_date) {
      conditions.push('DATE(FROM_UNIXTIME(updated_at)) >= ?');
      conditions.push('status > 1');
      params.push(filters.start_date);
    } else if (filters.end_date) {
      conditions.push('DATE(FROM_UNIXTIME(updated_at)) <= ?');
      conditions.push('status > 1');
      params.push(filters.end_date);
    }

    const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { clause, params };
  }

  /**
   * Get overall performance metrics
   */
  async getOverallPerformance(filters: ITelecallerPerformanceFilters = {}): Promise<ITelecallerPerformanceMetrics> {
    logger.debug('Fetching overall telecaller performance metrics', { filters });

    try {
      const { clause, params } = this.buildWhereClause(filters);

      const query = `
        SELECT 
          COUNT(DISTINCT teleform_user_id) as total_callers,
          SUM(CASE WHEN call_received = 0 THEN 1 ELSE 0 END) as caller_did_not_pick,
          COALESCE(DATEDIFF(NOW(), MIN(call_date)), 0) + 1 as days_till_now,
          SEC_TO_TIME(COALESCE(SUM(
            CASE 
              WHEN call_received = 1 AND final_submit = 0 AND endtime IS NOT NULL AND starttime IS NOT NULL 
              THEN endtime - starttime 
              ELSE 0 
            END
          ), 0)) as total_ivr_duration,
          SEC_TO_TIME(COALESCE(SUM(
            CASE WHEN final_submit = 1 THEN form_duration_seconds ELSE 0 END
          ), 0)) as total_talk_duration,
          SUM(CASE WHEN status > 0 THEN 1 ELSE 0 END) as number_of_dials,
          SUM(CASE WHEN q_call_status = 0 THEN 1 ELSE 0 END) as call_not_received,
          SUM(CASE WHEN call_ring_status = 1 THEN 1 ELSE 0 END) as ringing,
          SUM(CASE WHEN call_not_ring = 1 THEN 1 ELSE 0 END) as not_ringing,
          SUM(CASE WHEN (q_call_status = 0 OR q_call_status IS NULL) THEN 1 ELSE 0 END) as no_response,
          SUM(CASE WHEN call_not_ring = 1 AND q_call_status = 1 THEN 1 ELSE 0 END) as switch_off,
          SUM(CASE WHEN call_not_ring = 2 THEN 1 ELSE 0 END) as number_not_reachable,
          SUM(CASE WHEN call_not_ring = 1 AND q_call_status = 3 THEN 1 ELSE 0 END) as number_does_not_exist,
          SUM(CASE WHEN call_not_ring = 1 AND q_call_status = 0 THEN 1 ELSE 0 END) as not_ringing_no_response,
          SUM(CASE WHEN call_ring_status = 1 AND call_received = 1 THEN 1 ELSE 0 END) as picked,
          SUM(CASE WHEN number_status = 3 THEN 1 ELSE 0 END) as did_not_picked,
          SUM(CASE WHEN call_not_ring = 1 THEN 1 ELSE 0 END) as switched_off,
          SUM(CASE WHEN call_ring_status = 2 THEN 1 ELSE 0 END) as ringing_no_response,
          SUM(CASE WHEN call_ring_status = 1 THEN 1 ELSE 0 END) as picked_up,
          SUM(CASE WHEN q_call_status = 3 and consent = 2 THEN 1 ELSE 0 END) as picked_and_refused,
          SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as completed_interview,
          SUM(CASE WHEN status > 2 THEN 1 ELSE 0 END) as incomplete_interview,
          SUM(CASE WHEN call_received = 1 AND final_submit = 1 THEN 1 ELSE 0 END) as call_continue,
          SUM(CASE WHEN call_received = 1 AND q_call_status = 5 THEN 1 ELSE 0 END) as wrong_number,
          SUM(CASE WHEN call_received = 1 AND q_call_status = 6 THEN 1 ELSE 0 END) as reschedule_call,
          SUM(CASE WHEN call_received = 1 AND final_submit = 0 THEN 1 ELSE 0 END) as picked_no_response,
          SUM(CASE WHEN number_status = 0 THEN 1 ELSE 0 END) as number_exhausted,
          SUM(CASE WHEN call_received = 1 AND final_submit = 0 THEN 1 ELSE 0 END) as incomplete_interview,
          SUM(CASE WHEN q_call_status = 7 THEN 1 ELSE 0 END) as reject_interview,
          SUM(CASE WHEN q_call_status > 0 THEN 1 ELSE 0 END) as call_connected,
          SUM(CASE WHEN status = 2 AND q_call_status = 1 and consent = 1 and resp_registered_voter = 1 THEN 1 ELSE 0 END) as successful_interview
        FROM ${this.TABLE_NAME}
        ${clause}
      `;

      const result = await executeCatiQueryOne<any>(query, params);

      

      if (!result) {
        return this.getDefaultMetrics();
      }

      const metrics: ITelecallerPerformanceMetrics = {
        total_callers: parseInt(result.total_callers) || 0,
        number_of_dials: parseInt(result.number_of_dials) || 0,
        caller_did_not_pick: parseInt(result.caller_did_not_pick) || 0,
        days_till_now: parseInt(result.days_till_now) || 0,
        total_ivr_duration: result.total_ivr_duration || '00:00:00',
        total_talk_duration: result.total_talk_duration || '00:00:00',
        call_connected: parseInt(result.call_connected) || 0,
        call_not_received: parseInt(result.call_not_received) || 0,
        ringing: parseInt(result.ringing) || 0,
        not_ringing: parseInt(result.not_ringing) || 0,
        no_response: parseInt(result.no_response) || 0,
        switch_off: parseInt(result.switch_off) || 0,
        number_not_reachable: parseInt(result.number_not_reachable) || 0,
        number_does_not_exist: parseInt(result.number_does_not_exist) || 0,
        not_ringing_no_response: parseInt(result.not_ringing_no_response) || 0,
        picked: parseInt(result.picked) || 0,
        did_not_picked: parseInt(result.did_not_picked) || 0,
        ringing_no_response: parseInt(result.ringing_no_response) || 0,
        call_continue: parseInt(result.call_continue) || 0,
        wrong_number: parseInt(result.wrong_number) || 0,
        reschedule_call: parseInt(result.reschedule_call) || 0,
        picked_no_response: parseInt(result.picked_no_response) || 0,
        switched_off: parseInt(result.switched_off) || 0,
        picked_up: parseInt(result.picked_up) || 0,
        picked_and_refused: parseInt(result.picked_and_refused) || 0,
        completed_interview: parseInt(result.completed_interview) || 0,
        number_exhausted: parseInt(result.number_exhausted) || 0,
        successful_interview: parseInt(result.successful_interview) || 0,
        incomplete_interview: parseInt(result.incomplete_interview) || 0,
        reject_interview: parseInt(result.reject_interview) || 0
      };

      logger.debug('Overall performance metrics calculated successfully', {
        total_callers: metrics.total_callers,
        successful_interview: metrics.successful_interview
      });

      return metrics;
    } catch (error) {
      logger.error('Error fetching overall performance metrics', { filters, error });
      throw error;
    }
  }

  /**
   * Get day-wise performance metrics
   */
  async getDaywisePerformance(filters: ITelecallerPerformanceFilters = {}): Promise<IDaywisePerformanceMetrics[]> {
    logger.debug('Fetching day-wise telecaller performance metrics', { filters });

    try {
      const { clause, params } = this.buildWhereClause(filters);
      
      // Determine date range
      const days = filters.days || 7;

      const query = `
        SELECT 
          DATE(call_date) as date,
          COUNT(DISTINCT teleform_user_id) as total_callers,
          COALESCE(SUM(status), 0) as number_of_dials,
          SUM(CASE WHEN call_received = 0 THEN 1 ELSE 0 END) as caller_did_not_pick,
          1 as days_till_now,
          SEC_TO_TIME(COALESCE(SUM(
            CASE 
              WHEN call_received = 1 AND final_submit = 0 AND endtime IS NOT NULL AND starttime IS NOT NULL 
              THEN endtime - starttime 
              ELSE 0 
            END
          ), 0)) as total_ivr_duration,
          SEC_TO_TIME(COALESCE(SUM(
            CASE WHEN final_submit = 1 THEN form_duration_seconds ELSE 0 END
          ), 0)) as total_talk_duration,
          SUM(CASE WHEN q_call_status > 0 THEN 1 ELSE 0 END) as call_connected,
          SUM(CASE WHEN call_received = 0 THEN 1 ELSE 0 END) as call_not_received,
          SUM(CASE WHEN call_ring_status = 1 THEN 1 ELSE 0 END) as ringing,
          SUM(CASE WHEN call_not_ring = 1 THEN 1 ELSE 0 END) as not_ringing,
          SUM(CASE WHEN q_call_status = 0 THEN 1 ELSE 0 END) as no_response,
          SUM(CASE WHEN call_not_ring = 1 AND q_call_status = 1 THEN 1 ELSE 0 END) as switch_off,
          SUM(CASE WHEN call_not_ring = 1 AND q_call_status = 2 THEN 1 ELSE 0 END) as number_not_reachable,
          SUM(CASE WHEN call_not_ring = 1 AND q_call_status = 3 THEN 1 ELSE 0 END) as number_does_not_exist,
          SUM(CASE WHEN call_not_ring = 1 AND q_call_status = 0 THEN 1 ELSE 0 END) as not_ringing_no_response,
          SUM(CASE WHEN call_ring_status = 1 AND call_received = 1 THEN 1 ELSE 0 END) as picked,
          SUM(CASE WHEN call_ring_status = 1 AND call_received = 0 THEN 1 ELSE 0 END) as did_not_picked,
          SUM(CASE WHEN call_ring_status = 1 AND q_call_status = 0 THEN 1 ELSE 0 END) as ringing_no_response,
          SUM(CASE WHEN call_received = 1 AND final_submit = 1 THEN 1 ELSE 0 END) as call_continue,
          SUM(CASE WHEN call_received = 1 AND q_call_status = 5 THEN 1 ELSE 0 END) as wrong_number,
          SUM(CASE WHEN call_received = 1 AND q_call_status = 6 THEN 1 ELSE 0 END) as reschedule_call,
          SUM(CASE WHEN call_received = 1 AND final_submit = 0 THEN 1 ELSE 0 END) as picked_no_response,
          SUM(CASE WHEN call_not_ring = 1 THEN 1 ELSE 0 END) as switched_off,
          SUM(CASE WHEN call_ring_status = 1 THEN 1 ELSE 0 END) as picked_up,
          SUM(CASE WHEN q_call_status = 3 and consent = 2 THEN 1 ELSE 0 END) as picked_and_refused,
          SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as completed_interview,
          SUM(CASE WHEN number_status = 0 THEN 1 ELSE 0 END) as number_exhausted,
          SUM(CASE WHEN status = 2 AND q_call_status = 1 and consent = 1 and resp_registered_voter = 1 THEN 1 ELSE 0 END) as successful_interview,
          SUM(CASE WHEN call_received = 1 AND final_submit = 0 THEN 1 ELSE 0 END) as incomplete_interview,
          SUM(CASE WHEN q_call_status = 7 THEN 1 ELSE 0 END) as reject_interview
        FROM ${this.TABLE_NAME}
        ${clause}
        ${clause ? 'AND' : 'WHERE'} call_date IS NOT NULL 
          AND call_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
        GROUP BY DATE(call_date)
        ORDER BY date DESC
        LIMIT ${days}
      `;

      const results = await executeCatiQuery<any>(query, params);

      const daywiseMetrics: IDaywisePerformanceMetrics[] = results.map((row: any) => ({
        date: row.date,
        metrics: {
          total_callers: parseInt(row.total_callers) || 0,
          number_of_dials: parseInt(row.number_of_dials) || 0,
          caller_did_not_pick: parseInt(row.caller_did_not_pick) || 0,
          days_till_now: 1,
          total_ivr_duration: row.total_ivr_duration || '00:00:00',
          total_talk_duration: row.total_talk_duration || '00:00:00',
          call_connected: parseInt(row.call_connected) || 0,
          call_not_received: parseInt(row.call_not_received) || 0,
          ringing: parseInt(row.ringing) || 0,
          not_ringing: parseInt(row.not_ringing) || 0,
          no_response: parseInt(row.no_response) || 0,
          switch_off: parseInt(row.switch_off) || 0,
          number_not_reachable: parseInt(row.number_not_reachable) || 0,
          number_does_not_exist: parseInt(row.number_does_not_exist) || 0,
          not_ringing_no_response: parseInt(row.not_ringing_no_response) || 0,
          picked: parseInt(row.picked) || 0,
          did_not_picked: parseInt(row.did_not_picked) || 0,
          ringing_no_response: parseInt(row.ringing_no_response) || 0,
          call_continue: parseInt(row.call_continue) || 0,
          wrong_number: parseInt(row.wrong_number) || 0,
          reschedule_call: parseInt(row.reschedule_call) || 0,
          picked_no_response: parseInt(row.picked_no_response) || 0,
          switched_off: parseInt(row.switched_off) || 0,
          picked_up: parseInt(row.picked_up) || 0,
          picked_and_refused: parseInt(row.picked_and_refused) || 0,
          completed_interview: parseInt(row.completed_interview) || 0,
          number_exhausted: parseInt(row.number_exhausted) || 0,
          successful_interview: parseInt(row.successful_interview) || 0,
          incomplete_interview: parseInt(row.incomplete_interview) || 0,
          reject_interview: parseInt(row.reject_interview) || 0
        }
      }));

      logger.debug('Day-wise performance metrics calculated successfully', {
        days: daywiseMetrics.length
      });

      return daywiseMetrics;
    } catch (error) {
      logger.error('Error fetching day-wise performance metrics', { filters, error });
      throw error;
    }
  }

  /**
   * Get default metrics (all zeros)
   */
  private getDefaultMetrics(): ITelecallerPerformanceMetrics {
    return {
      total_callers: 0,
      number_of_dials: 0,
      caller_did_not_pick: 0,
      days_till_now: 0,
      total_ivr_duration: '00:00:00',
      total_talk_duration: '00:00:00',
      call_connected: 0,
      call_not_received: 0,
      ringing: 0,
      not_ringing: 0,
      no_response: 0,
      switch_off: 0,
      number_not_reachable: 0,
      number_does_not_exist: 0,
      not_ringing_no_response: 0,
      picked: 0,
      did_not_picked: 0,
      ringing_no_response: 0,
      call_continue: 0,
      wrong_number: 0,
      reschedule_call: 0,
      picked_no_response: 0,
      switched_off: 0,
      picked_up: 0,
      picked_and_refused: 0,
      completed_interview: 0,
      number_exhausted: 0,
      successful_interview: 0,
      incomplete_interview: 0,
      reject_interview: 0
    };
  }
}

