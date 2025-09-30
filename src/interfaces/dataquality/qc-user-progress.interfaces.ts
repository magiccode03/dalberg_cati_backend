/**
 * QC User Progress API Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for QC User Progress functionality
 */

// QC User Progress Filters
export interface IQCUserProgressFilters {
  qc_id?: number;
  telecaller_status?: number; // 1=Active, 2=Inactive
  report_type?: 'summary' | 'detail';
  custom_date?: string; // For summary reports (date range start)
  custom_date_end?: string; // For summary reports (date range end)
  qc_complete_date?: string; // For detail reports (single date)
}

// QC User Progress Statistics
export interface IQCUserProgressStatistics {
  audio_qc_completed: number;
  audio_qc_pass: number;
  audio_qc_fail: number;
  audio_qc_fail_blank_audio?: number; // Only for summary reports
  audio_qc_fail_irrelevant?: number; // Only for summary reports
}

// QC User Progress Summary Row
export interface IQCUserProgressSummaryRow {
  qc_id: number;
  name: string;
  mobile_number?: string;
  audio: number;
  gps: number;
  tele: number;
  agency_id: number;
  status: string;
  statistics: IQCUserProgressStatistics;
}

// QC User Progress Detail Row
export interface IQCUserProgressDetailRow {
  qc_id: number;
  caller_name: string;
  interview_date: string;
  statistics: IQCUserProgressStatistics;
}

// QC User Progress Response
export interface IQCUserProgressResponse {
  data: IQCUserProgressSummaryRow[] | IQCUserProgressDetailRow[];
  pagination: {
    totalCount: number;
    pageCount: number;
    currentPage: number;
    perPage: number | false;
  };
  summary: string;
  report_type: 'summary' | 'detail';
  filters_applied?: IQCUserProgressFilters;
}

// Repository Interface
export interface IQCUserProgressRepository {
  getQCUserProgress(filters: IQCUserProgressFilters): Promise<IQCUserProgressResponse>;
}

// Service Interface
export interface IQCUserProgressService {
  getQCUserProgress(filters: IQCUserProgressFilters): Promise<IQCUserProgressResponse>;
}
