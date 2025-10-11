import { executeQuery, executeQueryOne } from '@/database/mysql';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  InterviewAudioRecord,
  InterviewAudioSearchParams,
  InterviewAudioDetails,
  InterviewAudioStatistics,
  InterviewAudioFilterOptions,
  InterviewAudioSummary
} from '@/interfaces/fd/interviewaudio.interfaces';

/**
 * Interview Audio Repository
 * Handles all database operations for the Interview Audio module
 */
export class InterviewAudioRepository {
  /**
   * Get interview audio records with search and pagination
   */
  async getInterviewAudioRecords(params: InterviewAudioSearchParams): Promise<{
    records: InterviewAudioRecord[];
    total: number;
  }> {
    try {
      console.log('InterviewAudioRepository: Starting getInterviewAudioRecords');
      const { page = 1, limit = 50, ...filters } = params;
      const offset = (page - 1) * limit;

      // Build WHERE clause
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Apply filters
      if (filters.server_id) {
        whereConditions.push('i.server_id = ?');
        queryParams.push(filters.server_id);
      }

      if (filters.agency_id) {
        whereConditions.push('i.agency_id = ?');
        queryParams.push(filters.agency_id);
      }

      if (filters.ac_code) {
        whereConditions.push('i.ac_code = ?');
        queryParams.push(filters.ac_code);
      }

      if (filters.ac_name) {
        whereConditions.push('ma.ac_name LIKE ?');
        queryParams.push(`%${filters.ac_name}%`);
      }

      if (filters.status) {
        whereConditions.push('i.status = ?');
        queryParams.push(filters.status);
      }

      if (filters.audio_qc) {
        whereConditions.push('i.audio_qc = ?');
        queryParams.push(filters.audio_qc);
      }

      if (filters.audio_qc_status) {
        whereConditions.push('i.audio_qc_status = ?');
        queryParams.push(filters.audio_qc_status);
      }

      if (filters.interview_date) {
        whereConditions.push('i.interview_date LIKE ?');
        queryParams.push(`%${filters.interview_date}%`);
      }

      if (filters.server_date) {
        whereConditions.push('i.server_date LIKE ?');
        queryParams.push(`%${filters.server_date}%`);
      }

      if (filters.device_id) {
        whereConditions.push('i.device_id LIKE ?');
        queryParams.push(`%${filters.device_id}%`);
      }

      if (filters.submission_token) {
        whereConditions.push('i.submission_token LIKE ?');
        queryParams.push(`%${filters.submission_token}%`);
      }

      // Add base conditions for audio records
      whereConditions.push('i.status = 10');
      whereConditions.push('i.audio_qc = 2');
      
      const finalWhereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : 'WHERE 1=1';

      // Query with AC names from master_ac table and audio from instance table
      const query = `
        SELECT 
          i.server_id,
          i.ac_code,
          COALESCE(ma.ac_name, CONCAT('AC ', i.ac_code)) as ac_name,
          i.interview_date,
          i.status,
          i.audio_qc,
          i.audio_qc_status,
          inst.audio1 as raw_audio1,
          COALESCE(inst.audio1, 'Not Available') as interview_audio
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN instance inst ON i.server_id = inst.server_id
        ${finalWhereClause}
        ORDER BY i.interview_date DESC, i.server_id DESC
        LIMIT ${limit} OFFSET ${offset}
      `;

      console.log('InterviewAudioRepository: Executing query with params:', queryParams);
      console.log('InterviewAudioRepository: Final WHERE clause:', finalWhereClause);
      
      // Debug: Check if instance table has data for the server_id
      if (filters.server_id) {
        try {
          const debugInstanceQuery = `
            SELECT server_id, audio1 
            FROM instance 
            WHERE server_id = ?
          `;
          const debugInstanceResult = await executeAnalyticsQuery(debugInstanceQuery, [filters.server_id]);
          console.log('InterviewAudioRepository: Debug - Instance table data for server_id', filters.server_id, ':', debugInstanceResult);
        } catch (debugError) {
          console.log('InterviewAudioRepository: Debug - Error checking instance table:', debugError);
        }
      }
      
      const result = await executeAnalyticsQuery<InterviewAudioRecord>(query, queryParams);
      const records = Array.isArray(result) ? result : [];
      
      // Debug: Log the first record to see what we're getting
      if (records.length > 0) {
        console.log('InterviewAudioRepository: Debug - First record data:', JSON.stringify(records[0], null, 2));
      }

      // Get total count - should match the main query structure with same conditions
      const countQuery = `
        SELECT COUNT(DISTINCT i.submission_token) as total 
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN instance inst ON i.server_id = inst.server_id
        ${finalWhereClause}
      `;
      console.log('InterviewAudioRepository: Count query:', countQuery);
      const countResult = await executeAnalyticsQueryOne<{ total: number }>(countQuery, queryParams);
      const total = countResult?.total || 0;

      // Debug: Check total count without any filters to see what the actual total should be
      const debugCountQuery = `
        SELECT COUNT(DISTINCT i.submission_token) as total 
        FROM interview i
        LEFT JOIN instance inst ON i.server_id = inst.server_id
        WHERE i.status = 10 AND i.audio_qc = 2
      `;
      const debugCountResult = await executeAnalyticsQueryOne<{ total: number }>(debugCountQuery, []);
      console.log('InterviewAudioRepository: Debug - Total count without filters:', debugCountResult?.total || 0);

      console.log('InterviewAudioRepository: Query successful, returning', records.length, 'records, total count:', total);
      return { records, total };
    } catch (error) {
      console.error('Error fetching interview audio records:', error);
      throw new Error('Failed to fetch interview audio records');
    }
  }

  /**
   * Get interview audio details by submission token
   */
  async getInterviewAudioDetails(submissionToken: string): Promise<InterviewAudioDetails | null> {
    try {
      const query = `
        SELECT 
          i.server_id,
          i.ac_code,
          COALESCE(ma.ac_name, CONCAT('AC ', i.ac_code)) as ac_name,
          i.interview_date,
          i.status,
          i.audio_qc,
          i.audio_qc_status,
          inst.audio1,
          inst.audio1_duration
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN instance inst ON i.server_id = inst.server_id
        WHERE i.submission_token = ?
        LIMIT 1
      `;

      const interview = await executeAnalyticsQueryOne<InterviewAudioDetails>(query, [submissionToken]);

      if (!interview) {
        return null;
      }

      // Build audio files object from the joined instance data
      const audioFiles: any = {};

      if (interview.audio1) {
        audioFiles.audio1 = {
          filename: interview.audio1,
          duration: interview.audio1_duration || '',
          status: 1, // Default status
          url: `/api/fd/interviewaudio/download?submission_token=${submissionToken}&audio_column=audio1`
        };
      }

      return {
        ...interview,
        audio_files: audioFiles,
        instance_data: {
          audio1: interview.audio1,
          audio1_duration: interview.audio1_duration
        }
      };
    } catch (error) {
      console.error('Error fetching interview audio details:', error);
      throw new Error('Failed to fetch interview audio details');
    }
  }

  /**
   * Get interview audio statistics
   */
  async getInterviewAudioStatistics(params: {
    ac_code?: number;
    date_from?: string;
    date_to?: string;
  } = {}): Promise<InterviewAudioStatistics> {
    try {
      const { ac_code, date_from, date_to } = params;
      
      // Build WHERE clause
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      if (ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(ac_code);
      }

      if (date_from) {
        whereConditions.push('interview_date >= ?');
        queryParams.push(date_from);
      }

      if (date_to) {
        whereConditions.push('interview_date <= ?');
        queryParams.push(date_to);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total interviews
      const totalQuery = `
        SELECT COUNT(*) as total
        FROM interview
        ${whereClause}
      `;
      const totalResult = await executeAnalyticsQueryOne<{ total: number }>(totalQuery, queryParams);
      const totalInterviews = totalResult?.total || 0;

      // Get audio QC statistics
      const qcQuery = `
        SELECT 
          audio_qc,
          COUNT(*) as count
        FROM interview
        ${whereClause}
        GROUP BY audio_qc
      `;
      const qcResults = await executeAnalyticsQuery<{ audio_qc: number; count: number }>(qcQuery, queryParams);

      let audioQcPending = 0;
      let audioQcFailed = 0;
      let audioQcPassed = 0;

      qcResults.forEach(row => {
        switch (row.audio_qc) {
          case 1:
            audioQcPending = row.count;
            break;
          case 2:
            audioQcFailed = row.count;
            break;
          case 3:
            audioQcPassed = row.count;
            break;
        }
      });

      // Get audio files statistics
      const audioQuery = `
        SELECT 
          COUNT(CASE WHEN audio1 IS NOT NULL AND audio1 != '' THEN 1 END) as audio1_count,
          COUNT(CASE WHEN audio1_status = 2 THEN 1 END) as failed_audio_count
        FROM interview
        ${whereClause}
      `;
      const audioResult = await executeAnalyticsQueryOne<{
        audio1_count: number;
        failed_audio_count: number;
      }>(audioQuery, queryParams);

      const totalAudioFiles = audioResult?.audio1_count || 0;
      const failedAudioFiles = audioResult?.failed_audio_count || 0;

      const completionPercentage = totalInterviews > 0 ? 
        Math.round((audioQcPassed / totalInterviews) * 100) : 0;

      return {
        total_interviews: totalInterviews,
        audio_qc_pending: audioQcPending,
        audio_qc_failed: audioQcFailed,
        audio_qc_passed: audioQcPassed,
        total_audio_files: totalAudioFiles,
        failed_audio_files: failedAudioFiles,
        completion_percentage: completionPercentage
      };
    } catch (error) {
      console.error('Error fetching interview audio statistics:', error);
      throw new Error('Failed to fetch interview audio statistics');
    }
  }

  /**
   * Get filter options for the interview audio module
   */
  async getFilterOptions(): Promise<InterviewAudioFilterOptions> {
    try {
      // Get AC codes
      const acQuery = `
        SELECT DISTINCT i.ac_code, COALESCE(ma.ac_name, CONCAT('AC ', i.ac_code)) as ac_name
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        WHERE i.status = 10 AND i.audio_qc = 2
        ORDER BY i.ac_code ASC
      `;
      const acResult = await executeAnalyticsQuery<{ ac_code: number; ac_name: string }>(acQuery);
      const acResults = Array.isArray(acResult) ? acResult : [];

      // Get interview dates
      const dateQuery = `
        SELECT DISTINCT interview_date
        FROM interview
        WHERE status = 10 AND audio_qc = 2 AND interview_date IS NOT NULL
        ORDER BY interview_date DESC
        LIMIT 30
      `;
      const dateResult = await executeAnalyticsQuery<{ interview_date: string }>(dateQuery);
      const dateResults = Array.isArray(dateResult) ? dateResult : [];

      // Get agencies (if available)
      const agencyQuery = `
        SELECT DISTINCT agency_id, 'Agency ' || agency_id as agency_name
        FROM interview
        WHERE status = 10 AND audio_qc = 2 AND agency_id IS NOT NULL
        ORDER BY agency_id ASC
      `;
      const agencyResult = await executeAnalyticsQuery<{ agency_id: number; agency_name: string }>(agencyQuery);
      const agencyResults = Array.isArray(agencyResult) ? agencyResult : [];

      return {
        ac_codes: acResults || [],
        interview_dates: dateResults?.map(row => row.interview_date) || [],
        audio_qc_statuses: [
          { value: 1, label: 'Pending' },
          { value: 2, label: 'Failed' },
          { value: 3, label: 'Passed' }
        ],
        agencies: agencyResults || []
      };
    } catch (error) {
      console.error('Error fetching filter options:', error);
      throw new Error('Failed to fetch filter options');
    }
  }

  /**
   * Get interview audio summary
   */
  async getInterviewAudioSummary(): Promise<InterviewAudioSummary> {
    try {
      const statistics = await this.getInterviewAudioStatistics();
      
      const qualityMetrics = {
        total_audio_files: statistics.total_audio_files,
        failed_audio_files: statistics.failed_audio_files,
        success_rate: statistics.total_audio_files > 0 ? 
          Math.round(((statistics.total_audio_files - statistics.failed_audio_files) / statistics.total_audio_files) * 100) : 0
      };

      return {
        total_interviews: statistics.total_interviews,
        audio_qc_failed: statistics.audio_qc_failed,
        audio_qc_passed: statistics.audio_qc_passed,
        audio_qc_pending: statistics.audio_qc_pending,
        completion_percentage: statistics.completion_percentage,
        last_updated: new Date().toISOString(),
        quality_metrics: qualityMetrics
      };
    } catch (error) {
      console.error('Error fetching interview audio summary:', error);
      throw new Error('Failed to fetch interview audio summary');
    }
  }

  /**
   * Get audio file path for download
   */
  async getAudioFilePath(submissionToken: string): Promise<string | null> {
    try {
      // Get interview and instance details
      const interviewQuery = `
        SELECT i.server_id, inst.audio1 as audio_file
        FROM interview i
        LEFT JOIN instance inst ON i.server_id = inst.server_id
        WHERE i.submission_token = ?
        LIMIT 1
      `;
      const interview = await executeAnalyticsQueryOne<{ server_id: number; audio_file: string }>(interviewQuery, [submissionToken]);

      if (!interview || !interview.audio_file) {
        return null;
      }

      // Get form instance
      const formInstanceQuery = `
        SELECT id, form_id
        FROM form_instance
        WHERE server_id = ?
        LIMIT 1
      `;
      const formInstance = await executeAnalyticsQueryOne<{ id: number; form_id: number }>(formInstanceQuery, [interview.server_id]);

      if (!formInstance) {
        return null;
      }

      // Build file path (this would need to be implemented based on your file storage structure)
      const filePath = `/uploaded_files/form_instances/${formInstance.id}/${interview.audio_file}`;
      
      return filePath;
    } catch (error) {
      console.error('Error getting audio file path:', error);
      throw new Error('Failed to get audio file path');
    }
  }
}
