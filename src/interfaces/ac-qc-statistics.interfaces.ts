/**
 * AC-wise QC Statistics Interfaces
 */

/**
 * AC QC Statistics item
 */
export interface IAcQcStatisticsItem {
  ac_code: number;
  ac_name: string;
  agency_name: string | null;
  sample: number;
  checker_ids: string; // Comma-separated QC user IDs
  allotted: number;
  completed: number;
  accepted: number;
  rejected: number;
  under_qc: number;
}

/**
 * Pagination info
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
 * AC QC Statistics response
 */
export interface IAcQcStatisticsResponse {
  data: IAcQcStatisticsItem[];
  pagination: IPagination;
}

/**
 * AC QC Statistics filters
 */
export interface IAcQcStatisticsFilters {
  ac_code?: number;
  agency_id?: number;
  qc_id?: number;
  page?: number;
  page_size?: number;
  limit?: number;
}

/**
 * AC QC Statistics repository interface
 */
export interface IAcQcStatisticsRepository {
  getAcQcStatistics(filters: IAcQcStatisticsFilters): Promise<IAcQcStatisticsResponse>;
}

/**
 * AC QC Statistics service interface
 */
export interface IAcQcStatisticsService {
  getAcQcStatistics(filters: IAcQcStatisticsFilters): Promise<IAcQcStatisticsResponse>;
}

