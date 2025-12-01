/**
 * CATI AC Progress Report Interface
 * For AC-wise progress reporting with call metrics
 */
export interface ICatiAcProgressReport {
  ac_code: number;
  ac_name: string;
  district_name: string; // District name
  call_attempt: number; // Count of call attempts
  call_connected: number; // Count of connected calls (talk_duration >= 30)
  success: number; // Count of successful calls (talk_duration >= 180)
  total_records: number; // Total count of call_reports records
  pass: number; // Count where qc_status = 1 and status = 2
  under_qc: number; // Count where (qc_status = 3 or qc_status IS NULL) and status = 2
  qc_rejected: number; // Count where qc_status = 2 and status = 2
  short_interview: number; // Count where call_reports.talk_duration <= 180 and status = 2
  total_caller_data: number; // Count from caller_master_data where status IN (0, 1)
  total_caller_available: number; // Count from caller_master_data where status = 1
}

export interface ICatiDqmProgressReport {
  ac_code: number;
  ac_name: string;
  district_name: string; // District name
  call_attempt: number; // Count of call attempts
  call_connected: number; // Count of connected calls (talk_duration >= 30)
  success: number; // Count of successful calls (talk_duration >= 180)
  total_records: number; // Total count of call_reports records
  pass: number; // Count where qc_status = 1 and status = 2
  under_qc: number; // Count where (qc_status = 3 or qc_status IS NULL) and status = 2
  qc_rejected: number; // Count where qc_status = 2 and status = 2
  short_interview: number; // Count where call_reports.talk_duration <= 180 and status = 2
  total_caller_data: number; // Count from caller_master_data where status IN (0, 1)
  total_caller_available: number; // Count from caller_master_data where status = 1
}

export interface ICatiDqmAcProgressReportSummary {
  total_call_attempt: number,
  total_call_connected: number,
  total_success: number,
  total_records: number,
  total_pass: number,
  total_under_qc: number,
  total_qc_rejected: number,
  total_short_interview: number,
  total_caller_data: number,
  total_caller_available: number
}

export interface ICatiDqmAcProgressReport {
  summary: ICatiDqmAcProgressReportSummary;
  data: ICatiDqmProgressReport[];
}

/**
 * CATI AC Progress Report Filters Interface
 */
export interface ICatiAcProgressReportFilters {
  ac_code?: number;
  ac_name?: string;
  date?: string;
  start_date?: string;
  end_date?: string;
}

/**
 * CATI AC Progress Report Pagination Interface
 */
export interface ICatiAcProgressReportPagination {
  page: number;
  limit: number;
  offset: number;
}
