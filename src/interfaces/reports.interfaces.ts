/**
 * Reports Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for reports functionality
 * Based on comprehensive API documentation from ac_performance_api.md
 */

// Performance Report Interfaces - Comprehensive structure from MD documentation

// AC Level Performance Report Row - Simplified structure
export interface IACPerformanceReportRow {
  ac_code: number;
  ac_name: string;
  pc_name: string;
  target_sample: number;
  interviewer: number;
  pscovered: number;
  total_interview: number;
  invalid: number;
  reject_auto: number;
  count_after_termination_and_rejection: number;
  interview_gps_pending: number;
  interview_gps_reject: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  valid: number;
  reject: number;
  sc: string;
  muslim: string;
  female_per: number;
  without_phone_per: number;
  sc_category_per: number;
  muslim_category_per: number;
  age_18_24_per: number;
  age_50_above_per: number;
  audio_qc_status: number;
  under_qc: number;
}

// PC Level Performance Report Row
export interface IPCPerformanceReportRow {
  pc_code: string;
  pc_name: string;
  target_sample: number;
  interviewer: number;
  pscovered: number;
  total_interview: number;
  invalid: number;
  interview_gps_pending: number;
  interview_gps_completed: number;
  interview_in_qc: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  interview_in_qc_complete: number;
  valid: number;
  reject: number;
  interview_gps_reject: number;
  reject_auto: number;
  reject_without_system: number;
  sent_for_1st_level: number;
  sent_for_1st_level_passed: number;
  '1st_level_passed_without_checking': number;
  sent_for_1st_level_failed: number;
  sent_for_1st_level_pending: number;
  sent_for_2nd_level: number;
  sent_for_2nd_level_passed: number;
  sent_for_2nd_level_failed: number;
  sent_for_2nd_level_pending: number;
  red: number;
  blue: number;
  amber: number;
  green: number;
  interview_male: number;
  interview_female: number;
  male_per: number;
  female_per: number;
  valid_with_qc: number;
  without_phone: number;
  without_phone_per: number;
  sc_category: number;
  sc_category_per: number;
  muslim_category: number;
  muslim_category_per: number;
  age_18_24: number;
  age_18_24_per: number;
  age_50_above: number;
  age_50_above_per: number;
  audio_qc_status: number;
  under_qc: number;
}

// Polling Station Level Performance Report Row
export interface IPollingStationPerformanceReportRow {
  polling_station_no: string;
  polling_station_name: string;
  ac_code: string;
  ac_name: string;
  target_sample: number;
  interviewer: number;
  total_interview: number;
  invalid: number;
  reject_auto: number;
  valid: number;
  reject: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  female_per: number;
  without_phone_per: number;
  sc_category_per: number;
  muslim_category_per: number;
  age_18_24_per: number;
  age_50_above_per: number;
  audio_qc_status: number;
  under_qc: number;
}

// Interviewer Level Performance Report Row
export interface IInterviewerPerformanceReportRow {
  interviewer_id: string;
  target_sample: number;
  no_of_ac: number;
  pscovered: number;
  total_interview: number;
  invalid: number;
  reject_auto: number;
  valid: number;
  reject: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  female_per: number;
  no_of_day: number;
  without_audio: number;
  average_per_day: number;
  min_achivement: number;
  max_achivement: number;
  without_phone_per: number;
  sc_category_per: number;
  muslim_category_per: number;
  age_18_24_per: number;
  age_50_above_per: number;
  audio_qc_status: number;
  under_qc: number;
}

// Quality Report Rows
export interface IACQualityReportRow {
  ac_code: string;
  ac_name: string;
  district_name: string;
  pc_name: string;
  target_sample: number;
  interviewer: number;
  total_interview: number;
  valid: number;
  valid_without_phone_per: number;
  assign_to_audioqc: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  reject: number;
  reject_auto: number;
  reject_short: number;
  reject_duplicatephone: number;
  reject_qc_audio: number;
  reject_rta: number;
  audio_qc_status: number;
}

export interface IPCQualityReportRow {
  pc_code: string;
  pc_name: string;
  target_sample: number;
  interviewer: number;
  total_interview: number;
  blue: number;
  qc_valid: number;
  valid: number;
  interview_gps_pending: number;
  interview_gps_completed: number;
  valid_without_phone: number;
  valid_without_phone_per: number;
  assign_to_qc: number;
  assign_to_teleqc: number;
  assign_to_audioqc: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  qc_reject: number;
  reject: number;
  reject_auto: number;
  reject_short: number;
  reject_gps_auto: number;
  reject_duplicatephone: number;
  reject_rta: number;
  reject_qc: number;
  reject_qc_audio: number;
  reject_qc_gps: number;
  audio_qc_status: number;
}

export interface IPollingStationQualityReportRow {
  polling_station_no: string;
  polling_station_name: string;
  ac_code: string;
  ac_name: string;
  target_sample: number;
  interviewer: number;
  total_interview: number;
  valid: number;
  valid_without_phone_per: number;
  assign_to_audioqc: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  reject: number;
  reject_auto: number;
  reject_short: number;
  reject_duplicatephone: number;
  reject_qc_audio: number;
  reject_rta: number;
  audio_qc_status: number;
}

export interface IInterviewerQualityReportRow {
  interviewer_id: string;
  total_interview: number;
  valid: number;
  valid_without_phone_per: number;
  assign_to_audioqc: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  reject: number;
  reject_auto: number;
  reject_short: number;
  reject_duplicatephone: number;
  reject_qc_audio: number;
  reject_rta: number;
  rejection_per: number;
  audio_qc_status: number;
}

// Union type for all performance report rows
export type IPerformanceReportRow = IACPerformanceReportRow | IPCPerformanceReportRow | IPollingStationPerformanceReportRow | IInterviewerPerformanceReportRow;

export interface IPerformanceReportSummary {
  sc: number;
  muslim: number;
  ac: number;
  target_sample_ac: number;
  district: number;
  target_sample_district: number;
  supervisor: number;
  interviewer: number;
  target_sample_interviewer: number;
  target_sample_supervisor: number;
  target_sample_pollingstation: number;
  avg_loi: number;
  pscovered: number;
  no_of_day: number;
  no_of_ac: number;
  total_interview: number;
  invalid: number;
  reject_auto: number;
  interview_gps_pending: number;
  interview_gps_completed: number;
  interview_in_qc: number;
  interview_in_qc_complete: number;
  interview_in_reqc: number;
  interview_in_reqc_complete: number;
  red: number;
  blue: number;
  amber: number;
  green: number;
  qc_valid: number;
  valid: number;
  valid_with_qc: number;
  assign_to_qc: number;
  assign_to_teleqc: number;
  assign_to_audioqc: number;
  qc_reject: number;
  interview_gps_reject: number;
  reject_without_system: number;
  reject: number;
  average_per_day: number;
  average_per_day_valid: number;
  valid_after_qc: number;
  sent_for_1st_level: number;
  sent_for_1st_level_passed: number;
  '1st_level_passed_without_checking': number;
  sent_for_1st_level_failed: number;
  sent_for_1st_level_pending: number;
  sent_for_2nd_level: number;
  sent_for_2nd_level_passed: number;
  sent_for_2nd_level_failed: number;
  sent_for_2nd_level_pending: number;
  reject_short: number;
  reject_duplicatephone: number;
  reject_rta: number;
  reject_qc: number;
  reject_qc_audio_blank: number;
  reject_qc_audio_gender: number;
  reject_qc_audio_irrelevant: number;
  reject_qc_audio_notclear: number;
  reject_qc_gps: number;
  audio_qc_status: number;
  under_qc: number;
  interview_male: number;
  interview_female: number;
  male_per: number;
  female_per: number;
  without_audio: number;
  without_audio_valid: number;
  valid_without_phone: number;
  valid_without_phone_per: number;
  without_phone: number;
  without_phone_per: number;
  sc_category: number;
  sc_category_per: number;
  muslim_category: number;
  muslim_category_per: number;
  age_18_24: number;
  age_18_24_per: number;
  age_50_above: number;
  age_50_above_per: number;
  rejection_per: number;
  min_achivement: number;
  max_achivement: number;
}

export interface IPerformanceReport {
  summary: IPerformanceReportSummary;
  data: IPerformanceReportRow[];
}


// Filter Interfaces
export interface IPerformanceReportFilters {
  report_level?: string;
  report_days?: string;
  type?: string;
  level?: string;
  custom_date?: string;
  custom_date_end?: string;
  ac_code?: number; // Optional for polingstation and interviewer levels (shows all records for that level when not provided)
  agency_id?: number | null; // For agency-wise filtering
  is_ppm_user?: boolean; // Flag to indicate if user is PPM (can see all data)
}


// Service Interfaces
export interface IReportsService {
  getPerformanceReport(filters: IPerformanceReportFilters): Promise<IPerformanceReport>;
  getACListForDropdown(report_days?: string, custom_date?: string, custom_date_end?: string, agency_id?: number | null, is_ppm_user?: boolean): Promise<IACDropdownItem[]>;
}

// AC List for Dropdown Interface
export interface IACDropdownItem {
  ac_code: number;
  ac_name: string;
  acnameandcode: string;
}

// Repository Interfaces
export interface IReportsRepository {
  getPerformanceReport(filters: IPerformanceReportFilters): Promise<IPerformanceReport>;
  getACListForDropdown(report_days?: string, custom_date?: string, custom_date_end?: string, agency_id?: number | null, is_ppm_user?: boolean): Promise<IACDropdownItem[]>;
}