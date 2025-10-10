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
