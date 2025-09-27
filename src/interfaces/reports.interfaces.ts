/**
 * Reports Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for reports functionality
 */

// Progress Report Interfaces
export interface IProgressReportRow {
  ac_code?: number;
  ac_name?: string;
  interviewer_id?: string;
  ps_code?: number;
  polling_station_name?: string;
  total_interviews: number;
  valid_interviews: number;
  rejected_interviews: number;
  pending_interviews: number;
  total_interviewers?: number;
  total_polling_stations?: number;
  first_interview_date?: string;
  last_interview_date?: string;
}

export interface IProgressReportSummary {
  total_interviews: number;
  valid_interviews: number;
  rejected_interviews: number;
  pending_interviews: number;
}

export interface IProgressReport {
  report_level: string;
  filters: {
    report_days?: string;
    ac_code?: number;
  };
  data: IProgressReportRow[];
  summary: IProgressReportSummary;
  total_records: number;
}

// Reject Report Interfaces
export interface IRejectReportRow {
  server_id: number;
  interview_date: string;
  start_time: string;
  end_time: string;
  total_duration: number;
  respondent_name: string;
  mobile_no: string;
  status: number;
  status_reason_reject: number;
  ac_code: number;
  ac_name: string;
  ps_code: number;
  polling_station_name: string;
  interviewer_id: string;
  supervisor_id: string;
  rejection_reason_text: string;
}

export interface IRejectReportSummary {
  rejection_summary: { [key: string]: number };
  status_summary: { [key: string]: number };
  total_rejected: number;
}

export interface IRejectReport {
  filters: {
    report_days?: string;
    ac_code?: number;
    interviewer_id?: string;
    status_reason_reject?: number;
  };
  rejected_interviews: IRejectReportRow[];
  rejection_summary: { [key: string]: number };
  status_summary: { [key: string]: number };
  total_rejected: number;
}

// Filter Interfaces
export interface IProgressReportFilters {
  report_level?: string;
  report_days?: string;
  type?: string;
  level?: string;
  ac_code?: number;
}

export interface IRejectReportFilters {
  report_days?: string;
  ac_code?: number;
  interviewer_id?: string;
  status_reason_reject?: number;
}

// Service Interfaces
export interface IReportsService {
  getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport>;
  getRejectReport(filters: IRejectReportFilters): Promise<IRejectReport>;
  getACListForDropdown(agencyId: number): Promise<{ [key: string]: string }>;
  getAgencyList(): Promise<{ [key: string]: string }>;
}

// Repository Interfaces
export interface IReportsRepository {
  getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport>;
  getRejectReport(filters: IRejectReportFilters): Promise<IRejectReport>;
  getACListForDropdown(agencyId: number): Promise<{ [key: string]: string }>;
  getAgencyList(): Promise<{ [key: string]: string }>;
}
