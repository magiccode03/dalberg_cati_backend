/**
 * AC Details Interfaces
 */

/**
 * AC Details item interface
 */
export interface IAcDetailsItem {
  ac_code: number;
  ac_name: string;
  total_interviews: number;
  total_assigned: number;
  total_not_assigned: number;
  total_pass: number;
  total_fail: number;
  total_pending: number;
}

/**
 * AC Details response interface
 */
export interface IAcDetailsResponse {
  qc_type: 'audio' | 'gps';
  data: IAcDetailsItem[];
  total_acs: number;
}

