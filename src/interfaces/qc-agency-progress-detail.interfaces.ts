/**
 * QC Agency Progress Detail Interfaces
 * Based on comprehensive API documentation from qc_agency_progress_report.md
 */

import { 
  QcAgencyProgressDetailFiltersDto,
  QcAgencyProgressDetailResponseDto,
  QcAgencyProgressDetailFilterOptionsDto,
  QcAgencyProgressDetailSearchDto
} from '@/dto/qc-agency-progress-detail.dto';

// Main Response Interface
export interface IQcAgencyProgressDetailResponse {
  success: boolean;
  data: QcAgencyProgressDetailResponseDto;
  message: string;
}

// Filter Options Response Interface
export interface IQcAgencyProgressDetailFilterOptionsResponse {
  success: boolean;
  data: QcAgencyProgressDetailFilterOptionsDto;
  message: string;
}

// Service Interfaces
export interface IQcAgencyProgressDetailService {
  getProgressDetail(filters: QcAgencyProgressDetailFiltersDto, agencyId?: number): Promise<IQcAgencyProgressDetailResponse>;
  getFilterOptions(agencyId?: number, acCode?: number): Promise<IQcAgencyProgressDetailFilterOptionsResponse>;
  getProgressDetailForDownload(filters: QcAgencyProgressDetailFiltersDto, agencyId?: number): Promise<IQcAgencyProgressDetailDownloadResult>;
}

// Repository Interfaces
export interface IQcAgencyProgressDetailRepository {
  getProgressDetail(filters: QcAgencyProgressDetailSearchDto, agencyId?: number): Promise<{
    interviews: any[];
    totalCount: number;
  }>;
  getProgressDetailForDownload(filters: QcAgencyProgressDetailSearchDto, agencyId?: number): Promise<any[]>;
  getFilterOptions(agencyId?: number, acCode?: number): Promise<QcAgencyProgressDetailFilterOptionsDto>;
  getQcUserIds(agencyId?: number): Promise<number[]>;
  getInterviewDates(agencyId?: number): Promise<string[]>;
  getAcCodes(agencyId?: number): Promise<Array<{ ac_code: number; ac_name: string }>>;
  getInterviewerIds(agencyId?: number, acCode?: number): Promise<Array<{ interviewer_id: string; interviewer_name: string }>>;
  getQcDates(agencyId?: number): Promise<string[]>;
  getQcUsers(agencyId?: number): Promise<Array<{ qc_id: number; qc_name: string }>>;
}

export interface IQcAgencyProgressDetailDownloadResult {
  filename: string;
  csvContent: string;
  totalCount: number;
}

// Database Result Interfaces
export interface IQcAgencyProgressDetailInterviewResult {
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
  gender: number;
  age: number;
  mobile_no: string;
  social_category: number;
  religion: number;
  audio_qc_complete_date: string;
  audio_qc_id: number;
  qc_rejection_level: number;
  qc_audio_status: number;
  tele_qc_complete_date: string;
  tele_qc_status: number;
  tele_qc_id: number;
  qc_scenario_color: string;
  outcome_color: string;
  gps_qc_status: number;
  broadcast_status: number;
  agency_id: number;
  tele_qc: number;
  audio_qc: number;
  status: number;
  status_reason_reject: number;
  submission_token: string;
  audio: number;
  audio_duration: number;
  start_time: string;
  end_time: string;
  gps_lat: string;
  gps_lng: number;
  gps: string;
  qc_scenario: number;
  manual_qc: number;
  call_recordings: any;
  audio_file: string;
  talk_duration: number;
  fail_resson: string;
}

// QC User Interface
export interface IQcUser {
  qc_id: number;
  name: string;
  agency_id: number;
  tele: number;
  audio: number;
}

// Master Data Interfaces
export interface IAcMaster {
  ac_code: number;
  ac_name: string;
  district_name: string;
  pc_name: string;
  agency_id: number;
}

export interface IPollingStationMaster {
  ps_code: string;
  ps_name: string;
  ac_code: number;
}

export interface IInterviewerMaster {
  interviewer_id: string;
  interviewer_name: string;
  ac_code: number;
  agency_id: number;
}

// Search Parameters Interface
export interface IQcAgencyProgressDetailSearchParams {
  server_id?: number;
  interview_date?: string;
  ac_code?: number;
  interviewer_id?: string;
  qc_date?: string | string[];
  qc_id?: number;
  audio_qc_status?: number[];
  audio1_status?: number[];
  qc_scenario_color?: string[];
  outcome_color?: string[];
  audio_1_quality?: number[];
  gps_qc_status?: number[];
  tele_qc_status?: number[];
  broadcast_status?: number[];
  agency_id?: number;
  qcids?: number[];
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// Pagination Interface
export interface IQcAgencyProgressDetailPagination {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

// Sorting Interface
export interface IQcAgencyProgressDetailSorting {
  field: string;
  direction: 'ASC' | 'DESC';
}

// Filter Options Interface
export interface IQcAgencyProgressDetailFilterOptions {
  interview_dates: string[];
  ac_codes: Array<{ ac_code: number; ac_name: string }>;
  interviewer_ids: Array<{ interviewer_id: string; interviewer_name: string }>;
  qc_dates: string[];
  qc_users: Array<{ qc_id: number; qc_name: string }>;
  qc_status_options: Array<{ value: number; label: string }>;
  audio1_status_options: Array<{ value: number; label: string }>;
  qc_scenario_color_options: Array<{ value: string; label: string }>;
  fail_resson_options: Array<{ value: string; label: string }>;
}

// Status Mapping Interfaces
export interface IQcStatusMapping {
  [key: number]: string;
}

export interface IQcScenarioColorMapping {
  [key: string]: string;
}

export interface IGenderMapping {
  [key: number]: string;
}

// Query Builder Interface
export interface IQcAgencyProgressDetailQueryBuilder {
  buildBaseQuery(): string;
  addFilters(filters: IQcAgencyProgressDetailSearchParams): string;
  addPagination(page: number, pageSize: number): string;
  addSorting(sortBy: string, sortOrder: 'ASC' | 'DESC'): string;
  addAgencyFilter(agencyId: number): string;
  addQcUserFilter(qcUserIds: number[]): string;
}

// Error Response Interface
export interface IQcAgencyProgressDetailErrorResponse {
  success: false;
  message: string;
  errors?: { [key: string]: string[] };
  statusCode: number;
}

// Success Response Interface
export interface IQcAgencyProgressDetailSuccessResponse {
  success: true;
  data: QcAgencyProgressDetailResponseDto;
  message: string;
}

// Union Response Type
export type IQcAgencyProgressDetailApiResponse = 
  | IQcAgencyProgressDetailSuccessResponse 
  | IQcAgencyProgressDetailErrorResponse;
