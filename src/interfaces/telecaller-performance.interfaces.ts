/**
 * Telecaller Performance Metrics Interface
 * For overall telecaller performance dashboard
 */
export interface ITelecallerPerformanceMetrics {
  // Caller Performance Metrics
  total_callers: number;
  number_of_dials: number;
  caller_did_not_pick: number;
  days_till_now: number;
  total_ivr_duration: string;  // Format: "HH:MM:SS"
  total_talk_duration: string; // Format: "HH:MM:SS"
  
  // Call Reports Metrics
  call_connected: number;
  
  // Call Dial Status Metrics
  call_not_received: number;
  ringing: number;
  not_ringing: number;
  no_response: number;
  
  // Not Ringing Breakdown
  switch_off: number;
  number_not_reachable: number;
  number_does_not_exist: number;
  not_ringing_no_response: number;
  
  // Ringing Breakdown
  picked: number;
  did_not_picked: number;
  ringing_no_response: number;
  
  // Ringing Picked Breakdown
  call_continue: number;
  wrong_number: number;
  reschedule_call: number;
  picked_no_response: number;
  
  // Additional Call Status Metrics
  switched_off: number;
  picked_up: number;
  picked_and_refused: number;
  completed_interview: number;
  
  // Interview Metrics
  number_exhausted: number;
  successful_interview: number;
  incomplete_interview: number;
  reject_interview: number;
}

/**
 * Day-wise Performance Metrics Interface
 */
export interface IDaywisePerformanceMetrics {
  date: string;
  metrics: ITelecallerPerformanceMetrics;
}

/**
 * Telecaller Performance Filters Interface
 */
export interface ITelecallerPerformanceFilters {
  teleform_user_id?: number;
  ac_code?: number;
  filter?: 'today' | 'week';
  date?: string;
  start_date?: string;
  end_date?: string;
  days?: number;
}

