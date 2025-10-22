/**
 * Data Quality Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for data quality functionality
 */

import { 
  IDataQualityRepository,
  IDataQualityResponse,
  IDataQualitySummary,
  IACWiseProgress
} from '@/interfaces/dataquality/dataquality.interfaces';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { BaseRepository } from '../base.repository';

export class DataQualityRepository extends BaseRepository implements IDataQualityRepository {
  
  async getDataQuality(agencyFilter?: { condition: string; params: any[] }): Promise<IDataQualityResponse> {
    try {
      // Get AC sample size from survey_setting
      const acSampleQuery = `
        SELECT ac_sample 
        FROM survey_setting 
        WHERE id = 1
        LIMIT 1
      `;
      const acSampleResult = await executeAnalyticsQueryOne<{ ac_sample: number }>(acSampleQuery);
      const acSample = acSampleResult?.ac_sample || 200;

      // Get total AC count
      const acCountQuery = `
        SELECT COUNT(*) as ac_count
        FROM master_ac
        WHERE ac_code != 0 
          AND ac_code != 999
          AND (ac_closed = 0 OR ac_closed IS NULL)
      `;
      const acCountResult = await executeAnalyticsQueryOne<{ ac_count: number }>(acCountQuery);
      const acCount = acCountResult?.ac_count || 294;

      // Calculate total sample based on AC count and AC sample
      const totalSample = acSample * acCount;

      // Get sample achieved (numbers) - interviews with valid statuses
      const sampleAchievedQuery = `
        SELECT COUNT(*) as sample_achieved
        FROM interview 
        WHERE status IN (10,30,40,50,60,70,80)
          AND status != 0
          ${agencyFilter?.condition || ''}
      `;
      const sampleAchievedResult = await executeAnalyticsQueryOne<{ sample_achieved: number }>(
        sampleAchievedQuery, 
        agencyFilter?.params || []
      );
      const sampleAchieved = sampleAchievedResult?.sample_achieved || 0;

      // Calculate sample achieved percentage
      const sampleAchievedPercentage = totalSample > 0 ? Math.round((sampleAchieved * 100) / totalSample * 100) / 100 : 0;

      // Get ACs completed (achieved >= target)
      const acsCompletedQuery = `
        WITH ac_progress AS (
          SELECT 
            ma.ac_code,
            ma.ac_name,
            ma.agency_id,
            ${acSample} as target_sample,
            COUNT(i.server_id) as achieved_sample
          FROM master_ac ma
          LEFT JOIN interview i ON ma.ac_code = i.ac_code 
            AND i.status IN (10,30,40,50,60,70,80)
            ${agencyFilter?.condition ? `AND i.${agencyFilter.condition.replace('AND ', '').replace('agency_id', 'agency_id')}` : ''}
          WHERE ma.ac_code != 0 
            AND ma.ac_code != 999
            AND (ma.ac_closed = 0 OR ma.ac_closed IS NULL)
          GROUP BY ma.ac_code, ma.ac_name, ma.agency_id
        )
        SELECT COUNT(*) as completed_acs
        FROM ac_progress
        WHERE achieved_sample >= target_sample
      `;
      const acsCompletedResult = await executeAnalyticsQueryOne<{ completed_acs: number }>(
        acsCompletedQuery,
        agencyFilter?.params || []
      );
      const acsCompleted = acsCompletedResult?.completed_acs || 0;

      // Get ACs in progress (10 < achieved < target)
      const acsInProgressQuery = `
        WITH ac_progress AS (
          SELECT 
            ma.ac_code,
            ma.ac_name,
            ma.agency_id,
            ${acSample} as target_sample,
            COUNT(i.server_id) as achieved_sample
          FROM master_ac ma
          LEFT JOIN interview i ON ma.ac_code = i.ac_code 
            AND i.status IN (10,30,40,50,60,70,80)
            ${agencyFilter?.condition ? `AND i.${agencyFilter.condition.replace('AND ', '').replace('agency_id', 'agency_id')}` : ''}
          WHERE ma.ac_code != 0 
            AND ma.ac_code != 999
            AND (ma.ac_closed = 0 OR ma.ac_closed IS NULL)
          GROUP BY ma.ac_code, ma.ac_name, ma.agency_id
        )
        SELECT COUNT(*) as in_progress_acs
        FROM ac_progress
        WHERE achieved_sample > 10 
          AND achieved_sample < target_sample
      `;
      const acsInProgressResult = await executeAnalyticsQueryOne<{ in_progress_acs: number }>(
        acsInProgressQuery,
        agencyFilter?.params || []
      );
      const acsInProgress = acsInProgressResult?.in_progress_acs || 0;

      // Get ACs yet to be initiated (< 10 interviews)
      const acsYetToInitiateQuery = `
        WITH ac_progress AS (
          SELECT 
            ma.ac_code,
            ma.ac_name,
            ma.agency_id,
            COUNT(i.server_id) as achieved_sample
          FROM master_ac ma
          LEFT JOIN interview i ON ma.ac_code = i.ac_code 
            AND i.status IN (10,30,40,50,60,70,80)
            ${agencyFilter?.condition ? `AND i.${agencyFilter.condition.replace('AND ', '').replace('agency_id', 'agency_id')}` : ''}
          WHERE ma.ac_code != 0 
            AND ma.ac_code != 999
            AND (ma.ac_closed = 0 OR ma.ac_closed IS NULL)
          GROUP BY ma.ac_code, ma.ac_name, ma.agency_id
        )
        SELECT COUNT(*) as yet_to_initiate_acs
        FROM ac_progress
        WHERE achieved_sample < 10
      `;
      const acsYetToInitiateResult = await executeAnalyticsQueryOne<{ yet_to_initiate_acs: number }>(
        acsYetToInitiateQuery,
        agencyFilter?.params || []
      );
      const acsYetToInitiate = acsYetToInitiateResult?.yet_to_initiate_acs || 0;

      // Create summary
      const summary: IDataQualitySummary = {
        total_sample: totalSample,
        sample_achieved_numbers: sampleAchieved,
        sample_achieved_percentage: sampleAchievedPercentage,
        acs_completed: acsCompleted,
        acs_in_progress: acsInProgress,
        acs_yet_to_initiate: acsYetToInitiate
      };

      // Get AC-wise progress details
      const acWiseProgressQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.district_name,
          ${acSample} as target_sample,
          
          -- Valid interviews (status = 10)
          COALESCE(valid_data.valid_count, 0) as valid_interviews,
          
          -- Under QC interviews (status IN 30,40,50,60,70,80)
          COALESCE(underqc_data.underqc_count, 0) as under_qc_interviews,
          
          -- Total valid + under QC
          COALESCE(total_data.total_count, 0) as total_achieved,
          
          -- Rejected interviews (excluding auto-rejections)
          COALESCE(reject_data.reject_count, 0) as rejected_interviews,
          
          -- Total rejected interviews (all status = 20)
          COALESCE(total_reject_data.total_reject_count, 0) as reject,
          
          -- Auto-rejected interviews (status_reason_reject IN 21,22,50,24)
          COALESCE(auto_reject_data.auto_reject_count, 0) as reject_auto,
          
          -- Completion percentage
          CASE 
            WHEN ${acSample} > 0 AND COALESCE(total_data.total_count, 0) > 0
            THEN ROUND((COALESCE(total_data.total_count, 0) * 100.0) / ${acSample}, 1)
            ELSE 0
          END as completion_percentage

        FROM master_ac ma
        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(*) as valid_count
          FROM interview 
          WHERE status = 10
          ${agencyFilter?.condition || ''}
          GROUP BY ac_code
        ) valid_data ON ma.ac_code = valid_data.ac_code

        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(*) as underqc_count
          FROM interview 
          WHERE status IN (30,40,50,60,70,80)
          ${agencyFilter?.condition || ''}
          GROUP BY ac_code
        ) underqc_data ON ma.ac_code = underqc_data.ac_code

        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(*) as total_count
          FROM interview 
          WHERE status IN (10,30,40,50,60,70,80)
          ${agencyFilter?.condition || ''}
          GROUP BY ac_code
        ) total_data ON ma.ac_code = total_data.ac_code

        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(*) as reject_count
          FROM interview 
          WHERE status = 20
            AND status_reason_reject NOT IN (21,22,50,24)
          ${agencyFilter?.condition || ''}
          GROUP BY ac_code
        ) reject_data ON ma.ac_code = reject_data.ac_code

        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(*) as total_reject_count
          FROM interview 
          WHERE status = 20
          ${agencyFilter?.condition || ''}
          GROUP BY ac_code
        ) total_reject_data ON ma.ac_code = total_reject_data.ac_code

        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(*) as auto_reject_count
          FROM interview 
          WHERE status = 20
            AND status_reason_reject IN (21,22,50,24)
          ${agencyFilter?.condition || ''}
          GROUP BY ac_code
        ) auto_reject_data ON ma.ac_code = auto_reject_data.ac_code

        WHERE ma.ac_code != 0 
          AND ma.ac_code != 999
          AND (ma.ac_closed = 0 OR ma.ac_closed IS NULL)
        ORDER BY ma.ac_code ASC
      `;

      const acWiseResults = await executeAnalyticsQuery<any>(
        acWiseProgressQuery,
        [
          ...(agencyFilter?.params || []),
          ...(agencyFilter?.params || []),
          ...(agencyFilter?.params || []),
          ...(agencyFilter?.params || []),
          ...(agencyFilter?.params || []),
          ...(agencyFilter?.params || [])
        ]
      );

      // Process AC-wise data and determine status
      const acWiseProgress: IACWiseProgress[] = acWiseResults.map((row: any) => {
        const totalAchieved = row.total_achieved || 0;
        const targetSample = row.target_sample || acSample;
        
        let status: 'completed' | 'in_progress' | 'yet_to_initiate';
        if (totalAchieved >= targetSample) {
          status = 'completed';
        } else if (totalAchieved > 10) {
          status = 'in_progress';
        } else {
          status = 'yet_to_initiate';
        }

        return {
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          district_name: row.district_name || '',
          target_sample: targetSample,
          valid_interviews: row.valid_interviews || 0,
          under_qc_interviews: row.under_qc_interviews || 0,
          total_achieved: totalAchieved,
          rejected_interviews: row.rejected_interviews || 0,
          reject: row.reject || 0,
          reject_auto: row.reject_auto || 0,
          completion_percentage: row.completion_percentage || 0,
          status
        };
      });

      return {
        summary,
        ac_wise_progress: acWiseProgress
      };
    } catch (error) {
      this.logError('getDataQuality', error);
      throw error;
    }
  }
}
