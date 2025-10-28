import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import { ICatiDashboardMetrics } from '@/interfaces/cati-dashboard.interfaces';
import { logger } from '@/utils/logger';

export class CatiDashboardRepository {
  private readonly TABLE_NAME = 'cati_survey_calling_interview';
  private readonly CALL_REPORTS_TABLE = 'call_reports';

  /**
   * Get dashboard metrics with filters
   */
  async getTodayMetrics(
    teleformUserId?: number,
    acCode?: number,
    date?: string,
    startDate?: string,
    endDate?: string
  ): Promise<ICatiDashboardMetrics> {
    logger.debug('Fetching CATI dashboard metrics', { teleformUserId, acCode, date, startDate, endDate });

    try {
      const conditions: string[] = [];
      const params: any[] = [];

      // Filter by teleform_user_id
      if (teleformUserId !== undefined) {
        conditions.push('teleform_user_id = ?');
        params.push(teleformUserId);
      }

      // Filter by ac_code
      if (acCode !== undefined) {
        conditions.push('ac_code = ?');
        params.push(acCode);
      }

      // Date filtering - only apply if date filters are provided
      if (date) {
        conditions.push('DATE(call_date) = ?');
        params.push(date);
      } else if (startDate && endDate) {
        conditions.push('DATE(call_date) BETWEEN ? AND ?');
        params.push(startDate, endDate);
      } else if (startDate) {
        conditions.push('DATE(call_date) >= ?');
        params.push(startDate);
      } else if (endDate) {
        conditions.push('DATE(call_date) <= ?');
        params.push(endDate);
      }
      // No default date filter - show all data if no date filter provided

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Main query for cati_survey_calling_interview metrics
      const mainQuery = `
        SELECT 
          COUNT(DISTINCT teleform_user_id) as total_callers,
          DATEDIFF(CURDATE(), MIN(DATE(call_date))) + 1 as days_till_now,
          SUM(CASE WHEN status > 0 THEN 1 ELSE 0 END) as number_of_dials,
          SUM(CASE WHEN call_ring_status = 2 THEN 1 ELSE 0 END) as caller_did_not_pick,
          SUM(CASE WHEN call_not_ring = 3 THEN 1 ELSE 0 END) as number_does_not_exist,
          SUM(CASE WHEN call_ring_status = 2 THEN 1 ELSE 0 END) as respondent_did_not_pick,
          SUM(CASE WHEN call_ring_status = 1 THEN 1 ELSE 0 END) as respondent_picked_call,
          SUM(CASE WHEN q_call_status = 5 THEN 1 ELSE 0 END) as picked_and_refused,
          SUM(CASE WHEN status > 0 THEN 1 ELSE 0 END) as total_number_exhausted,
          SUM(CASE WHEN call_not_ring = 1 THEN 1 ELSE 0 END) as switched_off,
          SUM(CASE WHEN call_ring_status = 1 THEN 1 ELSE 0 END) as picked_up,
          SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as completed_interview,
          SEC_TO_TIME(COALESCE(SUM(form_duration_seconds), 0)) as form_duration,
          SUM(CASE WHEN status=4 AND q_call_status=1 THEN 1 ELSE 0 END) as incomplete_interview,
          SUM(CASE WHEN status = 2 AND q_call_status = 1 AND consent = 1 AND resp_registered_voter = 1 THEN 1 ELSE 0 END) as successful_interview,
          SUM(CASE WHEN call_ring_status = 1 AND q_call_status = 0 THEN 1 ELSE 0 END) as ringing_no_response,
          SUM(CASE WHEN call_not_ring = 2 THEN 1 ELSE 0 END) as number_not_reachable
        FROM ${this.TABLE_NAME}
        ${whereClause}
      `;

      const mainResult = await executeCatiQueryOne<any>(mainQuery, params);

      // Build date condition for call_reports queries
      let callReportsDateCondition = '1=1'; // Show all data by default
      const callReportsParams: any[] = [];

      if (date) {
        callReportsDateCondition = 'DATE(ivr_start_time) = ?';
        callReportsParams.push(date);
      } else if (startDate && endDate) {
        callReportsDateCondition = 'DATE(ivr_start_time) BETWEEN ? AND ?';
        callReportsParams.push(startDate, endDate);
      } else if (startDate) {
        callReportsDateCondition = 'DATE(ivr_start_time) >= ?';
        callReportsParams.push(startDate);
      } else if (endDate) {
        callReportsDateCondition = 'DATE(ivr_start_time) <= ?';
        callReportsParams.push(endDate);
      }

      // Get IVR duration from call_reports
      const ivrDurationQuery = `
        SELECT 
          SEC_TO_TIME(COALESCE(SUM(ivr_duration), 0)) as total_ivr_duration
        FROM ${this.CALL_REPORTS_TABLE}
        WHERE ${callReportsDateCondition}
      `;
      const ivrResult = await executeCatiQueryOne<{ total_ivr_duration: string }>(ivrDurationQuery, callReportsParams);

      // Get talk duration from call_reports
      const talkDurationQuery = `
        SELECT 
          SEC_TO_TIME(COALESCE(SUM(talk_duration), 0)) as total_talk_duration
        FROM ${this.CALL_REPORTS_TABLE}
        WHERE ${callReportsDateCondition}
      `;
      const talkResult = await executeCatiQueryOne<{ total_talk_duration: string }>(talkDurationQuery, callReportsParams);

      // Get picked and call continue (talk_duration > 180 from call_reports)
      const pickedContinueQuery = `
        SELECT COUNT(id) as picked_and_call_continue
        FROM ${this.CALL_REPORTS_TABLE}
        WHERE talk_duration > 180 
          AND ${callReportsDateCondition}
      `;
      const pickedContinueResult = await executeCatiQueryOne<{ picked_and_call_continue: number }>(pickedContinueQuery, callReportsParams);

      // Get rejected (talk_duration < 180 from call_reports)
      const rejectedQuery = `
        SELECT COUNT(id) as rejected
        FROM ${this.CALL_REPORTS_TABLE}
        WHERE talk_duration < 180 
          AND ${callReportsDateCondition}
      `;
      const rejectedResult = await executeCatiQueryOne<{ rejected: number }>(rejectedQuery, callReportsParams);

      const metrics: ICatiDashboardMetrics = {
        total_callers: parseInt(mainResult?.total_callers) || 0,
        days_till_now: parseInt(mainResult?.days_till_now) || 0,
        number_of_dials: parseInt(mainResult?.number_of_dials) || 0,
        total_ivr_duration: ivrResult?.total_ivr_duration || '00:00:00',
        caller_did_not_pick: parseInt(mainResult?.caller_did_not_pick) || 0,
        total_talk_duration: talkResult?.total_talk_duration || '00:00:00',
        number_does_not_exist: parseInt(mainResult?.number_does_not_exist) || 0,
        respondent_did_not_pick: parseInt(mainResult?.respondent_did_not_pick) || 0,
        respondent_picked_call: parseInt(mainResult?.respondent_picked_call) || 0,
        picked_and_refused: parseInt(mainResult?.picked_and_refused) || 0,
        total_number_exhausted: parseInt(mainResult?.total_number_exhausted) || 0,
        picked_and_call_continue: pickedContinueResult?.picked_and_call_continue || 0,
        switched_off: parseInt(mainResult?.switched_off) || 0,
        picked_up: parseInt(mainResult?.picked_up) || 0,
        completed_interview: parseInt(mainResult?.completed_interview) || 0,
        incomplete_interview: parseInt(mainResult?.incomplete_interview) || 0,
        successful_interview: parseInt(mainResult?.successful_interview) || 0,
        ringing_no_response: parseInt(mainResult?.ringing_no_response) || 0,
        rejected: rejectedResult?.rejected || 0,
        number_not_reachable: parseInt(mainResult?.number_not_reachable) || 0,
        total_form_duration: mainResult?.form_duration || '00:00:00',
      };

      logger.debug('Today\'s dashboard metrics calculated successfully', {
        total_callers: metrics.total_callers,
        number_of_dials: metrics.number_of_dials
      });

      return metrics;
    } catch (error) {
      logger.error('Error fetching today\'s dashboard metrics', { error });
      throw error;
    }
  }
}

