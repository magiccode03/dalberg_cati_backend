/**
 * Telecaller Metrics Interfaces
 * Based on wbtele_poll2024 database schema
 */

/**
 * Telecaller metrics filters
 */
export interface ITelecallerMetricsFilters {
  ac_code?: number;
  teleform_user_id?: number;
  telecalling_group_id?: number;
  status?: number;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

/**
 * Number status metrics
 */
export interface INumberStatusMetrics {
  call_not_received_to_telecaller: number;  // number_status = 3
  ringing: number;                          // number_status = 1
  not_ringing: number;                      // number_status = 2
}

/**
 * Call not ring status metrics
 */
export interface ICallNotRingStatusMetrics {
  switch_off: number;             // call_not_ring = 1
  number_not_reachable: number;   // call_not_ring = 2
  number_does_not_exist: number;  // call_not_ring = 3
  call_not_ring_no_response: number; // call_not_ring (1,2,3) AND status = 4
}

/**
 * Call ring status metrics
 */
export interface ICallRingStatusMetrics {
  picked: number;          // call_ring_status = 1
  did_not_picked: number;  // call_ring_status = 2
  call_ring_no_response: number; // call_ring_status (1,2) AND status = 4
}

/**
 * Call status metrics
 */
export interface ICallStatusMetrics {
  continue: number;          // q_call_status = 1
  refuse_to_respond: number; // q_call_status = 3
  call_back_later: number;   // q_call_status = 4
}

/**
 * Caller performance metrics
 */
export interface ICallerPerformanceMetrics {
  total_callers: number;             // COUNT(DISTINCT teleform_user_id) WHERE status > 0
  number_of_dials_attempted: number; // COUNT(*) WHERE status > 0
  number_of_calls_connected: number; // COUNT(*) WHERE call_ring_status = 1
  total_talk_duration: string;       // SUM(form_duration_seco) formatted as HH:MM:SS
}

/**
 * Status metrics
 */
export interface IStatusMetrics {
  tele_no_response: number;  // status = 1
  partial_system: number;    // status = 4
  partial_tele: number;      // status = 3
  submitted: number;         // status = 2
}

/**
 * Interview metrics
 */
export interface IInterviewMetrics {
  successful: number;   // resp_registered_voter=1 AND status=2
  terminated: number;   // (consent=2 OR resp_age<18 OR resp_registered_voter=2) AND status=2
  incompleted: number;  // status > 2
  ineligible: number;   // status = 5
}

/**
 * Final status metrics
 */
export interface IFinalStatusMetrics {
  pass: number;              // qc_status = 1 and status = 2
  under_qc: number;          // (qc_status = 3 or null) and status = 2
  qc_rejected: number;       // qc_status = 2 and status = 2
  short_interview: number;  // call_reports.talk_duration <= 180 and status = 2
}

/**
 * IVR metrics from call_reports table
 */
export interface IIvrMetrics {
  total: number;                  // Total records from call_reports
  agent_unanswered: number;      // call_status = 7
  both_answered: number;          // call_status = 3
  cust_unans_agent_ans: number;   // call_status = 6
}

/**
 * Complete telecaller metrics response
 */
export interface ITelecallerMetrics {
  number_status: INumberStatusMetrics;
  call_not_ring_status: ICallNotRingStatusMetrics;
  call_ring_status: ICallRingStatusMetrics;
  call_status: ICallStatusMetrics;
  status_metrics: IStatusMetrics;
  caller_performance: ICallerPerformanceMetrics;
  interview_metrics: IInterviewMetrics;
  final_status: IFinalStatusMetrics;
  ivr_metrics: IIvrMetrics;
}

/**
 * Telecaller metrics response with pagination
 */
export interface ITelecallerMetricsResponse {
  success: boolean;
  data: ITelecallerMetrics;
  message: string;
  timestamp: string;
}

/**
 * Telecaller metrics repository interface
 */
export interface ITelecallerMetricsRepository {
  getTelecallerMetrics(filters: ITelecallerMetricsFilters): Promise<ITelecallerMetrics>;
}

/**
 * Telecaller metrics service interface
 */
export interface ITelecallerMetricsService {
  getTelecallerMetrics(filters: ITelecallerMetricsFilters): Promise<ITelecallerMetrics>;
}

