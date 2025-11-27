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
 * Total records QC aggregated across all ACs
 */
export interface ICatiTotalQcRecordsItem {
  total_interviews: number;
  total_assigned: number;
  total_unassigned: number;
  total_pass: number;
  total_fail: number;
  total_pending: number;
}

export interface ICatiTotalQcRecordsResponse {
  data: ICatiTotalQcRecordsItem;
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
  zone_code_custom?: number;
  zone_name_custom?: string;
  zone_code?: number;
  zone_name?: string;
  district_code?: number;
  district_name?: string;
  pc_code?: number;
  pc_name?: string;
  ac_code?: number;
  ac_name?: string;
  mla_name?: string;
  agency_id?: number;
  teleform_user_id?: number;
  page?: number;
  pageSize?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface ICatiQcAcListItemSort {
  /** Field to sort by */
  field: keyof ICatiQcAcListItem;
  /** Sort direction */
  direction: 'ASC' | 'DESC';
}
/**
 * CATI Total qc record List filters
 */
export interface ICatiTotalQcListFilters {
  ac_code?: number;
  teleform_user_id?: number;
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
  getTotalRecordsQc(filters: ICatiTotalQcListFilters): Promise<ICatiTotalQcRecordsResponse>;
}

/**
 * CATI QC AC List service interface
 */
export interface ICatiQcAcListService {
  getAcList(filters: ICatiQcAcListFilters): Promise<ICatiQcAcListResponse>;
  getTotalRecordsQc(filters: ICatiTotalQcListFilters): Promise<ICatiTotalQcRecordsResponse>;
}

