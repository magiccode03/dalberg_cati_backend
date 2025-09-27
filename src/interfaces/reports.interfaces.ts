/**
 * Reports Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for reports functionality
 * Based on comprehensive API documentation from ac_progress_api.md
 */

// Progress Report Interfaces - Comprehensive structure from MD documentation

// AC Level Progress Report Row
export interface IACProgressReportRow {
  ac_code: string;
  ac_name: string;
  district_name: string;
  pc_name: string;
  sc: number;
  muslim: number;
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
}

// PC Level Progress Report Row
export interface IPCProgressReportRow {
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
}

// Polling Station Level Progress Report Row
export interface IPollingStationProgressReportRow {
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
}

// Interviewer Level Progress Report Row
export interface IInterviewerProgressReportRow {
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
}

// Union type for all progress report rows
export type IProgressReportRow = IACProgressReportRow | IPCProgressReportRow | IPollingStationProgressReportRow | IInterviewerProgressReportRow;

export interface IProgressReportSummary {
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

export interface IProgressReport {
  summary: IProgressReportSummary;
  data: IProgressReportRow[];
}

// Reject Report Interfaces
export interface IRejectReportRow {
  server_id: number;
  interview_date: string;
  start_time: string;
  end_time: string;
  total_duration: number;
  respondent_name: string;
  mobile_no: string;
  status: number;
  status_reason_reject: number;
  ac_code: number;
  ac_name: string;
  ps_code: number;
  polling_station_name: string;
  interviewer_id: string;
  supervisor_id: string;
  rejection_reason_text: string;
}

export interface IRejectReportSummary {
  rejection_summary: { [key: string]: number };
  status_summary: { [key: string]: number };
  total_rejected: number;
}

export interface IRejectReport {
  filters: {
    report_days?: string;
    ac_code?: number;
    interviewer_id?: string;
    status_reason_reject?: number;
  };
  rejected_interviews: IRejectReportRow[];
  rejection_summary: { [key: string]: number };
  status_summary: { [key: string]: number };
  total_rejected: number;
}

// Filter Interfaces
export interface IProgressReportFilters {
  report_level?: string;
  report_days?: string;
  type?: string;
  level?: string;
  custom_date?: string;
  custom_date_end?: string;
  agency_id?: number | number[];
  ac_code?: number;
}

export interface IRejectReportFilters {
  report_days?: string;
  ac_code?: number;
  interviewer_id?: string;
  status_reason_reject?: number;
}

// Service Interfaces
export interface IReportsService {
  getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport>;
  getRejectReport(filters: IRejectReportFilters): Promise<IRejectReport>;
  getACListForDropdown(agencyId: number): Promise<{ [key: string]: string }>;
  getAgencyList(): Promise<{ [key: string]: string }>;
}

// Repository Interfaces
export interface IReportsRepository {
  getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport>;
  getRejectReport(filters: IRejectReportFilters): Promise<IRejectReport>;
  getACListForDropdown(agencyId: number): Promise<{ [key: string]: string }>;
  getAgencyList(): Promise<{ [key: string]: string }>;
}