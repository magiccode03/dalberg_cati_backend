/**
 * Reports DTOs (Data Transfer Objects)
 * PRIMARY USED IN PMT DASHBOARD - Request/Response validation and transformation for reports
 */

import { IsOptional, IsNumber, IsString, IsIn, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

// Performance Report DTOs
export class PerformanceReportDto {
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
  @IsIn(['performance', 'quality'])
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
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  ac_code?: number;
}

// PC Level Performance Report DTO
export class PCPerformanceReportDto extends PerformanceReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['performance', 'quality'])
  type?: string = 'performance';

  @IsOptional()
  @IsString()
  @IsIn(['pc'])
  level?: string = 'pc';
}

// Polling Station Level Performance Report DTO
export class PollingStationPerformanceReportDto extends PerformanceReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['performance', 'quality'])
  type?: string = 'performance';

  @IsOptional()
  @IsString()
  @IsIn(['polingstation'])
  level?: string = 'polingstation';

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Optional for polling station level - when not provided, shows all polling stations
}

// Interviewer Level Performance Report DTO
export class InterviewerPerformanceReportDto extends PerformanceReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['performance', 'quality'])
  type?: string = 'performance';

  @IsOptional()
  @IsString()
  @IsIn(['interviewer'])
  level?: string = 'interviewer';

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Optional for interviewer level - when not provided, shows all interviewers
}

// Quality Report DTOs
export class ACQualityReportDto extends PerformanceReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['ac'])
  level?: string = 'ac';
}

export class PCQualityReportDto extends PerformanceReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['pc'])
  level?: string = 'pc';
}

export class PollingStationQualityReportDto extends PerformanceReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['polingstation'])
  level?: string = 'polingstation';

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Optional for polling station level - when not provided, shows all polling stations
}

export class InterviewerQualityReportDto extends PerformanceReportDto {
  @IsOptional()
  @IsString()
  @IsIn(['quality'])
  type?: string = 'quality';

  @IsOptional()
  @IsString()
  @IsIn(['interviewer'])
  level?: string = 'interviewer';

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @Min(1)
  @Max(1000)
  declare ac_code?: number; // Optional for interviewer level - when not provided, shows all interviewers
}

// Reject Report DTOs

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
