/**
 * CATI AC QC Statistics Interfaces
 * Provides AC-wise QC statistics for CATI surveys
 */

/**
 * CATI AC QC Statistics item
 */
export interface ICatiAcQcStatisticsItem {
  ac_code: number;
  ac_name: string;
  agency_name: string | null;
  sample: number; // Total sample size for this AC
  checker_ids: string; // Comma-separated list of QC user IDs with pending QC work
  allotted: number; // Total QC assignments for this AC
  completed: number; // Total QC completed (accepted + rejected)
  accepted: number; // Total QC accepted
  rejected: number; // Total QC rejected
  under_qc: number; // Total QC pending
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
 * CATI AC QC Statistics response
 */
export interface ICatiAcQcStatisticsResponse {
  data: ICatiAcQcStatisticsItem[];
  pagination: IPagination;
}

/**
 * CATI AC QC Statistics filters
 */
export interface ICatiAcQcStatisticsFilters {
  ac_code?: number;
  agency_id?: number;
  qc_id?: number;
  page?: number;
  limit?: number;
  page_size?: number;
}

/**
 * Repository interface
 */
export interface ICatiAcQcStatisticsRepository {
  getCatiAcQcStatistics(filters: ICatiAcQcStatisticsFilters): Promise<ICatiAcQcStatisticsResponse>;
}

/**
 * Service interface
 */
export interface ICatiAcQcStatisticsService {
  getCatiAcQcStatistics(filters: ICatiAcQcStatisticsFilters): Promise<ICatiAcQcStatisticsResponse>;
}
