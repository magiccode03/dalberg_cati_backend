import {
  IEnumeratorWiseRepository,
  IEnumeratorWiseResponse,
  IEnumeratorWiseFilters,
  IEnumeratorWiseRecord,
  IPagination,
  IQcUser
} from '@/interfaces/dataquality/enumerator-wise.interfaces';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { BaseRepository } from '../base.repository';
import { logger } from '@/utils/logger';

export class EnumeratorWiseRepository extends BaseRepository implements IEnumeratorWiseRepository {

  async getEnumeratorWiseReport(filters: IEnumeratorWiseFilters): Promise<IEnumeratorWiseResponse> {
    try {
      // Pagination: 20 records per page as per MD file
      const pageSize = 20;
      const page = 1; // Default to first page
      const offset = (page - 1) * pageSize;

      // Build WHERE conditions based on filters
      const whereConditions: string[] = ['1=1'];
      const queryParams: any[] = [];

      if (filters.user_id) {
        whereConditions.push('ep.user_id = ?');
        queryParams.push(filters.user_id);
      }

      if (filters.interview_date) {
        whereConditions.push('ep.interview_date = ?');
        queryParams.push(filters.interview_date);
      }

      if (filters.device_id) {
        whereConditions.push('ep.device_id = ?');
        queryParams.push(filters.device_id);
      }

      if (filters.progress_phase !== undefined) {
        whereConditions.push('ep.progress_phase = ?');
        queryParams.push(filters.progress_phase);
      }

      if (filters.tele_qc_id) {
        whereConditions.push('ep.tele_qc_id = ?');
        queryParams.push(filters.tele_qc_id);
      }

      const whereClause = whereConditions.join(' AND ');

      // Main Query for Enumerator Progress (as per MD file)
      const mainQuery = `
        SELECT 
          ep.id,
          ep.user_id,
          ep.interview_date,
          ep.device_id,
          ep.total_interview,
          ep.total_interview_without_phone,
          ep.valid_interview,
          ep.invalid_interview,
          ep.reject_interview,
          ep.reject_interview_system,
          ep.underqc_interview,
          ep.progress_phase,
          ep.tele_qc,
          ep.audio_qc,
          ep.tele_qc_id,
          qu.qc_id,
          qu.name as qc_name
        FROM enumerator_progress ep
        LEFT JOIN qc_user qu ON ep.tele_qc_id = qu.qc_id
        WHERE ${whereClause}
        ORDER BY ep.interview_date ASC
        LIMIT ${pageSize} OFFSET ${offset}
      `;

      const records = await executeAnalyticsQuery<any>(mainQuery, queryParams);

      // Get total count for pagination
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM enumerator_progress ep
        WHERE ${whereClause}
      `;
      const totalCountResult = await executeAnalyticsQueryOne<{ total_count: number }>(countQuery, queryParams);
      const totalCount = totalCountResult?.total_count || 0;

      // Process records to include calculated fields
      const processedRecords: IEnumeratorWiseRecord[] = await Promise.all(
        records.map(async (record: any) => {
          // Get interviewer IDs for this record
          const interviewerIdsQuery = `
            SELECT DISTINCT interviewer_id 
            FROM interview 
            WHERE user_id = ? 
              AND interview_date = ? 
              AND device_id = ?
          `;
          const interviewerIds = await executeAnalyticsQuery<any>(
            interviewerIdsQuery, 
            [record.user_id, record.interview_date, record.device_id]
          );
          
          const interviewerids = interviewerIds.map((row: any) => row.interviewer_id).join(',');

          // Calculate progress phase status
          const progressphase = this.getProgressPhaseStatus(record.progress_phase);
          
          // Calculate Tele QC status
          const teleqcstatus = this.getTeleQcStatus(record.tele_qc);
          
          // Calculate Audio QC status
          const audioqcstatus = this.getAudioQcStatus(record.audio_qc);

          // Build QC user object
          const qcuser: IQcUser = {
            qc_id: record.qc_id || 0,
            name: record.qc_name || '',
            qcnameandid: record.qc_name ? `${record.qc_name} (${record.qc_id})` : ''
          };

          return {
            id: record.id,
            user_id: record.user_id,
            interview_date: record.interview_date,
            device_id: record.device_id,
            interviewerids,
            total_interview: record.total_interview,
            total_interview_without_phone: record.total_interview_without_phone,
            valid_interview: record.valid_interview,
            invalid_interview: record.invalid_interview,
            reject_interview: record.reject_interview,
            reject_interview_system: record.reject_interview_system,
            underqc_interview: record.underqc_interview,
            progress_phase: record.progress_phase,
            progressphase,
            teleqcstatus,
            audioqcstatus,
            qcuser
          };
        })
      );

      const pagination: IPagination = {
        page,
        pageSize,
        totalCount,
        pageCount: Math.ceil(totalCount / pageSize)
      };

      return {
        data: processedRecords,
        pagination
      };
    } catch (error) {
      this.logError('getEnumeratorWiseReport', error);
      throw error;
    }
  }

  private getProgressPhaseStatus(progressPhase: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'GPS Check Pending',
      1: 'Audio/Tele QC Pending',
      2: 'QC Completed'
    };
    return statusMap[progressPhase] || progressPhase.toString();
  }

  private getTeleQcStatus(teleQc: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'Tele Not Required',
      1: 'Tele QC Pending',
      10: 'Tele QC Completed'
    };
    return statusMap[teleQc] || teleQc.toString();
  }

  private getAudioQcStatus(audioQc: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'Audio Not Required',
      1: 'Audio QC Pending',
      10: 'Audio QC Completed'
    };
    return statusMap[audioQc] || audioQc.toString();
  }
}
