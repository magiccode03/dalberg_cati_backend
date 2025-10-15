import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ICatiQcUserStatistics,
  ICatiQcUserAcStatisticsItem,
  ICatiQcUserStatisticsRepository
} from '@/interfaces/cati-qc-user-statistics.interfaces';
import { logger } from '@/utils/logger';

export class CatiQcUserStatisticsRepository implements ICatiQcUserStatisticsRepository {
  /**
   * Get QC user statistics
   */
  async getQcUserStatistics(teleformUserId: number): Promise<ICatiQcUserStatistics> {
    logger.info('Fetching CATI QC user statistics', { teleformUserId });

    try {
      // Step 1: Get overall statistics
      const overallQuery = `
        SELECT 
          COUNT(*) as total_assigned,
          COUNT(CASE WHEN qc_status = 1 AND consent = 1 AND thanks_future > 0 AND status = 2 THEN 1 END) as total_pass,
          COUNT(CASE WHEN qc_status = 2 THEN 1 END) as total_fail,
          COUNT(CASE WHEN qc_status = 3 THEN 1 END) as total_pending
        FROM cati_survey_calling_interview
        WHERE qc_teleform_user_id = ?
      `;

      const overallResult = await executeCatiQueryOne<any>(overallQuery, [teleformUserId]);

      // Step 2: Get AC-wise statistics
      const acWiseQuery = `
        SELECT 
          csci.ac_code,
          sma.ac_name,
          COUNT(*) as total_assigned,
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as total_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as total_fail,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as total_pending
        FROM cati_survey_calling_interview csci
        LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
        WHERE csci.qc_teleform_user_id = ?
        GROUP BY csci.ac_code, sma.ac_name
        ORDER BY csci.ac_code
      `;

      const acWiseResults = await executeCatiQuery<any>(acWiseQuery, [teleformUserId]);

      const acWiseStatistics: ICatiQcUserAcStatisticsItem[] = acWiseResults.map((row: any) => ({
        ac_code: parseInt(row.ac_code) || 0,
        ac_name: row.ac_name || '',
        total_assigned: parseInt(row.total_assigned) || 0,
        total_pass: parseInt(row.total_pass) || 0,
        total_fail: parseInt(row.total_fail) || 0,
        total_pending: parseInt(row.total_pending) || 0,
      }));

      const statistics: ICatiQcUserStatistics = {
        teleform_user_id: teleformUserId,
        total_assigned: parseInt(overallResult.total_assigned) || 0,
        total_pass: parseInt(overallResult.total_pass) || 0,
        total_fail: parseInt(overallResult.total_fail) || 0,
        total_pending: parseInt(overallResult.total_pending) || 0,
        ac_wise_statistics: acWiseStatistics,
      };

      logger.info('CATI QC user statistics retrieved successfully', { 
        teleformUserId,
        total_assigned: statistics.total_assigned,
        ac_count: acWiseStatistics.length
      });

      return statistics;
    } catch (error) {
      logger.error('Error fetching CATI QC user statistics', { teleformUserId, error });
      throw error;
    }
  }
}

