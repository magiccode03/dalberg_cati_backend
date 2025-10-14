/**
 * PS Covered DTOs (Data Transfer Objects)
 * PRIMARY USED IN PMT DASHBOARD - Request/Response validation and transformation for PS Covered reports
 * Based on comprehensive API documentation from pscoverd.md
 */

import { IsOptional, IsNumber, IsString, IsIn, Min, Max, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';

// PS Covered Report DTO
export class PSCoveredReportDto {
  @IsString()
  @IsIn(['pscovered', 'noofpscoveredover20', 'noofpscoveredover30', 'pscovered_valid', 'noofpscoveredover20_valid', 'noofpscoveredover30_valid'])
  ps_covered: string;

  @IsOptional()
  @IsString()
  @IsIn(['all', 'today', 'yesterday', 'dby', 'l3', 'l7', 'l15', 'currentmonth', 'custom'])
  report_days?: string = 'all';

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value ? new Date(value).toISOString().split('T')[0] : undefined)
  custom_date?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value ? new Date(value).toISOString().split('T')[0] : undefined)
  custom_date_end?: string;

  @IsOptional()
  @IsString()
  district_code?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'all') return 'all';
    return parseInt(value);
  })
  @ValidateIf((o) => o.ac_code !== 'all')
  @IsNumber()
  @Min(1)
  @Max(1000)
  @ValidateIf((o) => o.ac_code === 'all')
  @IsString()
  @IsIn(['all'])
  ac_code?: number | 'all';

  @IsOptional()
  @IsString()
  pc_code?: string;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsString()
  supervisor_id?: string;

  @IsOptional()
  @IsString()
  enumerator_id?: string;

  @IsOptional()
  @IsString()
  mandal_id?: string;
}

// Basic PS Coverage DTO
export class BasicPSCoverageDto extends PSCoveredReportDto {
  @IsString()
  @IsIn(['pscovered'])
  declare ps_covered: string;
}

// PS Coverage with 20+ Interviews DTO
export class PSCoverageOver20Dto extends PSCoveredReportDto {
  @IsString()
  @IsIn(['noofpscoveredover20'])
  declare ps_covered: string;
}

// PS Coverage with 30+ Interviews DTO
export class PSCoverageOver30Dto extends PSCoveredReportDto {
  @IsString()
  @IsIn(['noofpscoveredover30'])
  declare ps_covered: string;
}

// Valid PS Coverage DTO
export class ValidPSCoverageDto extends PSCoveredReportDto {
  @IsString()
  @IsIn(['pscovered_valid'])
  declare ps_covered: string;
}

// Valid PS Coverage with 20+ Interviews DTO
export class ValidPSCoverageOver20Dto extends PSCoveredReportDto {
  @IsString()
  @IsIn(['noofpscoveredover20_valid'])
  declare ps_covered: string;
}

// Valid PS Coverage with 30+ Interviews DTO
export class ValidPSCoverageOver30Dto extends PSCoveredReportDto {
  @IsString()
  @IsIn(['noofpscoveredover30_valid'])
  declare ps_covered: string;
}

// Response DTOs
export class PSCoveredReportResponseDto {
  title: string;
  ps_covered_type: string;
  total_ps_covered: number;
  ps_list: PSCoveredItemDto[];
  applied_filters: PSCoveredFiltersDto;
}

export class PSCoveredItemDto {
  sr_no: number;
  ps_code: string;
  no_of_interviewers_worked: number;
  completed_interviews: number;
  valid_interviews: number;
  interviews_under_qc: number;
  rejected_interviews: number;
  interviewers: PSCoveredInterviewerDto[];
}

export class PSCoveredInterviewerDto {
  interviewer_id: string;
  full_interviews: number;
}

export class PSCoveredFiltersDto {
  ps_covered: string;
  report_days?: string;
  custom_date?: string;
  custom_date_end?: string;
  district_code?: string;
  ac_code?: number;
  pc_code?: string;
  interviewer_id?: string;
  supervisor_id?: string;
  enumerator_id?: string;
  mandal_id?: string;
}

export class PSCoveredTypeDto {
  value: string;
  label: string;
  description: string;
}

// Success Response DTO
export class PSCoveredSuccessResponseDto<T> {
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

// Error Response DTO
export class PSCoveredErrorResponseDto {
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
