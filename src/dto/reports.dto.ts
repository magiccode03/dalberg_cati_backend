/**
 * Reports DTOs (Data Transfer Objects)
 * PRIMARY USED IN PMT DASHBOARD - Request/Response validation and transformation for reports
 */

import { IsOptional, IsNumber, IsString, IsIn, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

// Progress Report DTOs
export class ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['ac', 'pc', 'polingstation', 'interviewer'])
  report_level?: string = 'ac';

  @IsOptional()
  @IsString()
  @IsIn(['all', 'today', 'yesterday', 'dby', 'l3', 'l7', 'l15', 'currentmonth', 'custom'])
  report_days?: string;

  @IsOptional()
  @IsString()
  @IsIn(['progress', 'quality'])
  type?: string;

  @IsOptional()
  @IsString()
  @IsIn(['ac', 'pc', 'polingstation', 'interviewer'])
  level?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value ? new Date(value).toISOString().split('T')[0] : undefined)
  custom_date?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value ? new Date(value).toISOString().split('T')[0] : undefined)
  custom_date_end?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v));
    }
    return value ? parseInt(value) : undefined;
  })
  @IsNumber({}, { each: true })
  @Min(1, { each: true })
  @Max(10, { each: true })
  agency_id?: number | number[];

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  ac_code?: number;
}

// PC Level Progress Report DTO
export class PCProgressReportDto extends ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['progress', 'quality'])
  type?: string = 'progress';

  @IsOptional()
  @IsString()
  @IsIn(['pc'])
  level?: string = 'pc';
}

// Polling Station Level Progress Report DTO
export class PollingStationProgressReportDto extends ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['progress', 'quality'])
  type?: string = 'progress';

  @IsOptional()
  @IsString()
  @IsIn(['polingstation'])
  level?: string = 'polingstation';

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Required for polling station level
}

// Interviewer Level Progress Report DTO
export class InterviewerProgressReportDto extends ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['progress', 'quality'])
  type?: string = 'progress';

  @IsOptional()
  @IsString()
  @IsIn(['interviewer'])
  level?: string = 'interviewer';

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Required for interviewer level
}

// Quality Report DTOs
export class ACQualityReportDto extends ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['ac'])
  level?: string = 'ac';
}

export class PCQualityReportDto extends ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['pc'])
  level?: string = 'pc';
}

export class PollingStationQualityReportDto extends ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['polingstation'])
  level?: string = 'polingstation';

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Required for polling station level
}

export class InterviewerQualityReportDto extends ProgressReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['interviewer'])
  level?: string = 'interviewer';

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Required for interviewer level
}

// Reject Report DTOs
export class RejectReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['all', 'today', 'yesterday', 'day before yesterday', 'last 3 days', 'last 7 days', 'last 15 days', 'currentmonth', 'custom'])
  report_days?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  ac_code?: number;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  status_reason_reject?: number;
}

// AC List DTOs
export class ACListForDropdownDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10)
  agency_id?: number = 1;
}

// Agency List DTOs
export class AgencyListDto {
  // No query parameters needed for agency list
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
