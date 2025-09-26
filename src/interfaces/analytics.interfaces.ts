/**
 * Analytics Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for analytics functionality
 */

export interface IDashboardOverview {
  survey_start_date: string | null;
  survey_end_date: string | null;
  total_no_of_days: number;
  total_sample_to_be_achieved: number;
  total_interviews_conducted: number;
  total_valid_interviews: number;
  balance_sample_to_be_achieved: number;
  interviewers_on_field: number;
  total_rejections: number;
}

export interface IStatusBreakdown {
  gps_check_pending: number;
  under_qc: number;
  due_to_auto_checks: number;
  due_to_tbc: number;
  due_to_gps_checks: number;
  interviews_without_phone: number;
}

export interface IACProgress {
  acs_yet_to_start: number;
  acs_in_progress: number;
  acs_completed: number;
  min_sample_per_ac: number;
  ac_sample: number;
}

export interface IPollingStationsProgress {
  total_polling_stations_sampled: number;
  polling_stations_yet_to_start: number;
  polling_stations_in_progress: number;
  polling_stations_completed: number;
  ps_sample: number;
}

export interface ISurveyDates {
  survey_start_date: string | null;
  survey_end_date: string | null;
  total_no_of_days: number;
}

export interface ISampleStatistics {
  total_sample_to_be_achieved: number;
  total_interviews_conducted: number;
  total_valid_interviews: number;
  balance_sample_to_be_achieved: number;
}

// QC Interfaces
export interface IQCFailReportRow {
  row_label: string;
  audio1_status: number;
  completed_interviews: number;
  passed: number;
  rejected: number;
  rejected_at_qc_audio_status: number;
  reject_on_not_matched_logic: number;
  reject_on_gender: number;
  reject_on_caste: number;
  reject_on_2025_pref_party: number;
  reject_on_2020_ae_party: number;
  reject_on_2024_pe_party: number;
  no_audio: number;
}

export interface IQCFailReportGrandTotal {
  completed_interviews: number;
  passed: number;
  rejected: number;
  rejected_at_qc_audio_status: number;
  reject_on_not_matched_logic: number;
  reject_on_gender: number;
  reject_on_caste: number;
  reject_on_2025_pref_party: number;
  reject_on_2020_ae_party: number;
  reject_on_2024_pe_party: number;
  no_audio: number;
}

export interface IQCFailReport {
  qc_fail_report: IQCFailReportRow[];
  grand_total: IQCFailReportGrandTotal;
}

// GPS Interfaces
export interface IGPSCoordinate {
  server_id: number;
  gps: string;
  status: number;
  app_instance_id: number;
  start_time: string;
}

export interface IInterviewDetail {
  server_id: number;
  interview_date: string;
  start_time: string;
  end_time: string;
  total_duration: number;
  respondent_name: string;
  mobile_no: string;
  age: number;
  gender: number;
  gps: string;
  gps_lat: number;
  gps_lng: number;
  status: number;
  audio1: string;
  audio2: string;
  audio3: string;
  audio4: string;
  audio5: string;
  audio1_status: number;
  audio_qc_status: number;
  qc_recheck_status_audio: number;
  ac_code: number;
  ps_code: number;
  interviewer_id: string;
  supervisor_id: string;
  ac_name: string;
  polling_station_name: string;
  formatted_gps?: string;
  marker_color?: string;
  status_label?: string;
}

// Demographic Interfaces
export interface IGenderWiseDemographicRow {
  ac_code: number;
  ac_name: string;
  male_min_sample: number;
  female_min_sample: number;
  male_covered: number;
  female_covered: number;
  sample_achieved: number;
}

export interface IGenderWiseDemographicSummary {
  total_sample_achieved: number;
  total_male_quota: number;
  total_female_quota: number;
  total_male_covered: number;
  total_female_covered: number;
  total_male_balance: number;
  total_female_balance: number;
}

export interface IGenderWiseDemographic {
  constituencies: IGenderWiseDemographicRow[];
  summary: IGenderWiseDemographicSummary;
}

// Settings Interfaces
export interface ISampleSizeSetting {
  id: number;
  total_sample: number;
  ac_sample: number;
  pollingstation_sample: number;
  pollingstation_overdraft_limit: number;
  enumerator_sample: number;
  female_quota: number;
  ps_cricle_radius: number;
}

export interface ISurveyDatesSetting {
  id: number;
  survey_start_date: string;
  survey_end_date: string;
}

export interface IProjectThemeSetting {
  id: number;
  qc_theme: string;
  client_theme: string;
  pmt_theme: string;
  quality_theme: string;
}

// Reports Interfaces
export interface IProgressReportRow {
  ac_code?: number;
  ac_name?: string;
  interviewer_id?: string;
  ps_code?: number;
  polling_station_name?: string;
  total_interviews: number;
  valid_interviews: number;
  rejected_interviews: number;
  pending_interviews: number;
  total_interviewers?: number;
  total_polling_stations?: number;
  first_interview_date?: string;
  last_interview_date?: string;
}

export interface IProgressReportSummary {
  total_interviews: number;
  valid_interviews: number;
  rejected_interviews: number;
  pending_interviews: number;
}

export interface IProgressReport {
  report_level: string;
  filters: {
    report_days?: string;
    ac_code?: number;
    interviewer_id?: string;
    ps_code?: number;
  };
  data: IProgressReportRow[];
  summary: IProgressReportSummary;
  total_records: number;
}

// Service Interfaces
export interface IAnalyticsService {
  getDashboardOverview(): Promise<IDashboardOverview>;
  getStatusBreakdown(): Promise<IStatusBreakdown>;
  getACProgress(minSamplePerAC: number, acSample: number): Promise<IACProgress>;
  getPollingStationsProgress(psSample: number): Promise<IPollingStationsProgress>;
  getSurveyDates(): Promise<ISurveyDates>;
  getSampleStatistics(): Promise<ISampleStatistics>;
  getQCFailReport(agencyId: number): Promise<IQCFailReport>;
  getReQCFailReport(agencyId: number): Promise<IQCFailReport>;
  getCombinedQCReport(agencyId: number): Promise<any>;
  getGPSMapData(filters: IGPSSearchFilters): Promise<any>;
  getInterviewDetail(serverId: number, fId?: number): Promise<IInterviewDetail>;
  getGenderWiseDemographic(): Promise<IGenderWiseDemographic>;
  getAgeWiseDemographic(): Promise<any>;
  getReligionWiseDemographic(): Promise<any>;
  getSocialCategoryWiseDemographic(): Promise<any>;
  getCasteWiseDemographic(): Promise<any>;
  getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport>;
  getRejectReport(filters: IRejectReportFilters): Promise<any>;
  getSampleSizeSetting(): Promise<ISampleSizeSetting[]>;
  getSurveyDatesSetting(): Promise<ISurveyDatesSetting[]>;
  getProjectThemeSetting(): Promise<IProjectThemeSetting[]>;
  getQuestionTypeSetting(): Promise<any>;
}

// Filter Interfaces
export interface IGPSSearchFilters {
  interview_date?: string;
  ac_code?: number;
  ps_code?: number;
  interviewer_id?: string;
  status?: number;
  server_id?: number;
  agency_id?: number;
  limit?: number;
}

export interface IProgressReportFilters {
  report_level?: string;
  report_days?: string;
  type?: string;
  level?: string;
  ac_code?: number;
  interviewer_id?: string;
  ps_code?: number;
}

export interface IRejectReportFilters {
  report_days?: string;
  ac_code?: number;
  interviewer_id?: string;
  status_reason_reject?: number;
}

// Repository Interfaces
export interface IAnalyticsRepository {
  getDashboardOverview(): Promise<IDashboardOverview>;
  getStatusBreakdown(): Promise<IStatusBreakdown>;
  getACProgress(minSamplePerAC: number, acSample: number): Promise<IACProgress>;
  getPollingStationsProgress(psSample: number): Promise<IPollingStationsProgress>;
  getSurveyDates(): Promise<ISurveyDates>;
  getSampleStatistics(): Promise<ISampleStatistics>;
  getQCFailReport(agencyId: number): Promise<IQCFailReport>;
  getReQCFailReport(agencyId: number): Promise<IQCFailReport>;
  getGPSMapData(filters: IGPSSearchFilters): Promise<any>;
  getInterviewDetail(serverId: number, fId?: number): Promise<IInterviewDetail>;
  getGenderWiseDemographic(): Promise<IGenderWiseDemographic>;
  getAgeWiseDemographic(): Promise<any>;
  getReligionWiseDemographic(): Promise<any>;
  getSocialCategoryWiseDemographic(): Promise<any>;
  getCasteWiseDemographic(): Promise<any>;
  getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport>;
  getRejectReport(filters: IRejectReportFilters): Promise<any>;
  getSampleSizeSetting(): Promise<ISampleSizeSetting[]>;
  getSurveyDatesSetting(): Promise<ISurveyDatesSetting[]>;
  getProjectThemeSetting(): Promise<IProjectThemeSetting[]>;
  getQuestionTypeSetting(): Promise<any>;
}
