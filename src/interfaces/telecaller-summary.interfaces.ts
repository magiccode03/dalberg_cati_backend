/**
 * Telecaller Summary Interfaces
 * Per-telecaller detailed metrics with call reports integration
 */

/**
 * Telecaller summary filters
 */
export interface ITelecallerSummaryFilters {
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
 * Individual telecaller summary data
 */
export interface ITelecallerSummaryItem {
  caller_id: number;                          // teleform_user_id
  caller_name: string;                        // name from teleform_user
  caller_mobile_no: string;                   // mobile_number from teleform_user
  telecalling_group_id: number | null;        // telecalling_group_id from teleform_user
  telecalling_group_name: string;             // telecalling_group_name from telecalling_group table
  number_of_dials: number;                    // COUNT(status > 0)
  number_of_calls_connected: number;          // COUNT(call_ring_status = 1)
  talk_duration: string;                      // SUM(form_duration_seconds) as HH:MM:SS
  call_not_received_to_telecaller: number;    // COUNT(number_status = 3)
  ringing: number;                            // COUNT(number_status = 1)
  not_ringing: number;                        // COUNT(number_status = 2)
  switch_off: number;                         // COUNT(call_not_ring = 1)
  number_not_reachable: number;               // COUNT(call_not_ring = 2)
  number_does_not_exist: number;              // COUNT(call_not_ring = 3)
  picked: number;                             // COUNT(call_ring_status = 1)
  did_not_picked: number;                     // COUNT(call_ring_status = 2)
  continue: number;                           // COUNT(q_call_status = 1)
  refuse_to_respond: number;                  // COUNT(q_call_status = 3)
  call_back_later: number;                    // COUNT(q_call_status = 4)
  successful: number;                         // COUNT(resp_registered_voter=1 AND status=2)
  terminated: number;                         // COUNT((consent=2 OR resp_age<18 OR resp_registered_voter=2) AND status=2)
  incompleted: number;                        // COUNT(status > 2)
  ineligible: number;                         // COUNT(status = 5)
  call_date: string;                          // Latest call date (YYYY-MM-DD)
  less_than_180_sec: number;                  // COUNT(call_reports.talk_duration < 180)
  greater_than_180_sec: number;               // COUNT(call_reports.talk_duration >= 180)
  pass: number;                              // COUNT(qc_status = 1 AND status = 2)
  under_qc: number;                          // COUNT((qc_status = 3 OR NULL) AND status = 2)
  qc_rejected: number;                        // COUNT(qc_status = 2 AND status = 2)
  short_interview: number;                    // Dynamic: call_date < '2025-10-07' ? talk_duration <= 180 : talk_duration <= 60
}

/**
 * Telecaller summary response with pagination
 */
export interface ITelecallerSummaryResponse {
  data: ITelecallerSummaryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Telecaller summary repository interface
 */
export interface ITelecallerSummaryRepository {
  getTelecallerSummary(filters: ITelecallerSummaryFilters): Promise<ITelecallerSummaryResponse>;
}

/**
 * Telecaller summary service interface
 */
export interface ITelecallerSummaryService {
  getTelecallerSummary(filters: ITelecallerSummaryFilters): Promise<ITelecallerSummaryResponse>;
}

