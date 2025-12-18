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
  user_type: 'qc_user' | 'data_entry_user';
  agency_id: number | null;
  agency_name: string | null;
  status: number;
  total_qc_assigned: number; // Total QC assignments
  total_qc_pass: number; // Total QC pass
  total_qc_fail: number; // Total QC fail
  total_qc_pending: number; // Total QC pending
  total_qc_completed: number; // Total QC completed
  ac_wise_statistics: ICatiQcUnifiedAcStatistics[];
}

/**
 * AC-wise statistics for Data Entry users
 */
export interface ICatiDataEntryAcStatistics {
  ac_code: number;
  ac_name: string;
  total_assigned: number; // Total data-entry assignments for this AC
  total_complete: number; // data_entry_status = 1
  total_pending: number; // data_entry_status = 0
}

/**
 * Data Entry user item
 */
export interface ICatiDataEntryUserItem {
  user_id: number;
  user_name: string;
  mobile_number: string;
  user_type: 'data_entry_user';
  agency_id: number | null;
  agency_name: string | null;
  status: number;
  total_assigned: number; // Total data-entry assignments
  total_complete: number; // Completed count
  total_pending: number; // Pending count
  ac_wise_statistics: ICatiDataEntryAcStatistics[];
}

export interface ICatiDataEntryUserItemSummary {
  overall_total_assigned: number;
  overall_total_complete: number;
  overall_total_pending: number;
}

export interface ICatiDataEntryUserStatisticsResponse {
  summary: ICatiDataEntryUserItemSummary;
  data: ICatiDataEntryUserItem[];
  pagination: IPagination;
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

export interface ICatiQcUnifiedUserItemSummary {
  overall_total_qc_assigned: number;
  overall_total_qc_pass: number;
  overall_total_qc_fail: number;
  overall_total_qc_pending: number;
  overall_total_qc_completed: number;
}
export interface ICatiQcUnifiedUserStatisticsResponse {
  summary: ICatiQcUnifiedUserItemSummary;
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
  data_entry_start_date?: string; // Filter by data-entry completion date range start
  data_entry_end_date?: string; // Filter by data-entry completion date range end
  page?: number;
  limit?: number;
  page_size?: number;
}

/**
 * CATI QC Unified user statistics details filters
 */
export interface ICatiQcUnifiedUserStatisticsDetailsFilters {
  user_id: number;
  page?: number;
  limit?: number;
}

/**
 * Repository interface
 */
export interface ICatiQcUnifiedUserStatisticsRepository {
  getCatiQcUnifiedUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiQcUnifiedUserStatisticsResponse>;
  getCatiQcUnifiedUserStatisticsDetails(filters: ICatiQcUnifiedUserStatisticsDetailsFilters): Promise<ICatiQcUnifiedUserStatisticsDetailsResponse>;
}

/**
 * Service interface
 */
export interface ICatiQcUnifiedUserStatisticsService {
  getCatiQcUnifiedUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiQcUnifiedUserStatisticsResponse>;
  getCatiQcUnifiedUserStatisticsDetails(filters: ICatiQcUnifiedUserStatisticsDetailsFilters): Promise<ICatiQcUnifiedUserStatisticsDetailsResponse>;
}

/**
 * CATI QC Unified User Statistics Details Item
 * Represents a single interview form filled by a QC user
 */
export interface ICatiQcUnifiedUserStatisticsDetailsItem {
  server_id: number; // id from cati_survey_calling_interview
  teleform_user_id: number;
  ac_code: number | null;
  ac_name: string | null;
  phone: string;
  call_attempt: number | null;
  call_date: Date | null;
  qc_complete_date: Date | null; // qc_complete_date from cati_survey_qc_log
  qc_pass: number; // 1 if qc_status = 1, else 0
  qc_fail: number; // 1 if qc_status = 2, else 0
  qc_pending: number; // 1 if qc_status = 3, else 0
  qc_status: number; // qc_status from cati_survey_qc_log
  start_time: string | null; // MIN(created_at) from cati_survey_qc_log
  end_time: string | null; // MAX(created_at) from cati_survey_qc_log
  talk_duration: number | null; // talk duration in seconds
  recordings: any; // JSON from call_reports.recordings
  audio_file: string | null; // audio file URL
}

/**
 * CATI QC Unified User Statistics Details Response
 */
export interface ICatiQcUnifiedUserStatisticsDetailsResponse {
  data: ICatiQcUnifiedUserStatisticsDetailsItem[];
  pagination: IPagination;
}
