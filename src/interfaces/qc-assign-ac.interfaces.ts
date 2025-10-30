/**
 * QC Assign AC Interfaces
 */

/**
 * QC Assign AC request interface
 */
export interface IQcAssignAcRequest {
  qc_id: number;
  ac_code: number;
}

/**
 * QC Assign AC result interface
 */
export interface IQcAssignAcResult {
  success: boolean;
  message: string;
  data?: {
    qc_id: number;
    ac_code: number;
    assigned_count: number;
    available_count: number;
    audio_qc_assigned_date?: string;
  };
}

/**
 * QC Unassign AC request interface
 */
export interface IQcUnassignAcRequest {
  qc_id: number;
  ac_code: number;
}

/**
 * QC Unassign AC result interface
 */
export interface IQcUnassignAcResult {
  success: boolean;
  message: string;
  data?: {
    qc_id: number;
    ac_code: number;
    unassigned_count: number;
  };
}

/**
 * QC User Interview Statistics item (per AC)
 */
export interface IQcUserInterviewStatisticsItem {
  ac_code: number;
  ac_name: string;
  total_assigned: number;
  total_pass: number;
  total_fail: number;
  total_pending: number;
}

/**
 * QC User Interview Statistics response
 */
export interface IQcUserInterviewStatistics {
  qc_id: number;
  data: IQcUserInterviewStatisticsItem[];
}

/**
 * QC Interview List item interface
 */
export interface IQcInterviewListItem {
  ac_code: number;
  ac_name: string;
  server_id: number;
}

/**
 * QC Interview List filters interface
 */
export interface IQcInterviewListFilters {
  qc_id: number;
  audio_qc_status?: number;
  gps_qc_status?: number;
  page?: number;
  limit?: number;
}

/**
 * QC Interview List response interface
 */
export interface IQcInterviewListResponse {
  data: IQcInterviewListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Update Interview QC Status interface
 */
export interface IUpdateInterviewQcStatus {
  audio_qc_status?: number;
  gps_qc_status?: number;
  audio_qc_rejection_level?: number;
  audio_qc_assigned_date?: string;
  qc_audio_status?: number;
  qc_q2?: number;
  qc_q3?: number;
  qc_q4?: number;
  qc_q5?: number;
  qc_q6?: number;
  qc_q7?: number;
  qc_q8?: number;
  qc_q9?: string;
  audio_qc_complete_date?: string;
  status_reason_reject?: number;
  status?: number;
}

/**
 * Update Interview QC Status result interface
 */
export interface IUpdateInterviewQcStatusResult {
  success: boolean;
  message: string;
  data?: {
    server_id: number;
    audio_qc_status?: number;
    gps_qc_status?: number;
  };
}

