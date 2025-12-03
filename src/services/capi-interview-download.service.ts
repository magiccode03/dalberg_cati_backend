/**
 * CAPI Interview Download Service
 * Service layer for downloading CAPI interview table data
 */

import { CapiInterviewDownloadRepository } from '@/repositories/capi-interview-download.repository';
import { logger } from '@/utils/logger';
import { createObjectCsvStringifier } from 'csv-writer';

export class CapiInterviewDownloadService {
  private repository: CapiInterviewDownloadRepository;

  constructor() {
    this.repository = new CapiInterviewDownloadRepository();
  }

  /**
   * Generate CSV content from CAPI interview data
   */
  private generateCSVContent(interviews: any[]): string {
    if (interviews.length === 0) {
      return '';
    }

    // Define column headers in the exact order specified
    const headers = [
      'server_id',
      'submission_token',
      'server_time',
      'server_date',
      'user_id',
      'app_instance_id',
      'sample_type',
      'form_id',
      'agency_id',
      'interviewer_id',
      'supervisor_id',
      'interview_date',
      'device_id',
      'collect_device_id',
      'total_duration',
      'audio',
      'audio_duration',
      'start_time',
      'end_time',
      'district_code',
      'region_code',
      'pc_code',
      'ac_code',
      'ps_code',
      'locality_type',
      'agree',
      'age',
      'age_group',
      'register_constituency',
      'gender',
      'religion',
      'social_category',
      'respondent_name',
      'share_mobile_no',
      'gps_lat',
      'gps_lng',
      'gps',
      'gps_accuracy',
      'status',
      'status_reason_reject',
      'qc',
      'qc_id',
      'qc_agency_id',
      'audio_qc',
      'audio_qc_date',
      'audio_qc_status',
      'audio_qc_complete_date',
      'created_at',
      'updated_at',
      'audio_qc_rejection_level',
      'audio_qc_assigned_date',
      'qc_audio_status',
      'qc_q2',
      'qc_q3',
      'qc_q4',
      'qc_q5',
      'qc_q6',
      'qc_q7',
      'qc_q8',
      'qc_q9',
      'gps_qc_assigned_date',
      'gps_qc_complete_date'
    ];

    // Create CSV stringifier
    const csvStringifier = createObjectCsvStringifier({
      header: headers.map(key => ({ id: key, title: key }))
    });

    // Generate CSV content
    const header = csvStringifier.getHeaderString();
    const records = csvStringifier.stringifyRecords(interviews);

    return `${header}${records}`;
  }

  /**
   * Get CAPI interview table as CSV
   * Returns CSV content and record count
   */
  async getCapiInterviewTableCSV(): Promise<{ csvContent: string; recordCount: number }> {
    try {
      logger.info('CapiInterviewDownloadService: Starting CAPI interview table CSV generation');

      // Fetch all CAPI interview records
      const interviews = await this.repository.getAllCapiInterviewsForDownload();

      if (interviews.length === 0) {
        logger.warn('CapiInterviewDownloadService: No CAPI interview records found');
        return {
          csvContent: '',
          recordCount: 0
        };
      }

      // Generate CSV content
      const csvContent = this.generateCSVContent(interviews);

      logger.info('CapiInterviewDownloadService: Successfully generated CAPI interview CSV', {
        recordCount: interviews.length
      });

      return {
        csvContent,
        recordCount: interviews.length
      };
    } catch (error) {
      logger.error('CapiInterviewDownloadService: Error generating CAPI interview CSV', { error });
      throw error;
    }
  }
}

