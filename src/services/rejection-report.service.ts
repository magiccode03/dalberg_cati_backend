import { RejectionReportRepository } from '@/repositories/rejection-report.repository';
import { 
  RejectionReportQueryParams, 
  RejectionReportResponse
} from '@/interfaces/rejection-report.interfaces';
import { logger } from '@/utils/logger';

/**
 * Rejection Report Service
 * Business logic for rejection report operations
 * Based on rejection_report_api.md specifications
 */
export class RejectionReportService {
  private repository: RejectionReportRepository;

  constructor() {
    this.repository = new RejectionReportRepository();
  }

  /**
   * Get rejection report with filtering and pagination
   * 
   * Level-based filtering behavior:
   * - If report_level is 'ac' but no ac_code is provided: shows all ACs
   * - If report_level is 'interviewer' but no interviewer_id is provided: shows all interviewers
   * - If report_level is 'polingstation' but no ac_code is provided: shows all polling stations
   * - If report_level is '0' or not specified: shows all data (no level filtering)
   */
  async getRejectionReport(params: RejectionReportQueryParams, agencyId?: number | null, isPpmUser?: boolean): Promise<RejectionReportResponse> {
    try {
      logger.info('RejectionReportService: Getting rejection report', { params, agencyId, isPpmUser });
      
      // Validate and normalize parameters
      const normalizedParams = this.validateAndNormalizeParams(params);
      
      const result = await this.repository.getRejectionReport(normalizedParams, agencyId, isPpmUser);
      
      // Add message based on results
      const statusType = normalizedParams.status === 10 ? 'completed' : 'rejected';
      if (result.interviews.length === 0) {
        result.message = `No ${statusType} interviews found matching the specified criteria`;
      } else {
        result.message = `Found ${result.interviews.length} ${statusType} interviews`;
      }
      
      logger.info('RejectionReportService: Successfully retrieved rejection report', { 
        agencyId,
        isPpmUser,
        totalCount: result.pagination.total_count,
        currentPage: result.pagination.current_page
      });
      
      return result;
    } catch (error) {
      logger.error('RejectionReportService: Error retrieving rejection report', { error, params, agencyId, isPpmUser });
      throw new Error(`Failed to retrieve rejection report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Validate query parameters and apply defaults
   */
  validateAndNormalizeParams(params: RejectionReportQueryParams): RejectionReportQueryParams {
    const normalized = { ...params };
    
    // Set default values
    normalized.report_days = normalized.report_days || 'all';
    normalized.report_level = normalized.report_level || '0'; // Default to '0' (all levels)
    
    // Validate status filter
    if (normalized.status !== undefined && ![10, 20].includes(normalized.status)) {
      throw new Error('Status filter must be either 10 (completed) or 20 (rejected)');
    }
    
    // Validate custom date range
    if (normalized.report_days === 'custom') {
      if (!normalized.custom_date || !normalized.custom_date_end) {
        throw new Error('Custom date range requires both custom_date and custom_date_end parameters');
      }
      
      const startDate = new Date(normalized.custom_date);
      const endDate = new Date(normalized.custom_date_end);
      
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        throw new Error('Invalid date format. Use YYYY-MM-DD format');
      }
      
      if (startDate > endDate) {
        throw new Error('Start date cannot be after end date');
      }
    }
    
    // Note: Level-based parameters are optional
    // If report_level is specified but no specific ac_code or interviewer_id is provided,
    // the system will show all data at that level (all ACs, all interviewers, etc.)
    // This allows users to see comprehensive data when no specific filters are applied
    
    
    return normalized;
  }

  /**
   * Get available filter options for the rejection report
   */
  async getFilterOptions(): Promise<{
    report_days: { [key: string]: string };
    report_levels: { [key: string]: string };
    quality_statuses: { [key: string]: string };
  }> {
    return {
      report_days: {
        'all': 'All',
        'today': 'Today',
        'yesterday': 'Yesterday',
        'dby': 'Day Before Yesterday',
        'l3': 'Last 3 Days',
        'l7': 'Last 7 Days',
        'l15': 'Last 15 Days',
        'currentmonth': 'Current Month',
        'custom': 'Custom Date'
      },
      report_levels: {
        '0': 'All',
        'ac': 'AC Level (All ACs or specific AC if ac_code provided)',
        'interviewer': 'Interviewer Level (All Interviewers or specific interviewer if interviewer_id provided)',
        'polingstation': 'Polling Station Level (All Polling Stations or specific AC if ac_code provided)'
      },
      quality_statuses: {
        'autorejectstatus': 'System Fail',
        'shortinterviewstatus': 'System Fail : Short Interview',
        'duplicatemobilenumberstatus': 'System Fail: Duplicate Mobile Number',
        'noaudionomobilestatus': 'System Fail: No Audio',
        'gpsrejectedstatus': 'GPS Check Fail',
        'autorejectedstatus': 'Audio QC Fail',
        'rtastatus': 'N+W+RTA Rejected (Manually)',
        'reautorejectedstatus': 'Audio Re-QC Fail',
        'qcrejectstatus': 'Tele QC Fail'
      }
    };
  }

  /**
   * Export rejection report data
   */
  async exportRejectionReport(params: RejectionReportQueryParams, agencyId?: number | null, isPpmUser?: boolean, format: 'csv' | 'excel' = 'csv'): Promise<{
    data: any[];
    filename: string;
    contentType: string;
  }> {
    try {
      logger.info('RejectionReportService: Exporting rejection report', { params, agencyId, isPpmUser, format });
      
      // Get all data for export
      const result = await this.repository.getRejectionReport(params, agencyId, isPpmUser);
      
      // Transform data for export
      const exportData = result.interviews.map((interview, index) => ({
        'Sr. No': index + 1,
        'Server ID': interview.server_id,
        'AC Name': interview.ac_name ? `${interview.ac_name}(${interview.ac_code})` : interview.ac_code,
        'PS Name': interview.ps_name || interview.ps_code,
        'Interview Date': interview.interview_date,
        'Interviewer ID': interview.interviewer_id,
        'Interview Duration': this.formatDuration(interview.audio_duration),
        'Respondent Name': interview.respondent_name,
        'Respondent Mobile': interview.status_reason_reject === 22 ? interview.mobile_no : '', // Only show for duplicate mobile
        'Fail Reason': interview.fail_reason,
        'Audio QC ID': [25, 36].includes(interview.status_reason_reject || 0) ? interview.audio_qc_id : '',
        'Audio Fail Reason': interview.audio_fail_reason,
        'Audio QC Rejection Level': interview.audio_qc_rejection_level || '',
        'QC ID': interview.qc_id || '',
        'Audio QC Complete Date': interview.audio_qc_complete_date || '',
        'Audio QC Status': interview.audio_qc_status || '',
        'QC Audio Status': interview.qc_audio_status || '',
        'QC Q2': interview.qc_q2 || '',
        'QC Q3': interview.qc_q3 || '',
        'QC Q4': interview.qc_q4 || '',
        'QC Q5': interview.qc_q5 || '',
        'QC Q6': interview.qc_q6 || '',
        'QC Q7': interview.qc_q7 || '',
        'QC Q8': interview.qc_q8 || '',
        'QC Q9': interview.qc_q9 || ''
      }));
      
      const filename = `Fail_Report-${new Date().toISOString().slice(0, 19).replace(/[:-]/g, '')}.${format}`;
      const contentType = format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      
      logger.info('RejectionReportService: Successfully prepared export data', { 
        agencyId,
        isPpmUser,
        recordCount: exportData.length,
        format 
      });
      
      return {
        data: exportData,
        filename,
        contentType
      };
    } catch (error) {
      logger.error('RejectionReportService: Error exporting rejection report', { error, params, agencyId, isPpmUser, format });
      throw new Error(`Failed to export rejection report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all rejection report records without pagination for download
   */
  async getAllRejectionReportRecords(params: RejectionReportQueryParams, agencyId?: number | null, isPpmUser?: boolean): Promise<any[]> {
    try {
      logger.info('RejectionReportService: Getting all rejection report records for download', { params, agencyId, isPpmUser });
      
      // Validate and normalize parameters
      const normalizedParams = this.validateAndNormalizeParams(params);
      
      // Get all records without pagination
      const records = await this.repository.getAllRejectionReportRecords(normalizedParams, agencyId, isPpmUser);
      
      // Transform data for download with headers matching the frontend logic
      const downloadData = records.map((interview, index) => ({
        'Sr. No': index + 1,
        'Server ID': interview.server_id,
        'AC Name': interview.ac_name ? `${interview.ac_name}(${interview.ac_code})` : interview.ac_code,
        'PS Code': interview.ps_code,
        'Interview Date': new Date(interview.interview_date).toISOString().split('T')[0], // Format as YYYY-MM-DD
        'Interviewer ID': interview.interviewer_id,
        'Interview Duration': this.formatDuration(interview.audio_duration),
        'Respondent Name': interview.respondent_name,
        'Fail Reason': interview.fail_reason,
        'Audio QC ID': interview.qc_id?.toString() || '', // Use qc_id instead of audio_qc_id
        'Audio Fail Reason': this.getAudioFailReasonDisplayText(interview), // Use complex logic from frontend
        'QC Remark': interview.qc_remark || ''
      }));
      
      logger.info('RejectionReportService: Successfully retrieved all rejection report records for download', { 
        agencyId,
        isPpmUser,
        recordCount: downloadData.length
      });
      
      return downloadData;
    } catch (error) {
      logger.error('RejectionReportService: Error getting all rejection report records for download', { error, params, agencyId, isPpmUser });
      throw new Error(`Failed to get all rejection report records: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get the display text for Audio Fail Reason column (matching frontend logic)
   */
  private getAudioFailReasonDisplayText(interview: any): string {
    if (!interview.audio_qc_rejection_level || !interview.qc_audio_status) {
      return interview.audio_qc_rejection_level?.toString() || '-';
    }

    const audioQcRejectionLevel = parseInt(interview.audio_qc_rejection_level?.toString() || '0');
    const qcAudioStatus = interview.qc_audio_status;

    // Handle specific mappings based on audio_qc_rejection_level and qc_audio_status
    
    // qc_audio_status = 1 mappings
    if (audioQcRejectionLevel === 2 && qcAudioStatus === 1) {
      return 'Survey Conversation can be heard | Gender Rejection';
    }
    
    if (audioQcRejectionLevel === 3 && qcAudioStatus === 1) {
      return 'Survey Conversation can be heard | Upcoming Election Rejection';
    }
    
    if (audioQcRejectionLevel === 4 && qcAudioStatus === 1) {
      return 'Survey Conversation can be heard | 2021 AE Rejection';
    }
    
    if (audioQcRejectionLevel === 5 && qcAudioStatus === 1) {
      return 'Survey Conversation can be heard | 2024 Election Rejection';
    }
    
    // qc_audio_status = 2 mappings
    if (audioQcRejectionLevel === 1 && qcAudioStatus === 2) {
      return 'No Conversation';
    }
    
    // qc_audio_status = 3 mappings
    if (audioQcRejectionLevel === 1 && qcAudioStatus === 3) {
      return 'Irrelevant Conversation';
    }
    
    // qc_audio_status = 4 mappings
    if (audioQcRejectionLevel === 2 && qcAudioStatus === 4) {
      return 'Can hear the interviewer more than the respondent | Gender Rejection';
    }
    
    if (audioQcRejectionLevel === 3 && qcAudioStatus === 4) {
      return 'Can hear the interviewer more than the respondent | Upcoming Election Rejection';
    }
    
    if (audioQcRejectionLevel === 4 && qcAudioStatus === 4) {
      return 'Can hear the interviewer more than the respondent | 2021 AE Rejection';
    }
    
    if (audioQcRejectionLevel === 5 && qcAudioStatus === 4) {
      return 'Can hear the interviewer more than the respondent | 2024 Election Rejection';
    }
    
    // qc_audio_status = 7 mappings
    if (audioQcRejectionLevel === 1 && qcAudioStatus === 7) {
      return 'Survey Conversation can be heard | Cannot hear the response clearly (Previous)';
    }
    
    if (audioQcRejectionLevel === 2 && qcAudioStatus === 7) {
      return 'Cannot hear the response clearly | Gender Rejection';
    }
    
    if (audioQcRejectionLevel === 3 && qcAudioStatus === 7) {
      return 'Cannot hear the response clearly | Upcoming Election Rejection';
    }
    
    if (audioQcRejectionLevel === 4 && qcAudioStatus === 7) {
      return 'Cannot hear the response clearly | 2021 AE Rejection';
    }
    
    if (audioQcRejectionLevel === 5 && qcAudioStatus === 7) {
      return 'Cannot hear the response clearly | 2024 Election Rejection';
    }
    
    // qc_audio_status = 8 mappings
    if (audioQcRejectionLevel === 1 && qcAudioStatus === 8) {
      return 'Duplicate Audio';
    }
    
    // qc_audio_status = 9 mappings
    if (audioQcRejectionLevel === 1 && qcAudioStatus === 9) {
      return 'Interviewer acting as respondent';
    }
    
    // qc_audio_status = 10 mappings
    if (audioQcRejectionLevel === 1 && qcAudioStatus === 10) {
      return 'Same respondent as before';
    }

    // Fallback to raw value if no mapping matches
    return interview.audio_qc_rejection_level?.toString() || '-';
  }

  /**
   * Format duration from seconds to human readable format
   */
  private formatDuration(seconds?: number): string {
    if (!seconds || seconds === 0) return '0:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
  }
}
