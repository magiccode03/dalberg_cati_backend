/**
 * CAPI Interview Download Repository
 * Database operations for downloading CAPI interview table data from wb_2025_capi database
 */

import { executeAnalyticsQuery } from '@/database/analytics';
import { logger } from '@/utils/logger';

export class CapiInterviewDownloadRepository {
  private readonly DATABASE_NAME = 'wb_2025_capi';
  private readonly TABLE_NAME = 'interview';

  /**
   * Get all CAPI interview records for download
   * Returns all records with specified columns
   */
  async getAllCapiInterviewsForDownload(): Promise<any[]> {
    try {
      logger.info('CapiInterviewDownloadRepository: Fetching all CAPI interview records for download');

      const query = `
        SELECT 
          server_id,
          submission_token,
          server_time,
          server_date,
          user_id,
          app_instance_id,
          sample_type,
          form_id,
          agency_id,
          interviewer_id,
          supervisor_id,
          interview_date,
          device_id,
          collect_device_id,
          total_duration,
          audio,
          audio_duration,
          start_time,
          end_time,
          district_code,
          region_code,
          pc_code,
          ac_code,
          ps_code,
          locality_type,
          agree,
          age,
          age_group,
          register_constituency,
          gender,
          religion,
          social_category,
          respondent_name,
          share_mobile_no,
          gps_lat,
          gps_lng,
          gps,
          gps_accuracy,
          status,
          status_reason_reject,
          qc,
          qc_id,
          qc_agency_id,
          audio_qc,
          audio_qc_date,
          audio_qc_status,
          audio_qc_complete_date,
          created_at,
          updated_at,
          audio_qc_rejection_level,
          audio_qc_assigned_date,
          qc_audio_status,
          qc_q2,
          qc_q3,
          qc_q4,
          qc_q5,
          qc_q6,
          qc_q7,
          qc_q8,
          qc_q9,
          gps_qc_assigned_date,
          gps_qc_complete_date
        FROM ${this.DATABASE_NAME}.${this.TABLE_NAME}
        ORDER BY server_id DESC
      `;

      const results = await executeAnalyticsQuery<any>(query);

      logger.info(`CapiInterviewDownloadRepository: Successfully fetched ${results.length} CAPI interview records`);
      return results;
    } catch (error) {
      logger.error('CapiInterviewDownloadRepository: Error fetching all CAPI interview records', { error });
      throw error;
    }
  }
}

