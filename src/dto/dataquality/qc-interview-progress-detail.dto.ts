/**
 * QC Interview Progress Detail DTOs
 * Based on comprehensive API documentation from qc_interview_progress_report.md
 */

import { IsOptional, IsString, IsNumber, IsArray, IsEnum, IsBoolean, IsDateString, Min, Max, IsIn } from 'class-validator';
import { Transform, Type } from 'class-transformer';

// Search DTO
export class QcInterviewProgressDetailSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  server_id?: number;

  @IsOptional()
  @IsString()
  interview_date?: string; // 'all', 'today', 'yesterday', 'dby', 'custom', 'l3', 'l7', 'l15', 'currentmonth'

  @IsOptional()
  @IsString()
  @IsDateString()
  custom_date?: string; // Required when interview_date = 'custom' (YYYY-MM-DD)

  @IsOptional()
  @IsString()
  @IsDateString()
  custom_date_end?: string; // Required when interview_date = 'custom' (YYYY-MM-DD)

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(v => v.trim());
    }
    return value;
  })
  @IsArray()
  @IsString({ each: true })
  qc_date?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  qc_id?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(v => parseInt(v.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsNumber({}, { each: true })
  audio_qc_status?: number[];

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(v => parseInt(v.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsNumber({}, { each: true })
  audio1_status?: number[];

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(v => v.trim());
    }
    return value;
  })
  @IsArray()
  @IsString({ each: true })
  qc_scenario_color?: string[];

  @IsOptional()
  @IsString()
  @IsIn([
    'survey_conversation_gender', 'survey_conversation_upcoming', 'survey_conversation_2021_ae', 
    'survey_conversation_2024_election', 'no_conversation', 'irrelevant_conversation', 
    'interviewer_more_than_respondent_gender', 'interviewer_more_than_respondent_upcoming', 
    'interviewer_more_than_respondent_2021_ae', 'interviewer_more_than_respondent_2024_election', 
    'cannot_hear_response_clearly_gender', 'cannot_hear_response_clearly_upcoming', 
    'cannot_hear_response_clearly_2021_ae', 'cannot_hear_response_clearly_2024_election', 
    'survey_conversation_cannot_hear_previous', 'duplicate_audio', 'interviewer_acting_as_respondent', 'same_respondent_as_before'
  ], {
    message: 'Audio fail reason must be a valid audio failure type'
  })
  @Transform(({ value }) => value?.trim())
  audio_fail_reason?: string;

  @IsOptional()
  @IsString()
  @IsIn(['Pass', 'Fail', 'Pending'], {
    message: 'QC Outcome must be one of: Pass, Fail, Pending'
  })
  @Transform(({ value }) => value?.trim())
  qc_outcome?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  pageSize?: number = 50;

  @IsOptional()
  @IsString()
  sortBy?: string = 'server_id';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'ASC';
}

// Filters DTO (same as search for this API)
export class QcInterviewProgressDetailFiltersDto extends QcInterviewProgressDetailSearchDto {}

// Interview DTO
export class QcInterviewProgressDetailInterviewDto {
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
  age: number;
  mobile_no: string;
  social_category: number;
  religion: number;
  audio_qc_complete_date: string;
  audio_qc_status: string;
  audio_qc_id: string;
  audio1_status: string;
  qc_rejection_level: number;
  qc_audio_status: number;
  tele_qc_complete_date: string;
  tele_qc_status: string;
  tele_qc_id: string;
  qc_scenario_color: string;
  outcome_color: string;
  gps_qc_status: string;
  broadcast_status: string;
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
  edit_available: boolean;
  qc_outcome: string;
  audio_1_quality: string;
}

// Pagination DTO
export class QcInterviewProgressDetailPaginationDto {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

// Sorting DTO
export class QcInterviewProgressDetailSortingDto {
  field: string;
  direction: 'ASC' | 'DESC';
}

// Response DTO
export class QcInterviewProgressDetailResponseDto {
  pagination: QcInterviewProgressDetailPaginationDto;
  filters_applied: Partial<QcInterviewProgressDetailFiltersDto>;
  sorting: QcInterviewProgressDetailSortingDto;
  interviews: QcInterviewProgressDetailInterviewDto[];
}

// Filter Options DTO
export class QcInterviewProgressDetailFilterOptionsDto {
  interview_dates: string[];
  ac_codes: Array<{ ac_code: number; ac_name: string }>;
  interviewer_ids: Array<{ interviewer_id: string; interviewer_name: string }>;
  qc_dates: string[];
  qc_users: Array<{ qc_id: number; qc_name: string }>;
  audio_qc_status_options: Array<{ value: number; label: string }>;
  audio1_status_options: Array<{ value: number; label: string }>;
  qc_scenario_color_options: Array<{ value: string; label: string }>;
}
