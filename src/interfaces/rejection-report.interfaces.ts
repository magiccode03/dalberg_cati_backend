/**
 * Rejection Report Interfaces
 * Based on rejection_report_api.md specifications
 */

// Query parameters interface for rejection report filtering
export interface RejectionReportQueryParams {
  // Date filters
  report_days?: string; // 'today', 'yesterday', 'l7', 'l15', 'currentmonth', 'custom', 'all'
  custom_date?: string; // Start date for custom range (YYYY-MM-DD)
  custom_date_end?: string; // End date for custom range (YYYY-MM-DD)
  
  // Level-based filters
  report_level?: string; // '0', 'ac', 'interviewer', 'polingstation'
  ac_code?: number;
  interviewer_id?: string;
  
  // Quality status filters
  qualityreportstatus?: string; // 'autorejectstatus', 'shortinterviewstatus', 'audiorejectedstatus', etc.
  
  // Search filters
  server_id?: number;
  mobile_no?: string;
  status?: number; // Filter by status (20=rejected, 10=completed)
  audio_fail_reason?: string; // Filter by audio fail reason
  
  // Pagination
  page?: number;
  per_page?: number;
}

// Main rejection interview record interface
export interface RejectionInterviewRecord {
  server_id: number;
  interview_date: string;
  ac_code?: number;
  ac_name?: string;
  district_name?: string;
  pc_name?: string;
  ps_code?: number;
  ps_name?: string;
  interviewer_id?: string;
  supervisor_id?: string;
  user_id?: string;
  respondent_name?: string;
  mobile_no?: string;
  status: number;
  status_reason_reject?: number;
  fail_reason?: string;
  total_duration?: number;
  interview_duration_human?: string;
  audio_duration?: number;
  audio_qc_id?: string;
  audio_fail_reason?: string;
  qc_remark?: string;
  audio1_status?: number;
  audio1_status_label?: string;
  qc_recheck_status_audio?: number;
  qc_recheck_status_audio_label?: string;
  audio_qc_rejection_level?: number;
  qc_id?: string;
  audio_qc_complete_date?: string;
  audio_qc_status?: number;
  qc_audio_status?: number;
  qc_q2?: number;
  qc_q3?: number;
  qc_q4?: number;
  qc_q5?: number;
  qc_q6?: number;
  qc_q7?: number;
  qc_q8?: number;
  qc_q9?: number;
  // outcome_color?: string; // Column doesn't exist in MySQL
  // qc_scenario_color?: string; // Column doesn't exist in MySQL
  qc_outcome?: string;
  agency_id?: number;
  agency_name?: string;
  device_id?: string;
  start_time?: string;
  end_time?: string;
  created_at?: string;
  updated_at?: string;
  
  // Availability flags
  audio_available?: boolean;
  gps_available?: boolean;
  
  // Audio data
  audio1?: string;
}

// Pagination interface
export interface RejectionReportPagination {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
}

// Quality filter information
export interface QualityFilterInfo {
  type: string;
  description: string;
  status_codes: number[];
}

// Level filter information
export interface LevelFilterInfo {
  type: string;
  level_id?: string | number;
  total_rejections: number;
}

// Date range information
export interface DateRangeInfo {
  start_date: string;
  end_date: string;
  total_days: number;
}

// Summary statistics
export interface RejectionSummary {
  total_rejections: number;
  system_failures: number;
  gps_failures: number;
  audio_qc_failures: number;
  manual_rejections: number;
}

// Main response interface
export interface RejectionReportResponse {
  interviews: RejectionInterviewRecord[];
  pagination: RejectionReportPagination;
  filters_applied: Partial<RejectionReportQueryParams>;
  sorting: {
    field: string;
    direction: 'ASC' | 'DESC';
  };
  quality_filter?: QualityFilterInfo;
  level_filter?: LevelFilterInfo;
  date_range?: DateRangeInfo;
  summary?: RejectionSummary;
  message?: string;
}

// Status constants
export const REJECTION_STATUS = {
  REJECT: 20
} as const;

// Rejection reason constants
export const REJECTION_REASONS = {
  // System Rejection Reasons
  MIN_TIME: 21,                    // Short Interview
  REPEAT_MOBILE: 22,               // Duplicate Mobile
  LESS_GAP: 23,                    // Less Gap
  NO_AUDIO_NO_PHONE: 24,           // No Audio
  AUDIO: 25,                       // Audio QC Fail
  GPS: 26,                         // GPS Out of Range
  GPS_BULK: 27,                    // GPS Bulk Rejection
  AUDIO_INCONCLUSIVE: 36,          // Audio Inconclusive
  LESS_RTA: 39,                    // RTA Rejection
  OUT_OF_RANGE_POLING_STATION: 50, // PS Out of Range
  
  // Tele QC Rejection Reasons
  QC_WRONG_NUMBER: 31,             // Wrong Number
  QC_WRONG_NAME: 32,               // Wrong Name
  QC_NO_INTERVIEW: 33,             // No Interview
  QC_REFUSED: 34,                  // Refused
  QC_NOT_ASKED: 35,                // Not Asked
  QC_OTHER_62: 62,                 // Other QC reason
  QC_OTHER_63: 63                  // Other QC reason
} as const;

// Audio QC Options
export const AUDIO_QC_OPTIONS = {
  1: "Survey Conversation can be heard",
  2: "No Conversations",
  3: "Irrelevant Audios",
  4: "Can hear the Interviewer more than the respondent",
  7: "Can not hear the Response clearly",
  8: "Duplicate Audio",
  6: "Reject due to many can not hear the Response clearly",
} as const;

// Audio QC Rechecking Options
export const AUDIO_QC_RECHECKING_OPTIONS = {
  1: 'Survey conversation can be heard',
  2: 'Complete Audio blank',
  3: 'Irrelevant conversation',
  4: 'Gender Mismatch',
} as const;

// Audio Fail Reason Options based on audio_qc_rejection_level and qc_audio_status combinations
export const AUDIO_FAIL_REASONS = {
  'survey_conversation_gender': 'Survey Conversation can be heard | Gender Rejection',
  'survey_conversation_upcoming': 'Survey Conversation can be heard | Upcoming Election Rejection',
  'survey_conversation_2021_ae': 'Survey Conversation can be heard | 2021 AE Rejection',
  'survey_conversation_2024_election': 'Survey Conversation can be heard | 2024 Election Rejection',
  'no_conversation': 'No Conversation',
  'irrelevant_conversation': 'Irrelevant Conversation',
  'interviewer_more_than_respondent_gender': 'Can hear the interviewer more than the respondent | Gender Rejection',
  'interviewer_more_than_respondent_upcoming': 'Can hear the interviewer more than the respondent | Upcoming Election Rejection',
  'interviewer_more_than_respondent_2021_ae': 'Can hear the interviewer more than the respondent | 2021 AE Rejection',
  'interviewer_more_than_respondent_2024_election': 'Can hear the interviewer more than the respondent | 2024 Election Rejection',
  'cannot_hear_response_clearly_gender': 'Cannot hear the response clearly | Gender Rejection',
  'cannot_hear_response_clearly_upcoming': 'Cannot hear the response clearly | Upcoming Election Rejection',
  'cannot_hear_response_clearly_2021_ae': 'Cannot hear the response clearly | 2021 AE Rejection',
  'cannot_hear_response_clearly_2024_election': 'Cannot hear the response clearly | 2024 Election Rejection',
  'survey_conversation_cannot_hear_previous': 'Survey Conversation can be heard | Cannot hear the response clearly (Previous)',
  'duplicate_audio': 'Duplicate Audio',
  'interviewer_acting_as_respondent': 'Interviewer acting as respondent',
  'same_respondent_as_before': 'Same respondent as before'
} as const;

// Quality report status options
export const QUALITY_REPORT_STATUS = {
  'autorejectstatus': 'System Fail',
  'shortinterviewstatus': 'System Fail : Short Interview',
  'duplicatemobilenumberstatus': 'System Fail: Duplicate Mobile Number',
  'noaudionomobilestatus': 'System Fail: No Audio',
  'gpsrejectedstatus': 'GPS Check Fail',
  'autorejectedstatus': 'Audio QC Fail',
  'rtastatus': 'N+W+RTA Rejected (Manually)',
  'reautorejectedstatus': 'Audio Re-QC Fail',
  'qcrejectstatus': 'Tele QC Fail'
} as const;

// Report level options
export const REPORT_LEVELS = {
  '0': 'All',
  'ac': 'Ac Level',
  'interviewer': 'Interviewer Level',
  'polingstation': 'Poling Station Level'
} as const;

// Date range options
export const REPORT_DAYS = {
  'all': 'All',
  'today': 'Today',
  'yesterday': 'Yesterday',
  'dby': 'Day Before Yesterday',
  'l3': 'Last 3 Days',
  'l7': 'Last 7 Days',
  'l15': 'Last 15 Days',
  'currentmonth': 'Current Month',
  'custom': 'Custom Date'
} as const;

// Database result type
export interface RejectionDBResult {
  server_id: number;
  interview_date: string;
  ac_code?: number;
  ps_code?: number;
  interviewer_id?: string;
  supervisor_id?: string;
  user_id?: string;
  respondent_name?: string;
  mobile_no?: string;
  status: number;
  status_reason_reject?: number;
  total_duration?: number;
  audio_duration?: number;
  audio_qc_id?: string;
  audio1_status?: number;
  qc_recheck_status_audio?: number;
  audio_qc_rejection_level?: number;
  qc_id?: string;
  audio_qc_complete_date?: string;
  audio_qc_status?: number;
  qc_audio_status?: number;
  qc_q2?: number;
  qc_q3?: number;
  qc_q4?: number;
  qc_q5?: number;
  qc_q6?: number;
  qc_q7?: number;
  qc_q8?: number;
  qc_q9?: number;
  // outcome_color?: string; // Column doesn't exist in MySQL
  // qc_scenario_color?: string; // Column doesn't exist in MySQL
  agency_id?: number;
  device_id?: string;
  start_time?: string;
  end_time?: string;
  created_at?: string;
  updated_at?: string;
  
  // Related data from joins
  ac_name?: string;
  district_name?: string;
  pc_name?: string;
  ps_name?: string;
  agency_name?: string;
  
  // Audio data from instance table
  audio1?: string;
}
