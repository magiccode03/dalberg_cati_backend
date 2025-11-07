/**
 * Interview Log Interfaces
 * Based on interview_log_api.md specifications
 */

// Query parameters interface for interview log filtering
export interface InterviewLogQueryParams {
  // Basic filters
  agency_id?: number;
  server_id?: number;
  ac_code?: number;
  ps_code?: string; // Can be integer string or compound format (AC_CODE_PS_CODE)
  user_id?: string;
  interviewer_id?: number;
  device_id?: string;
  mobile_no?: string;
  
  // Date filtering (same as reports repository)
  interview_date?: string; // 'all', 'today', 'yesterday', 'dby', 'custom', 'l3', 'l7', 'l15', 'currentmonth'
  custom_date?: string; // Required when interview_date = 'custom'
  custom_date_end?: string; // Required when interview_date = 'custom'
  
  // QC Status filters - supports multiple selection
  audio_qc?: number[]; // 0=NA, 1=Pending, 2=Completed
  audio_qc_status?: number[]; // 0=NA, 1=Pass, 2=Fail, 3=Pending
  audio1_status?: number[]; // 1-8 (Audio QC fail reasons)
  qc_recheck_status_audio?: number[]; // 0=NA, 1=Pass, 2=Fail, 3=Pending
  
  // Interview status - supports multiple selection
  status?: number[]; // 0,10,20,30,40,50,60,70,80,90
  
  // Additional filters
  server_date?: string;
  start_time?: string;
  end_time?: string;
  broadcast_call_report?: string;
  broadcast_status?: number;
  // outcome_color?: string; // blue, green, red, amber // Column doesn't exist in MySQL
  // qc_scenario_color?: string; // blue, green, red, amber // Column doesn't exist in MySQL
  
  // Additional QC fields
  audio_1_quality?: number;
  qc_recheck_audio_value?: number;
  qc_scenario?: number;
  over_achievement?: number;
  collect_device_id?: string;
  
  // Pagination parameters
  page?: number; // Page number (default: 1)
  limit?: number; // Records per page (default: 50)
}

// Main interview record interface
export interface InterviewRecord {
  server_id: number;
  server_time?: string;
  server_date?: string;
  user_id?: string;
  form_id?: number;
  agency_id?: number;
  agency_name?: string;
  interviewer_id?: string;
  supervisor_id?: string;
  interview_date: string;
  device_id?: string;
  collect_device_id?: string;
  start_time?: string;
  end_time?: string;
  total_duration?: number;
  
  // Location details
  ac_code?: number;
  ac_name?: string;
  district_name?: string;
  pc_name?: string;
  ps_code?: number;
  ps_name?: string;
  
  // Respondent details
  respondent_name?: string;
  mobile_no?: string;
  gender?: number;
  gender_label?: string;
  age?: number;
  religion?: number;
  social_category?: number;
  locality_type?: number;
  
  // GPS data
  gps?: string;
  gps_accuracy?: number;
  
  // Photo status
  photo_ps?: number;
  photo_selfie?: number;
  
  // Interview status
  status: number;
  status_label: string;
  status_reason_reject?: string;
  
  // QC Status
  audio_qc?: number;
  audio_qc_label?: string;
  audio_qc_status?: number;
  audio_qc_status_label?: string;
  audio_qc_id?: string;
  audio1_status?: number;
  audio1_status_label?: string;
  qc_recheck_status_audio?: number;
  qc_recheck_status_audio_label?: string;
  
  // Tele QC
  tele_qc?: number;
  tele_qc_status?: number;
  tele_qc_id?: string;
  
  // GPS QC
  gps_qc_status?: number;
  
  // Additional QC fields
  audio_1_quality?: number;
  qc_recheck_audio_value?: number;
  qc_scenario?: number;
  // qc_scenario_color?: string; // Column doesn't exist in MySQL
  // outcome_color?: string; // Column doesn't exist in MySQL
  qc_outcome?: string;
  qc_id?: number;
  
  // Broadcast
  broadcast_call_report?: string;
  broadcast_status?: number;
  
  // Sample info
  sample_type?: string;
  weight?: number;
  over_achievement?: number;
  
  // Timestamps
  created_at?: string;
  updated_at?: string;
  
  // Availability flags
  gps_available?: boolean;
  ps_image_available?: boolean;
  selfie_image_available?: boolean;
  audio_playback_available?: boolean;
  
  // Audio data
  audio1?: string;
}

// Related data interfaces
export interface ACDetails {
  ac_code: number;
  ac_name: string;
  district_name: string;
  pc_name: string;
  agency_name: string;
  sample_target: number;
  achieved_count: number;
}

export interface PollingStationDetails {
  ps_code: number;
  ps_name: string;
  gps_lat?: number;
  gps_lng?: number;
}

export interface QCDetails {
  audio_qc_user?: string;
  audio_qc_date?: string;
  audio_qc_complete_date?: string;
  tele_qc_user?: string;
  tele_qc_date?: string;
  tele_qc_complete_date?: string;
}

// Single interview detail response

// Pagination interface
export interface Pagination {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
}

// Main response interface
export interface InterviewLogResponse {
  interviews: InterviewRecord[];
  filters_applied: Partial<InterviewLogQueryParams>;
  sorting: {
    field: string;
    direction: 'ASC' | 'DESC';
  };
  pagination: Pagination;
  message?: string;
}

// Status constants
export const INTERVIEW_STATUS = {
  INVALID: 0,          // Terminated
  VALID: 10,           // Valid
  REJECT: 20,          // Rejected
  RECEIVED: 30,        // GPS Check Pending
  UNDER_QC: 40,        // Under QC
  GPS_PASS: 50,        // GPS Check Passed
  QC_COMPLETED: 60,    // QC Completed
  UNDER_REQC: 70,      // Under Re-QC
  REQC_COMPLETED: 80,  // Re-QC Completed
  REMOVE_FROM_QC: 90   // Remove From QC
} as const;

export const QC_STATUS = {
  NOT_REQUIRED: 0,  // NA
  PASS: 1,          // Pass
  FAIL: 2,          // Fail
  PENDING: 3        // Pending
} as const;

export const AUDIO_QC_OPTIONS = {
  1: "Survey Conversation can be heard",
  2: "Complete Blank Audios",
  3: "Irrelevant Audios",
  4: "Only the Interviewer voice can be heard",
  5: "Interviewer acting as respondent",
  6: "Only Background voice",
  7: "Inconclusive",
  8: "Pre Recorded Audios"
} as const;

export const STATUS_REJECT_REASONS = {
  21: "Short Interview",
  22: "Duplicate Mobile",
  23: "Less Gap",
  24: "No Audio",
  25: "Audio reject",
  26: "GPS out of range",
  27: "GPS out of range- bulk",
  31: "Wrong Number",
  32: "Wrong Name",
  33: "NO_INTERVIEW",
  34: "NO_INTERVIEW",
  35: "NO_INTERVIEW",
  36: "Audio reject",
  39: "N+W+RTA",
  50: "Out of Range from PS",
  51: "Rejection due to more than 50% cancellation",
  61: "No response (ringing not attended/out of network, switched off etc)",
  62: "Refused",
  63: "NO_INTERVIEW"
} as const;

// Audio data response interface
export interface AudioDataResponse {
  ac_name?: string;
  ps_code?: number;
  server_id: number;
  interview_date: string;
  device_id?: string;
  interviewer_id?: string;
  status_label?: string;
  audio1?: string;
}

// Database result type
export interface InterviewDBResult {
  server_id: number;
  server_time?: string;
  server_date?: string;
  user_id?: string;
  form_id?: number;
  agency_id?: number;
  interviewer_id?: string;
  supervisor_id?: string;
  interview_date: string;
  device_id?: string;
  collect_device_id?: string;
  start_time?: string;
  end_time?: string;
  ac_code?: number;
  ps_code?: number;
  respondent_name?: string;
  mobile_no?: string;
  gender?: number;
  age?: number;
  religion?: number;
  social_category?: number;
  locality_type?: number;
  gps?: string;
  gps_accuracy?: number;
  photo_ps?: number;
  photo_selfie?: number;
  status: number;
  status_reason_reject?: string;
  audio_duration?: number;
  distancefrompolingstation?: number;
  audio?: number;
  audio_qc?: number;
  audio_qc_status?: number;
  audio_qc_id?: string;
  audio1_status?: number;
  qc_recheck_status_audio?: number;
  tele_qc?: number;
  tele_qc_status?: number;
  tele_qc_id?: string;
  gps_qc_status?: number;
  audio_1_quality?: number;
  qc_recheck_audio_value?: number;
  qc_scenario?: number;
  // qc_scenario_color?: string; // Column doesn't exist in MySQL
  // outcome_color?: string; // Column doesn't exist in MySQL
  qc_id?: number;
  broadcast_call_report?: string;
  broadcast_status?: number;
  sample_type?: string;
  weight?: number;
  over_achievement?: number;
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
