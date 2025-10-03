import { IsOptional, IsNumber, IsString, IsDateString, Min, Max, IsEnum } from 'class-validator';
import { Transform, Type } from 'class-transformer';

/**
 * Internal Dashboard Query DTO
 * Validation for internal dashboard query parameters
 */
export class InternalDashboardQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  district_code?: number;

  @IsOptional()
  @IsString()
  district_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  pc_code?: number;

  @IsOptional()
  @IsString()
  pc_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  agency_id?: number;

  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(1000)
  limit?: number = 1000;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;
}

/**
 * Internal Dashboard Statistics Query DTO
 * Validation for statistics query parameters
 */
export class InternalDashboardStatisticsQueryDto {
  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  agency_id?: number;
}

/**
 * AC Details Query DTO
 * Validation for AC details query parameters
 */
export class ACDetailsQueryDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  ac_code: number;

  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;
}

/**
 * Internal Dashboard Record Response DTO
 * Response structure for individual dashboard records
 */
export class InternalDashboardRecordDto {
  ac_code: number;
  ac_name: string;
  target_sample: number;
  valid_client: number;
  valid_pmt: number;
  difference: number;
  color_code?: string;
  completion_percentage?: number;
  status?: string;
}

/**
 * Internal Dashboard Totals Response DTO
 * Response structure for dashboard totals
 */
export class InternalDashboardTotalsDto {
  total_target_sample: number;
  valid_client: number;
  valid_pmt: number;
  total_difference: number;
  completion_percentage: number;
  data_sync_status: string;
}

/**
 * Internal Dashboard Statistics Response DTO
 * Response structure for dashboard statistics
 */
export class InternalDashboardStatisticsDto {
  total_client_data: number;
  total_pmt_data: number;
  formatted_client_data: string;
  formatted_pmt_data: string;
  total_acs: number;
  completed_acs: number;
  in_progress_acs: number;
  yet_to_begin_acs: number;
  completion_percentage: number;
  data_sync_accuracy: number;
}

/**
 * Color Coding Rule DTO
 * Response structure for color coding rules
 */
export class ColorCodingRuleDto {
  condition: string;
  color: string;
  description: string;
  min_value?: number;
  max_value?: number;
}

/**
 * AC Progress Status DTO
 * Response structure for AC progress status
 */
export class ACProgressStatusDto {
  ac_code: number;
  ac_name: string;
  status: string;
  completion_percentage: number;
  target_sample: number;
  achieved_sample: number;
  remaining_sample: number;
  last_interview_date?: string;
  color_code: string;
}

/**
 * Data Quality Metrics DTO
 * Response structure for data quality metrics
 */
export class DataQualityMetricsDto {
  total_records: number;
  valid_records: number;
  invalid_records: number;
  quality_percentage: number;
  sync_accuracy: number;
  data_consistency_score: number;
  last_validation_date: string;
}

/**
 * Dashboard Summary DTO
 * Response structure for dashboard summary
 */
export class DashboardSummaryDto {
  total_target_sample: number;
  total_valid_client: number;
  total_valid_pmt: number;
  total_difference: number;
  completion_percentage: number;
  data_sync_status: string;
  last_updated: string;
  quality_metrics: DataQualityMetricsDto;
}

/**
 * Internal Dashboard Response DTO
 * Complete response structure for internal dashboard API
 */
export class InternalDashboardResponseDto {
  success: boolean;
  data: InternalDashboardRecordDto[];
  totals: InternalDashboardTotalsDto;
  statistics?: InternalDashboardStatisticsDto;
  summary?: DashboardSummaryDto;
  message: string;
  timestamp: string;
  requestId?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * Export Format DTO
 * Validation for export format parameters
 */
export class ExportFormatDto {
  @IsOptional()
  @IsEnum(['csv', 'excel', 'pdf'])
  format?: string = 'csv';

  @IsOptional()
  @IsString()
  filename?: string;

  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;
}

/**
 * Filter Options DTO
 * Response structure for available filter options
 */
export class FilterOptionsDto {
  ac_codes: Array<{ ac_code: number; ac_name: string }>;
  districts: Array<{ district_code: number; district_name: string }>;
  pc_codes: Array<{ pc_code: number; pc_name: string }>;
  agencies: Array<{ agency_id: number; agency_name: string }>;
  date_range: {
    min_date: string;
    max_date: string;
  };
}

/**
 * Search Query DTO
 * Validation for search query parameters
 */
export class SearchQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsString()
  sort_by?: string = 'ac_code';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sort_order?: string = 'asc';
}
