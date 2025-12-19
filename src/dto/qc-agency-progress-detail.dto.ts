/**
 * QC Agency Progress Detail DTOs
 * Based on comprehensive API documentation from qc_agency_progress_report.md
 */

import { IsOptional, IsString, IsNumber, IsArray, IsDateString, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

// Request DTOs
export class QcAgencyProgressDetailFiltersDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  server_id?: number;

  @IsOptional()
  @IsString()
  interview_date?: string;

  @IsOptional()
  @IsString()
  custom_date?: string;

  @IsOptional()
  @IsString()
  custom_date_end?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  ac_code?: number;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  qc_date?: string[];

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  qc_id?: number;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  qc_status?: number[];

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  audio1_status?: number[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  qc_scenario_color?: string[];

  @IsOptional()
  @IsString()
  audio_fail_reason?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fail_resson?: string[];

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  pageSize?: number = 50;

  @IsOptional()
  @IsString()
  sortBy?: string = 'server_id';

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'ASC';
}

// Response DTOs
export class QcAgencyProgressDetailInterviewDto {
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
  gender: string;
  age: number;
  mobile_no: string;
  social_category: number;
  religion: number;
  audio_qc_complete_date: string;
  audio_qc_id: string;
  audio_label: string;
  qc_rejection_level: number;
  qc_audio_status: number;
  tele_qc_complete_date: string;
  tele_qc_status: string;
  tele_qc_id: string;
  qc_outcome: string;
  qc_scenario_color: string;
  outcome_color: string;
  edit_available: boolean;
  gps_qc_status?: string;
  broadcast_status?: string;
  audio_1_quality?: string;
  submission_token?: string;
  audio?: number;
  audio_duration?: number;
  start_time?: string;
  end_time?: string;
  status?: number;
  gps_lat?: string;
  gps_lng?: number;
  gps?: string;
  qc_scenario?: number;
  manual_qc?: number;
  short_interviews: number;
  qc_rejected: number;
  fail_resson: string;
}

export class QcAgencyProgressDetailPaginationDto {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export class QcAgencyProgressDetailFiltersAppliedDto {
  server_id?: number;
  interview_date?: string;
  ac_code?: number;
  interviewer_id?: string;
  qc_date?: string[];
  qc_id?: number;
  qc_status?: number[];
  audio1_status?: number[];
  qc_scenario_color?: string[];
  audio_fail_reason?: string;
  fail_resson?: string[];
}

export class QcAgencyProgressDetailSortingDto {
  field: string;
  direction: 'ASC' | 'DESC';
}

export class QcAgencyProgressDetailResponseDto {
  pagination: QcAgencyProgressDetailPaginationDto;
  filters_applied: QcAgencyProgressDetailFiltersAppliedDto;
  sorting: QcAgencyProgressDetailSortingDto;
  interviews: QcAgencyProgressDetailInterviewDto[];
}

// Filter Options DTOs
export class QcAgencyProgressDetailFilterOptionsDto {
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

// Status Constants
export const QC_STATUS_OPTIONS = [
  { value: 1, label: 'Pass' },
  { value: 2, label: 'Fail' },
  { value: 3, label: 'Pending' },
  { value: 0, label: 'NA' }
];

export const QC_SCENARIO_COLOR_OPTIONS = [
  { value: 'blue', label: 'Pending' },
  { value: 'red', label: 'Fail' },
  { value: 'green', label: 'Pass' },
  { value: 'amber', label: 'Amber' }
];

export const GENDER_OPTIONS = [
  { value: 1, label: 'Male' },
  { value: 2, label: 'Female' },
  { value: 3, label: 'Other' }
];

// Search Model DTO
export class QcAgencyProgressDetailSearchDto {
  server_id?: number;
  interview_date?: string;
  custom_date?: string;
  custom_date_end?: string;
  ac_code?: number;
  interviewer_id?: string;
  qc_date?: string | string[];
  qc_id?: number;
  qc_status?: number[];
  audio1_status?: number[];
  qc_scenario_color?: string[];
  outcome_color?: string[];
  audio_fail_reason?: string;
  fail_resson?: string[];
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
