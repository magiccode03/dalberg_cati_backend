/**
 * Analytics DTOs (Data Transfer Objects)
 * PRIMARY USED IN PMT DASHBOARD - Request/Response validation and transformation
 */

import { IsOptional, IsNumber, IsString, IsIn, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

// Dashboard DTOs
export class DashboardOverviewDto {
  @IsOptional()
  @IsString()
  test?: string;
}

export class StatusBreakdownDto {
  @IsOptional()
  @IsString()
  test?: string;
}

export class ACProgressDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  min_sample_per_ac?: number = 10;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ac_sample?: number = 150;
}

export class PollingStationsProgressDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  ps_sample?: number = 15;
}

export class SurveyDatesDto {
  // No query parameters needed for survey dates
}

export class SampleStatisticsDto {
  // No query parameters needed for sample statistics
}

// QC DTOs
export class QCFailReportDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  agency_id?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @IsString()
  ps_code?: string;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsString()
  start_date?: string;

  @IsOptional()
  @IsString()
  end_date?: string;
}

export class ReQCFailReportDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  agency_id?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @IsString()
  ps_code?: string;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsString()
  start_date?: string;

  @IsOptional()
  @IsString()
  end_date?: string;
}

export class CombinedQCReportDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  agency_id?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @IsString()
  ps_code?: string;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsString()
  start_date?: string;

  @IsOptional()
  @IsString()
  end_date?: string;
}

// GPS DTOs
export class GPSMapDataDto {
  @IsOptional()
  @IsString()
  interview_date?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  ac_code?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ps_code?: number;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  status?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  server_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10)
  agency_id?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  limit?: number = 2000;
}

export class InterviewDetailDto {
  server_id!: number;
  f_id?: number;
}

export class PollingStationDataDto {
  ac_code?: number;
  ps_code?: number;
}

export class FilterOptionsDto {
  agency_id?: number = 1;
  ac_code?: number;
}

// Demographic DTOs
export class GenderWiseDemographicDto {
  // No query parameters needed for gender-wise demographic
}

export class AgeWiseDemographicDto {
  // No query parameters needed for age-wise demographic
}

export class ReligionWiseDemographicDto {
  // No query parameters needed for religion-wise demographic
}

export class SocialCategoryWiseDemographicDto {
  // No query parameters needed for social category-wise demographic
}

export class CasteWiseDemographicDto {
  // No query parameters needed for caste-wise demographic
}

export class PCGenderWiseDemographicDto {
  // No query parameters needed for PC gender-wise demographic
}

export class PCAgeWiseDemographicDto {
  // No query parameters needed for PC age-wise demographic
}

// Reports DTOs
export class ProgressReportDto {
  report_level?: string = 'ac';
  report_days?: string;
  ac_code?: number;
  interviewer_id?: string;
  ps_code?: number;
}

export class RejectReportDto {
  report_days?: string;
  ac_code?: number;
  interviewer_id?: string;
  status_reason_reject?: number;
}

export class ACListForDropdownDto {
  agency_id?: number = 1;
}

export class AgencyListDto {
  // No query parameters needed for agency list
}

// Settings DTOs
export class SampleSizeSettingDto {
  // No query parameters needed for sample size setting
}

export class SurveyDatesSettingDto {
  // No query parameters needed for survey dates setting
}

export class ProjectThemeSettingDto {
  // No query parameters needed for project theme setting
}

export class QuestionTypeSettingDto {
  // No query parameters needed for question type setting
}

export class ReportDaysDto {
  // No query parameters needed for report days
}

export class ReportLevelDto {
  // No query parameters needed for report level
}

export class QualityReportStatusListDto {
  // No query parameters needed for quality report status list
}

export class InterviewersListDto {
  report_days?: string;
}

export class SupervisorListDto {
  report_days?: string;
}

export class BroadcastLogDetailDto {
  // No query parameters needed for broadcast log detail
}

// Response DTOs
export class SuccessResponseDto<T> {
  success: boolean = true;
  data: T;
  message: string;
  timestamp: string;
  requestId?: string;

  constructor(data: T, message: string, requestId?: string) {
    this.data = data;
    this.message = message;
    this.timestamp = new Date().toISOString();
    if (requestId) {
      this.requestId = requestId;
    }
  }
}

export class ErrorResponseDto {
  success: boolean = false;
  message: string;
  timestamp: string;
  requestId?: string;
  error?: any;

  constructor(message: string, error?: any, requestId?: string) {
    this.message = message;
    this.timestamp = new Date().toISOString();
    if (error) {
      this.error = error;
    }
    if (requestId) {
      this.requestId = requestId;
    }
  }
}