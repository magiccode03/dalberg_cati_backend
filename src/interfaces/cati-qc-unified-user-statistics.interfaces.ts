/**
 * CATI QC Unified User Statistics Interfaces
 * Combines telecaller and QC user data with CATI QC specific filters
 */

/**
 * AC-wise statistics for CATI QC
 */
export interface ICatiQcUnifiedAcStatistics {
  ac_code: number;
  ac_name: string;
  qc_total_assigned: number; // Total QC assignments for this AC
  qc_completed: number; // Total QC completed (pass + fail) for this AC
  qc_pass: number; // QC pass count
  qc_fail: number; // QC fail count
  qc_pending: number; // QC pending count
}

/**
 * CATI QC Unified user item
 */
export interface ICatiQcUnifiedUserItem {
  user_id: number;
  user_name: string;
  mobile_number: string;
  user_type: 'qc_user';
  agency_id: number | null;
  agency_name: string | null;
  status: number;
  total_qc_assigned: number; // Total QC assignments
  total_qc_pass: number; // Total QC pass
  total_qc_fail: number; // Total QC fail
  total_qc_pending: number; // Total QC pending
  ac_wise_statistics: ICatiQcUnifiedAcStatistics[];
}

/**
 * Pagination
 */
export interface IPagination {
  current_page: number;
  total_pages: number;
  total_count: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
}

/**
 * CATI QC Unified user statistics response
 */
export interface ICatiQcUnifiedUserStatisticsResponse {
  data: ICatiQcUnifiedUserItem[];
  pagination: IPagination;
}

/**
 * CATI QC Unified user statistics filters
 */
export interface ICatiQcUnifiedUserStatisticsFilters {
  fill_form?: number; // 0 or 1 - include telecallers
  qc?: number; // 0 or 1 - include QC users
  agency_id?: number;
  ac_code?: number;
  teleform_user_id?: number;
  status?: number;
  search?: string;
  qc_complete_start_date?: string; // Filter by QC completion date range start
  qc_complete_end_date?: string; // Filter by QC completion date range end
  page?: number;
  limit?: number;
  page_size?: number;
}

/**
 * Repository interface
 */
export interface ICatiQcUnifiedUserStatisticsRepository {
  getCatiQcUnifiedUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiQcUnifiedUserStatisticsResponse>;
}

/**
 * Service interface
 */
export interface ICatiQcUnifiedUserStatisticsService {
  getCatiQcUnifiedUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiQcUnifiedUserStatisticsResponse>;
}
