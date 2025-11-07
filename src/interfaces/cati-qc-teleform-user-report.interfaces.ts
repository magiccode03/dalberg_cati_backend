export interface IPagination {
  current_page: number;
  total_pages: number;
  total_count: number;
  limit: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface ICatiQcTeleformUserReportFilters {
  ac_code?: number;
  qc_status?: number;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export interface ICatiQcTeleformUserReportItem {
  teleform_user_id: number;
  caller_name: string;
  ac_code: number;
  ac_name: string;
  
  // QC Assignment Statistics
  total_assigned: number;
  qc_assign_date: string | null;
  
  // QC Status Breakdown
  qc_pending: number;        // qc_status = 3
  qc_pass: number;          // qc_status = 1 AND consent = 1 AND thanks_future > 0 AND status = 2
  qc_fail: number;          // qc_status = 2
  qc_not_assigned: number;  // qc_status IS NULL OR qc_status = 0
  
  // QC Completion Statistics
  qc_completed: number;     // qc_status IN (1, 2)
  qc_complete_date: string | null;
  
  // QC Quality Metrics
  qc_rejection_level: number | null;
  avg_qc_score: number | null; // Average of qc_q_intro, qc_q12, qc_q11, qc_q16, qc_q14, qc_q28
  
  // Re-QC Statistics
  re_qc_assigned: number;   // re_qc = 1
  re_qc_completed: number;  // re_qc_status IN (1, 2)
  re_qc_pass: number;       // re_qc_status = 1
  re_qc_fail: number;       // re_qc_status = 2
  
  // Time-based Metrics
  avg_qc_time_days: number | null; // Average days between qc_assign_date and qc_complete_date
  fastest_qc_days: number | null;  // Minimum days for QC completion
  slowest_qc_days: number | null;  // Maximum days for QC completion
  
  // Recent Activity
  last_qc_activity: string | null; // Most recent qc_complete_date or qc_assign_date
  active_qc_count: number;         // Current pending QC assignments
}

export interface ICatiQcTeleformUserReportResponse {
  success: boolean;
  message: string;
  data: {
    reports: ICatiQcTeleformUserReportItem[];
    pagination: IPagination;
    summary: {
      total_teleform_users: number;
      total_qc_assigned: number;
      total_qc_completed: number;
      total_qc_pending: number;
      total_qc_pass: number;
      total_qc_fail: number;
      avg_qc_completion_rate: number;
      by_ac: Array<{
        ac_code: number;
        ac_name: string;
        teleform_users: number;
        total_assigned: number;
        qc_completion_rate: number;
      }>;
    };
  };
}

export interface ICatiQcTeleformUserAggregatedReportItem {
  teleform_user_id: number;
  caller_name: string;
  assigned_acs: Array<{
    ac_code: number;
    ac_name: string;
    assigned_count: number;
    qc_pending: number;
    qc_pass: number;
    qc_fail: number;
    qc_completed: number;
  }>;
  
  // Aggregated totals across all ACs
  total_assigned: number;
  qc_pending: number;
  qc_pass: number;
  qc_fail: number;
  qc_not_assigned: number;
  qc_completed: number;
  
  // QC Quality Metrics (averaged)
  qc_rejection_level: number | null;
  avg_qc_score: number | null;
  
  // Re-QC Statistics (aggregated)
  re_qc_assigned: number;
  re_qc_completed: number;
  re_qc_pass: number;
  re_qc_fail: number;
  
  // Time-based Metrics (averaged)
  avg_qc_time_days: number | null;
  fastest_qc_days: number | null;
  slowest_qc_days: number | null;
  
  // Activity Tracking
  last_qc_activity: string | null;
  active_qc_count: number;
  
  // Performance Metrics
  qc_completion_rate: number;
  qc_pass_rate: number;
  avg_assignments_per_ac: number;
}

export interface ICatiQcTeleformUserAggregatedReportResponse {
  success: boolean;
  message: string;
  data: {
    reports: ICatiQcTeleformUserAggregatedReportItem[];
    pagination: IPagination;
    summary: {
      total_teleform_users: number;
      total_acs_covered: number;
      total_qc_assigned: number;
      total_qc_completed: number;
      total_qc_pending: number;
      total_qc_pass: number;
      total_qc_fail: number;
      avg_qc_completion_rate: number;
      avg_assignments_per_user: number;
      top_performers: Array<{
        teleform_user_id: number;
        caller_name: string;
        qc_completion_rate: number;
        total_assigned: number;
      }>;
    };
  };
}
