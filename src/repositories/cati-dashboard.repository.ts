import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import { ICatiDashboardMetrics } from '@/interfaces/cati-dashboard.interfaces';
import { logger } from '@/utils/logger';

export class CatiDashboardRepository {
  private readonly TABLE_NAME = 'cati_survey_calling_interview';
  private readonly CALL_REPORTS_TABLE = 'call_reports';
  private readonly CALLER_MASTER_DATA_TABLE = 'caller_master_data';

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
        conditions.push('csci.teleform_user_id = ?');
        params.push(teleformUserId);
      }

      // Filter by ac_code
      if (acCode !== undefined) {
        conditions.push('csci.ac_code = ?');
        params.push(acCode);
      }

      // Date filtering - only apply if date filters are provided
      if (date) {
        conditions.push('DATE(csci.call_date_time) = ?');
        params.push(date);
      } else if (startDate && endDate) {
        conditions.push('DATE(csci.call_date_time) BETWEEN ? AND ?');
        params.push(startDate, endDate);
      } else if (startDate) {
        conditions.push('DATE(csci.call_date_time) >= ?');
        params.push(startDate);
      } else if (endDate) {
        conditions.push('DATE(csci.call_date_time) <= ?');
        params.push(endDate);
      }
      // No default date filter - show all data if no date filter provided

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Main query for cati_survey_calling_interview metrics (filters via whereClause)
      const mainQuery = `
        SELECT 
          COUNT(DISTINCT csci.teleform_user_id) as total_callers,
          DATEDIFF(CURDATE(), MIN(DATE(csci.call_date_time))) + 1 as days_till_now,
          SUM(CASE WHEN csci.status > 0 THEN 1 ELSE 0 END) as number_of_dials,
          SUM(CASE WHEN csci.call_ring_status = 2 THEN 1 ELSE 0 END) as caller_did_not_pick,
          SUM(CASE WHEN csci.call_not_ring = 3 THEN 1 ELSE 0 END) as number_does_not_exist,
          SUM(CASE WHEN csci.call_ring_status = 2 THEN 1 ELSE 0 END) as respondent_did_not_pick,
          SUM(CASE WHEN csci.call_ring_status = 1 THEN 1 ELSE 0 END) as respondent_picked_call,
          SUM(CASE WHEN csci.q_call_status = 5 THEN 1 ELSE 0 END) as picked_and_refused,
          SUM(CASE WHEN csci.status > 0 THEN 1 ELSE 0 END) as total_number_exhausted,
          SUM(CASE WHEN csci.call_not_ring = 1 THEN 1 ELSE 0 END) as switched_off,
          SUM(CASE WHEN csci.call_ring_status = 1 THEN 1 ELSE 0 END) as picked_up,
          SUM(CASE WHEN csci.q_call_status = 1 THEN 1 ELSE 0 END) as picked_up_continue,
          COUNT(CASE WHEN csci.status = 2 and csci.q_call_status=1 THEN 1 END) as completed_interview,
          COUNT(CASE WHEN (csci.status = 6 OR csci.status = 7) and csci.q_call_status=1 THEN 1 END) as terminated_intervierw,
          COUNT(CASE WHEN csci.status = 4 AND csci.q_call_status=1 THEN 1 END) as incomplete_interview,
          COUNT(CASE WHEN csci.status = 5 AND csci.q_call_status=1 THEN 1 END) as ineligible_interview,
          SEC_TO_TIME(COALESCE(SUM(csci.form_duration_seconds), 0)) as form_duration,
          SUM(CASE WHEN csci.status = 2 AND csci.q_call_status = 1 AND csci.consent = 1 AND csci.resp_registered_voter = 1 THEN 1 ELSE 0 END) as successful_interview,
          SUM(CASE WHEN csci.call_ring_status = 1 AND csci.q_call_status = 0 THEN 1 ELSE 0 END) as ringing_no_response,
          SUM(CASE WHEN csci.call_not_ring = 2 THEN 1 ELSE 0 END) as number_not_reachable,
          SUM(CASE WHEN csci.qc_status = 1 AND csci.status = 2 THEN 1 ELSE 0 END) as pass,
          SUM(CASE WHEN (csci.qc_status = 3 OR csci.qc_status IS NULL) AND csci.status = 2 AND csci.q_call_status=1 AND cr.talk_duration > 60  THEN 1 ELSE 0 END) as under_qc,
          SUM(CASE WHEN csci.qc_status = 2 AND csci.status = 2 THEN 1 ELSE 0 END) as qc_rejected
        FROM ${this.TABLE_NAME} csci
        LEFT JOIN call_reports cr ON cr.call_id = csci.callid
        ${whereClause}
      `;

      const mainResult = await executeCatiQueryOne<any>(mainQuery, params);

      // Build WHERE + JOIN for call_reports queries so teleform_user_id/ac_code also apply
      let callReportsWhere = '1=1';
      const callReportsParams: any[] = [];

      if (date) {
        callReportsWhere = 'DATE(cr.ivr_start_time) = ?';
        callReportsParams.push(date);
      } else if (startDate && endDate) {
        callReportsWhere = 'DATE(cr.ivr_start_time) BETWEEN ? AND ?';
        callReportsParams.push(startDate, endDate);
      } else if (startDate) {
        callReportsWhere = 'DATE(cr.ivr_start_time) >= ?';
        callReportsParams.push(startDate);
      } else if (endDate) {
        callReportsWhere = 'DATE(cr.ivr_start_time) <= ?';
        callReportsParams.push(endDate);
      }

      // Apply teleform_user_id and ac_code filters via join with csci
      let callReportsJoin = '';
      const callReportsExtraConds: string[] = [];
      if (teleformUserId !== undefined) {
        callReportsJoin = `LEFT JOIN ${this.TABLE_NAME} csci ON csci.callid = cr.call_id`;
        callReportsExtraConds.push('csci.teleform_user_id = ?');
        callReportsParams.push(teleformUserId);
      }
      if (acCode !== undefined) {
        if (!callReportsJoin) callReportsJoin = `LEFT JOIN ${this.TABLE_NAME} csci ON csci.callid = cr.call_id`;
        callReportsExtraConds.push('csci.ac_code = ?');
        callReportsParams.push(acCode);
      }
      const callReportsFilter = [callReportsWhere, ...callReportsExtraConds].filter(Boolean).join(' AND ');

      // Get IVR duration from call_reports
      const ivrDurationQuery = `
        SELECT 
          SEC_TO_TIME(COALESCE(SUM(cr.ivr_duration), 0)) as total_ivr_duration
        FROM ${this.CALL_REPORTS_TABLE} cr
        ${callReportsJoin}
        WHERE ${callReportsFilter}
      `;

      const ivrResult = await executeCatiQueryOne<{ total_ivr_duration: string }>(ivrDurationQuery, callReportsParams);

      // Get talk duration from call_reports
      const talkDurationQuery = `
        SELECT 
          SEC_TO_TIME(COALESCE(SUM(cr.talk_duration), 0)) as total_talk_duration
        FROM ${this.CALL_REPORTS_TABLE} cr
        ${callReportsJoin}
        WHERE ${callReportsFilter}
      `;
      const talkResult = await executeCatiQueryOne<{ total_talk_duration: string }>(talkDurationQuery, callReportsParams);

      // Get picked and call continue (dynamic talk_duration based on call_date)
      // If call_date >= '2025-10-07': talk_duration > 180, else talk_duration > 60
      const pickedContinueJoin = callReportsJoin || `LEFT JOIN ${this.TABLE_NAME} csci ON csci.callid = cr.call_id`;
      const pickedContinueQuery = `
        SELECT COUNT(cr.id) as picked_and_call_continue
        FROM ${this.CALL_REPORTS_TABLE} cr
        ${pickedContinueJoin}
        WHERE (
          (csci.call_date < '2025-11-07' AND cr.talk_duration > 180)
          OR (csci.call_date >= '2025-11-07' AND cr.talk_duration > 60)
        )
          AND ${callReportsFilter}
      `;
      const pickedContinueResult = await executeCatiQueryOne<{ picked_and_call_continue: number }>(pickedContinueQuery, callReportsParams);

      // Get rejected (dynamic talk_duration based on call_date)
      // If call_date >= '2025-10-07': talk_duration < 180, else talk_duration < 60
      const rejectedJoin = callReportsJoin || `LEFT JOIN ${this.TABLE_NAME} csci ON csci.callid = cr.call_id`;
      const rejectedQuery = `
        SELECT COUNT(cr.id) as rejected
        FROM ${this.CALL_REPORTS_TABLE} cr
        ${rejectedJoin}
        WHERE (
          (csci.call_date < '2025-11-07' AND cr.talk_duration < 180)
          OR (csci.call_date >= '2025-11-07' AND cr.talk_duration < 60)
        )
          AND ${callReportsFilter}
      `;
      const rejectedResult = await executeCatiQueryOne<{ rejected: number }>(rejectedQuery, callReportsParams);

      // Get short interview (dynamic talk_duration based on call_date)
      // If call_date >= '2025-10-07': talk_duration <= 180, else talk_duration <= 60
      // Always join with cati_survey_calling_interview to check status
      const shortInterviewJoin = callReportsJoin || `LEFT JOIN ${this.TABLE_NAME} csci ON csci.callid = cr.call_id`;
      const shortInterviewQuery = `
        SELECT COUNT(cr.id) as short_interview
        FROM ${this.CALL_REPORTS_TABLE} cr
        ${shortInterviewJoin}
        WHERE (
          (csci.call_date < '2025-11-07' AND cr.talk_duration <= 180)
          OR (csci.call_date >= '2025-11-07' AND cr.talk_duration <= 60)
        )
          AND csci.status = 2
          AND ${callReportsFilter}
      `;
      const shortInterviewParams = [...callReportsParams];
      const shortInterviewResult = await executeCatiQueryOne<{ short_interview: number }>(shortInterviewQuery, shortInterviewParams);

      // Get total caller data and available caller data
      let callerDataWhere = '1=1';
      const callerDataParams: any[] = [];

      if (acCode !== undefined) {
        callerDataWhere = 'CAST(ac_code AS UNSIGNED) = ?';
        callerDataParams.push(acCode);
      }

      const totalCallerDataQuery = `
        SELECT COUNT(DISTINCT phone) as total_caller_data
        FROM ${this.CALLER_MASTER_DATA_TABLE}
        WHERE status IN (0, 1) AND ${callerDataWhere}
      `;
      const totalCallerDataResult = await executeCatiQueryOne<{ total_caller_data: number }>(totalCallerDataQuery, callerDataParams);

      const totalCallerAvailableQuery = `
        SELECT COUNT(DISTINCT phone) as total_caller_available
        FROM ${this.CALLER_MASTER_DATA_TABLE}
        WHERE status = 1 AND ${callerDataWhere}
      `;
      const totalCallerAvailableResult = await executeCatiQueryOne<{ total_caller_available: number }>(totalCallerAvailableQuery, callerDataParams);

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
        picked_and_call_continue: mainResult?.picked_up_continue || 0,
        switched_off: parseInt(mainResult?.switched_off) || 0,
        picked_up: parseInt(mainResult?.picked_up) || 0,
        completed_interview: parseInt(mainResult?.completed_interview) || 0,
        terminated_interview: parseInt(mainResult?.terminated_intervierw) || 0,
        incomplete_interview: parseInt(mainResult?.incomplete_interview) || 0,
        ineligible_interview: parseInt(mainResult?.ineligible_interview) || 0,
        ringing_no_response: parseInt(mainResult?.ringing_no_response) || 0,
        rejected: rejectedResult?.rejected || 0,
        number_not_reachable: parseInt(mainResult?.number_not_reachable) || 0,
        total_form_duration: mainResult?.form_duration || '00:00:00',
        pass: parseInt(mainResult?.pass) || 0,
        under_qc: parseInt(mainResult?.under_qc) || 0,
        qc_rejected: parseInt(mainResult?.qc_rejected) || 0,
        short_interview: shortInterviewResult?.short_interview || 0,
        total_caller_data: totalCallerDataResult?.total_caller_data || 0,
        total_caller_available: totalCallerAvailableResult?.total_caller_available || 0,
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

