import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import { ICatiDashboardMetrics } from '@/interfaces/cati-dashboard.interfaces';
import { logger } from '@/utils/logger';

export class CatiDashboardRepository {
  private readonly TABLE_NAME = 'cati_survey_calling_interview';
  private readonly CALL_REPORTS_TABLE = 'call_reports';

  /**
   * Get today's dashboard metrics
   */
  async getTodayMetrics(): Promise<ICatiDashboardMetrics> {
    logger.debug('Fetching today\'s CATI dashboard metrics');

    try {
      // Main query for cati_survey_calling_interview metrics (today's data based on updated_at)
      const mainQuery = `
        SELECT 
          COUNT(DISTINCT teleform_user_id) as total_callers,
          DATEDIFF(CURDATE(), MIN(DATE(FROM_UNIXTIME(updated_at)))) + 1 as days_till_now,
          SUM(CASE WHEN status > 1 THEN 1 ELSE 0 END) as number_of_dials,
          SUM(CASE WHEN call_ring_status = 2 THEN 1 ELSE 0 END) as caller_did_not_pick,
          SUM(CASE WHEN call_not_ring = 3 THEN 1 ELSE 0 END) as number_does_not_exist,
          SUM(CASE WHEN call_ring_status = 2 THEN 1 ELSE 0 END) as respondent_did_not_pick,
          SUM(CASE WHEN call_ring_status = 1 THEN 1 ELSE 0 END) as respondent_picked_call,
          SUM(CASE WHEN q_call_status = 5 THEN 1 ELSE 0 END) as picked_and_refused,
          SUM(CASE WHEN status > 1 THEN 1 ELSE 0 END) as total_number_exhausted
        FROM ${this.TABLE_NAME}
        WHERE DATE(FROM_UNIXTIME(updated_at)) = CURDATE()
      `;

      const mainResult = await executeCatiQueryOne<any>(mainQuery, []);

      // Get IVR duration from call_reports (sum for today)
      const ivrDurationQuery = `
        SELECT 
          SEC_TO_TIME(COALESCE(SUM(ivr_duration), 0)) as total_ivr_duration
        FROM ${this.CALL_REPORTS_TABLE}
        WHERE DATE(FROM_UNIXTIME(created_at)) = CURDATE()
      `;
      const ivrResult = await executeCatiQueryOne<{ total_ivr_duration: string }>(ivrDurationQuery, []);

      // Get talk duration from call_reports (sum for today)
      const talkDurationQuery = `
        SELECT 
          SEC_TO_TIME(COALESCE(SUM(talk_duration), 0)) as total_talk_duration
        FROM ${this.CALL_REPORTS_TABLE}
        WHERE DATE(FROM_UNIXTIME(created_at)) = CURDATE()
      `;
      const talkResult = await executeCatiQueryOne<{ total_talk_duration: string }>(talkDurationQuery, []);

      // Get picked and call continue (talk_duration > 180 from call_reports today)
      const pickedContinueQuery = `
        SELECT COUNT(id) as picked_and_call_continue
        FROM ${this.CALL_REPORTS_TABLE}
        WHERE talk_duration > 180 
          AND DATE(FROM_UNIXTIME(created_at)) = CURDATE()
      `;
      const pickedContinueResult = await executeCatiQueryOne<{ picked_and_call_continue: number }>(pickedContinueQuery, []);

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
        picked_and_call_continue: pickedContinueResult?.picked_and_call_continue || 0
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

