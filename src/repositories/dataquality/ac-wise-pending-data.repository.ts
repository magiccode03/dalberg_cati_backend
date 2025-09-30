/**
 * AC-wise Pending Data Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for AC-wise Pending Data functionality
 */

import { executeAnalyticsQuery } from '@/database/analytics';
import { 
  IACWisePendingDataRepository, 
  IACWisePendingDataResponse, 
  IACWisePendingDataFilters,
  IACWisePendingDataRecord
} from '@/interfaces/dataquality/ac-wise-pending-data.interfaces';
import { BaseRepository } from '@/repositories/base.repository';
import { logger } from '@/utils/logger';

export class ACWisePendingDataRepository extends BaseRepository implements IACWisePendingDataRepository {
  
  async getACWisePendingData(filters: IACWisePendingDataFilters): Promise<IACWisePendingDataResponse> {
    try {
      // As per MD file: No parameters needed, returns all ACs with pending interviews and their QC breakdowns
      // Complex SQL query with multiple subqueries as per MD file specification
      
      const mainQuery = `
        SELECT 
            ROW_NUMBER() OVER() AS 'sr_no',
            ac_name,
            ac_code,
            (SELECT COUNT(1) FROM interview 
             WHERE (status=40) 
               AND (ac_code=master_ac.ac_code) 
               AND ((audio_qc=1 OR tele_qc=1))) AS 'pending_interview',
            (SELECT COUNT(*) FROM interview 
             WHERE (status=40) 
               AND (audio_qc=1) 
               AND (ac_code=master_ac.ac_code)) AS 'pending_interview_audio',
            (SELECT COUNT(*) FROM interview 
             WHERE (status=40) 
               AND (tele_qc=1) 
               AND (ac_code=master_ac.ac_code)) AS 'pending_interview_tele',
            (SELECT COUNT(*) FROM interview 
             WHERE (status=70) 
               AND (qc_recheck_tele=1 OR qc_recheck_audio=1) 
               AND (ac_code=master_ac.ac_code)) AS 'pending_interview_rechecking'
        FROM master_ac 
        WHERE ac_code NOT IN (0,999) 
          AND ac_Code IN (
              SELECT DISTINCT ac_code 
              FROM interview 
              WHERE status IN (40,70)
          ) 
        ORDER BY ac_code ASC
      `;
      
      const results = await executeAnalyticsQuery<any>(mainQuery, []);
      
      if (results.length === 0) {
        // No ACs with pending interviews found, return empty result
        return {
          data: []
        };
      }

      // Transform the results to match the interface
      const acWisePendingDataRecords: IACWisePendingDataRecord[] = results.map((row: any) => ({
        sr_no: row.sr_no,
        ac_code: row.ac_code,
        ac_name: row.ac_name,
        pending_interview: row.pending_interview || 0,
        pending_interview_audio: row.pending_interview_audio || 0,
        pending_interview_tele: row.pending_interview_tele || 0,
        pending_interview_rechecking: row.pending_interview_rechecking || 0
      }));

      logger.info('ACWisePendingDataRepository: Successfully retrieved AC-wise pending data', {
        totalCount: acWisePendingDataRecords.length,
        returnedCount: acWisePendingDataRecords.length
      });

      return {
        data: acWisePendingDataRecords
      };

    } catch (error) {
      this.logError('getACWisePendingData', error);
      throw error;
    }
  }
}
