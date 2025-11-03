/**
 * QC Interview Progress Detail Interfaces
 * Based on comprehensive API documentation from qc_interview_progress_report.md
 */

// Define DTOs locally to avoid import issues
export interface QcInterviewProgressDetailSearchDto {
  server_id?: number;
  interview_date?: string; // 'all', 'today', 'yesterday', 'dby', 'custom', 'l3', 'l7', 'l15', 'currentmonth'
  custom_date?: string; // Required when interview_date = 'custom'
  custom_date_end?: string; // Required when interview_date = 'custom'
  ac_code?: number;
  interviewer_id?: string;
  qc_date?: string | string[];
  qc_id?: number;
  audio_qc_status?: number[];
  audio1_status?: number[];
  qc_scenario_color?: string[];
  audio_fail_reason?: string;
  qc_outcome?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface QcInterviewProgressDetailFiltersDto extends QcInterviewProgressDetailSearchDto {}

export interface QcInterviewProgressDetailInterviewDto {
  server_id: number;
  interview_date: string;
  ac_code: number;
  ac_name: string;
  district_name: string;
  pc_name: string;
  ps_code: string;
  ps_name: string;
  interviewer_id: string;
  supervisor_id: string;
  user_id: number;
  respondent_name: string;
  gender: string;
  audio_qc_complete_date: string;
  audio_qc_status: string;
  audio_qc_id: string;
  audio1_status: string;
  qc_outcome: string;
  edit_available: boolean;
}

export interface QcInterviewProgressDetailPaginationDto {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface QcInterviewProgressDetailSortingDto {
  field: string;
  direction: 'ASC' | 'DESC';
}

export interface QcInterviewProgressDetailResponseDto {
  pagination: QcInterviewProgressDetailPaginationDto;
  filters_applied: Partial<QcInterviewProgressDetailSearchDto>;
  sorting: QcInterviewProgressDetailSortingDto;
  interviews: QcInterviewProgressDetailInterviewDto[];
}

export interface QcInterviewProgressDetailFilterOptionsDto {
  interview_dates: string[];
  ac_codes: Array<{ ac_code: number; ac_name: string }>;
  interviewer_ids: Array<{ interviewer_id: string; interviewer_name: string }>;
  qc_dates: string[];
  qc_users: Array<{ qc_id: number; qc_name: string }>;
  audio_qc_status_options: Array<{ value: number; label: string }>;
  audio1_status_options: Array<{ value: number; label: string }>;
  qc_scenario_color_options: Array<{ value: string; label: string }>;
}

// Main Response Interface
export interface IQcInterviewProgressDetailResponse {
  success: boolean;
  data: QcInterviewProgressDetailResponseDto;
  message: string;
}

// Filter Options Response Interface
export interface IQcInterviewProgressDetailFilterOptionsResponse {
  success: boolean;
  data: QcInterviewProgressDetailFilterOptionsDto;
  message: string;
}

// Service Interfaces
export interface IQcInterviewProgressDetailService {
  getProgressDetail(filters: QcInterviewProgressDetailFiltersDto, agencyId?: number): Promise<IQcInterviewProgressDetailResponse>;
  getFilterOptions(agencyId?: number, acCode?: number): Promise<IQcInterviewProgressDetailFilterOptionsResponse>;
}

// Repository Interfaces
export interface IQcInterviewProgressDetailRepository {
  getProgressDetail(filters: QcInterviewProgressDetailSearchDto, agencyId?: number): Promise<{
    interviews: any[];
    totalCount: number;
  }>;
  getFilterOptions(agencyId?: number, acCode?: number): Promise<QcInterviewProgressDetailFilterOptionsDto>;
  getQcUserIds(agencyId?: number): Promise<number[]>;
  getInterviewDates(agencyId?: number): Promise<string[]>;
  getAcCodes(agencyId?: number): Promise<Array<{ ac_code: number; ac_name: string }>>;
  getInterviewerIds(agencyId?: number, acCode?: number): Promise<Array<{ interviewer_id: string; interviewer_name: string }>>;
  getQcDates(agencyId?: number): Promise<string[]>;
  getQcUsers(agencyId?: number): Promise<Array<{ qc_id: number; qc_name: string }>>;
}

// Database Result Interfaces
export interface IQcInterviewProgressDetailInterviewResult {
  server_id: number;
  interview_date: string;
  ac_code: number;
  ac_name: string;
  district_name: string;
  pc_name: string;
  ps_code: string;
  ps_name: string;
  interviewer_id: string;
  supervisor_id: string;
  user_id: number;
  respondent_name: string;
  gender: string;
  audio_qc_complete_date: string;
  audio_qc_status: string;
  audio_qc_id: string;
  audio1_status: string;
  qc_outcome: string;
  edit_available: boolean;
}

// QC User Interface
export interface IQcUser {
  qc_id: number;
  name: string;
  agency_id: number;
  tele: number;
  audio: number;
}

// AC Master Interface
export interface IAcMaster {
  ac_code: number;
  ac_name: string;
  district_name: string;
  pc_name: string;
}

// Polling Station Master Interface
export interface IPollingStationMaster {
  ps_code: string;
  ps_name: string;
  gps_lat: string;
  gps_lng: string;
}

// Interviewer Master Interface
export interface IInterviewerMaster {
  interviewer_id: string;
  interviewer_name: string;
  agency_id: number;
}

// Search Parameters Interface
export interface IQcInterviewProgressDetailSearchParams {
  server_id?: number;
  interview_date?: string;
  ac_code?: number;
  interviewer_id?: string;
  qc_date?: string | string[];
  qc_id?: number;
  audio_qc_status?: number[];
  audio1_status?: number[];
  qc_scenario_color?: string[];
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// Filter Options Interface
export interface IQcInterviewProgressDetailFilterOptions {
  interview_dates: string[];
  ac_codes: Array<{ ac_code: number; ac_name: string }>;
  interviewer_ids: Array<{ interviewer_id: string; interviewer_name: string }>;
  qc_dates: string[];
  qc_users: Array<{ qc_id: number; qc_name: string }>;
  audio_qc_status_options: Array<{ value: number; label: string }>;
  audio1_status_options: Array<{ value: number; label: string }>;
  qc_scenario_color_options: Array<{ value: string; label: string }>;
}
