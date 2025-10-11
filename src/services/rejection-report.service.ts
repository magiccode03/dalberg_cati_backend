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
   */
  async getRejectionReport(params: RejectionReportQueryParams, agencyFilter?: { condition: string; params: any[] }): Promise<RejectionReportResponse> {
    try {
      logger.info('RejectionReportService: Getting rejection report', { params, agencyFilter: agencyFilter?.condition });
      
      // Validate and normalize parameters
      const normalizedParams = this.validateAndNormalizeParams(params);
      
      const result = await this.repository.getRejectionReport(normalizedParams, agencyFilter);
      
      // Add message based on results
      if (result.interviews.length === 0) {
        result.message = 'No rejected interviews found matching the specified criteria';
      } else {
        result.message = `Found ${result.interviews.length} rejected interviews`;
      }
      
      logger.info('RejectionReportService: Successfully retrieved rejection report', { 
        agencyFilter: agencyFilter?.condition, 
        totalCount: result.pagination.total_count,
        currentPage: result.pagination.current_page
      });
      
      return result;
    } catch (error) {
      logger.error('RejectionReportService: Error retrieving rejection report', { error, params, agencyFilter: agencyFilter?.condition });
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
    
    // Validate level-based parameters
    if (normalized.report_level && normalized.report_level !== '0') {
      switch (normalized.report_level) {
        case 'ac':
          if (!normalized.ac_code) {
            throw new Error('AC code is required for AC level filtering');
          }
          break;
        case 'polingstation':
          if (!normalized.ac_code) {
            throw new Error('AC code is required for polling station level filtering');
          }
          break;
        case 'interviewer':
          if (!normalized.interviewer_id) {
            throw new Error('Interviewer ID is required for interviewer level filtering');
          }
          break;
      }
    }
    
    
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
        'ac': 'Ac Level',
        'interviewer': 'Interviewer Level',
        'polingstation': 'Poling Station Level'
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
  async exportRejectionReport(params: RejectionReportQueryParams, agencyFilter?: { condition: string; params: any[] }, format: 'csv' | 'excel' = 'csv'): Promise<{
    data: any[];
    filename: string;
    contentType: string;
  }> {
    try {
      logger.info('RejectionReportService: Exporting rejection report', { params, agencyFilter: agencyFilter?.condition, format });
      
      // Get all data for export
      const result = await this.repository.getRejectionReport(params, agencyFilter);
      
      // Transform data for export
      const exportData = result.interviews.map((interview, index) => ({
        'Sr. No': index + 1,
        'Server ID': interview.server_id,
        'AC Name': interview.ac_name ? `${interview.ac_name}(${interview.ac_code})` : interview.ac_code,
        'PS Name': interview.ps_name || interview.ps_code,
        'Interview Date': interview.interview_date,
        'Interviewer ID': interview.interviewer_id,
        'Interview Duration': this.formatDuration(interview.total_duration),
        'Respondent Name': interview.respondent_name,
        'Respondent Mobile': interview.status_reason_reject === 22 ? interview.mobile_no : '', // Only show for duplicate mobile
        'Fail Reason': interview.fail_reason,
        'Audio QC ID': [25, 36].includes(interview.status_reason_reject || 0) ? interview.audio_qc_id : '',
        'Audio Fail Reason': interview.audio_fail_reason
      }));
      
      const filename = `Fail_Report-${new Date().toISOString().slice(0, 19).replace(/[:-]/g, '')}.${format}`;
      const contentType = format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      
      logger.info('RejectionReportService: Successfully prepared export data', { 
        agencyFilter: agencyFilter?.condition, 
        recordCount: exportData.length,
        format 
      });
      
      return {
        data: exportData,
        filename,
        contentType
      };
    } catch (error) {
      logger.error('RejectionReportService: Error exporting rejection report', { error, params, agencyFilter: agencyFilter?.condition, format });
      throw new Error(`Failed to export rejection report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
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
