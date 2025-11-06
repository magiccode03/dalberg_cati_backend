/**
 * CATI Dashboard Metrics Interface
 * For today's calling dashboard
 */
export interface ICatiDashboardMetrics {
  /** Total unique callers working today */
  total_callers: number;

  /** Days till now */
  days_till_now: number;

  /** Number of dials (status > 1) today */
  number_of_dials: number;

  /** Total IVR Duration in HH:MM:SS format */
  total_ivr_duration: string;

  /** Caller did not pick (call_ring_status = 2) */
  caller_did_not_pick: number;

  /** Total Talk Duration in HH:MM:SS format */
  total_talk_duration: string;

  /** Number does not exist (call_not_ring = 3) */
  number_does_not_exist: number;

  /** Respondent did not pick (call_ring_status = 2) */
  respondent_did_not_pick: number;

  /** Respondent picked the call (call_ring_status = 1) */
  respondent_picked_call: number;

  /** Picked and refused (q_call_status = 5) */
  picked_and_refused: number;

  /** Total number exhausted (status > 1) */
  total_number_exhausted: number;

  /** Picked and call continue (talk_duration > 180 from call_reports today) */
  picked_and_call_continue: number;

  /** Switched off (call_not_ring = 1) */
  switched_off: number;

  /** Picked up (call_ring_status = 1) */
  picked_up: number;

  /** Completed interview (status = 2) */
  completed_interview: number;

  /** Terminated interview (status = 6 OR status = 7) */
  terminated_interview: number;

  /** Incomplete interview (call_received = 1 AND final_submit = 0) */
  incomplete_interview: number;

  /** Ineligible interview (status = 5) */
  ineligible_interview: number;

  /** Ringing no response (call_ring_status = 1 AND q_call_status = 0) */
  ringing_no_response: number;

  /** Rejected (talk_duration < 180 from call_reports) */
  rejected: number;

  /** Number not reachable (call_not_ring = 2) */
  number_not_reachable: number;

  /** Form duration in seconds */
  total_form_duration: string;

  /** Pass - Count where qc_status = 1 and status = 2 */
  pass: number;

  /** Under QC - Count where (qc_status = 3 or qc_status IS NULL) and status = 2 */
  under_qc: number;

  /** QC Rejected - Count where qc_status = 2 and status = 2 */
  qc_rejected: number;

  /** Short Interview - Count where call_reports.talk_duration <= 180 and status = 2 */
  short_interview: number;

  /** Total caller data - Count from caller_master_data where status IN (0, 1) */
  total_caller_data: number;

  /** Total caller available - Count from caller_master_data where status = 1 */
  total_caller_available: number;
}

