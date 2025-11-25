/**
 * Unified User Statistics Interfaces
 * Combines telecaller and QC user data
 */

/**
 * AC-wise statistics
 */
export interface IUnifiedAcStatistics {
  ac_code: number;
  ac_name: string;
  total_assigned: number;
  call_attempted?: number; // For telecallers
  call_pending?: number; // For telecallers
  qc_pass?: number; // For QC users
  qc_fail?: number; // For QC users
  qc_pending?: number; // For QC users
}

/**
 * Unified user item
 */
export interface IUnifiedUserItem {
  user_id: number;
  user_name: string;
  mobile_number: string;
  user_type: 'telecaller' | 'qc_user' | 'data_entry' |'both';
  agency_id: number | null;
  agency_name: string | null;
  status: number;
  total_assigned: number;
  total_call_attempted?: number; // For telecallers
  total_call_pending?: number; // For telecallers
  total_qc_pass?: number; // For QC users
  total_qc_fail?: number; // For QC users
  total_qc_pending?: number; // For QC users
  ac_wise_statistics: IUnifiedAcStatistics[];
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
 * Unified user statistics response
 */
export interface IUnifiedUserStatisticsResponse {
  data: IUnifiedUserItem[];
  pagination: IPagination;
}

/**
 * Unified user statistics filters
 */
export interface IUnifiedUserStatisticsFilters {
  fill_form?: number; // 0 or 1 - include telecallers
  qc?: number; // 0 or 1 - include QC users
  data_entry?: number; // 0 or 1 - include Data Entry users
  agency_id?: number;
  ac_code?: number;
  teleform_user_id?: number;
  telecalling_group_id?: number;
  status?: number;
  search?: string;
  page?: number;
  limit?: number;
  page_size?: number;
}

/**
 * Repository interface
 */
export interface IUnifiedUserStatisticsRepository {
  getUnifiedUserStatistics(filters: IUnifiedUserStatisticsFilters): Promise<IUnifiedUserStatisticsResponse>;
}

/**
 * Service interface
 */
export interface IUnifiedUserStatisticsService {
  getUnifiedUserStatistics(filters: IUnifiedUserStatisticsFilters): Promise<IUnifiedUserStatisticsResponse>;
}

