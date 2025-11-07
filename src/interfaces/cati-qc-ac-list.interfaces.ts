/**
 * CATI QC AC List Interfaces
 */

/**
 * Individual AC with QC statistics
 */
export interface ICatiQcAcListItem {
  ac_code: number;
  ac_name: string;
  total_interviews: number;  // Total count of rows
  total_assigned: number;    // Count of qc_teleform_user_id > 0
  total_not_assigned: number; // Count of qc_teleform_user_id = 0 or NULL
  total_pass: number;         // Count of qc_status = 1 AND consent = 1 AND thanks_future > 0 AND status = 2
  total_fail: number;         // Count of qc_status = 2
  total_pending: number;      // Count of qc_status = 3
}

/**
 * Pagination interface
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
 * CATI QC AC List filters
 */
export interface ICatiQcAcListFilters {
  ac_code?: number;
  page?: number;
  pageSize?: number;
  limit?: number;
}

/**
 * CATI QC AC List response
 */
export interface ICatiQcAcListResponse {
  data: ICatiQcAcListItem[];
  pagination: IPagination;
}

/**
 * CATI QC AC List repository interface
 */
export interface ICatiQcAcListRepository {
  getAcList(filters: ICatiQcAcListFilters): Promise<ICatiQcAcListResponse>;
}

/**
 * CATI QC AC List service interface
 */
export interface ICatiQcAcListService {
  getAcList(filters: ICatiQcAcListFilters): Promise<ICatiQcAcListResponse>;
}

