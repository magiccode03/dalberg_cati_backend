/**
 * Master Polling Station Dynamic DTOs (Data Transfer Objects)
 * PRIMARY USED IN PMT DASHBOARD - Request/Response validation and transformation
 */

import 'reflect-metadata';
import { IsOptional, IsNumber, IsString, IsBoolean, Min, Max, IsInt } from 'class-validator';
import { Transform, Type } from 'class-transformer';

// Search/Filter DTOs
export class MasterPollingStationDynamicSearchDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ac_code?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  lot_no?: number;

  @IsOptional()
  @IsString()
  ac_lot?: string;

  @IsOptional()
  @IsString()
  polling_station_no?: string;

  @IsOptional()
  @IsString()
  polling_station_name?: string;

  @IsOptional()
  @IsString()
  polling_station_name_l2?: string;

  @IsOptional()
  @IsString()
  polling_station_location?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  booth_no?: number;

  @IsOptional()
  @IsString()
  ps_no_location?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  @Max(1000)
  valid_interview?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  @Max(1000)
  valid_interview_limit?: number;

  @IsOptional()
  @IsString()
  gps?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  week_no?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  pc_code?: number;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  gps_qc_required?: boolean;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  booster?: boolean;

  // Pagination
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  // Sorting
  @IsOptional()
  @IsString()
  sortBy?: string = 'id';

  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'asc';
}

// Create DTO
export class CreateMasterPollingStationDynamicDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  pc_code?: number;

  @IsOptional()
  @IsString()
  ac_lot?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  week_no?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  lot_no?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ac_code?: number;

  @IsOptional()
  @IsString()
  polling_station_no?: string;

  @IsOptional()
  @IsString()
  polling_station_name?: string;

  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  gps_lng?: number;

  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  gps_lat?: number;

  @IsOptional()
  @IsString()
  gps?: string;

  @IsOptional()
  @IsString()
  polling_station_name_l2?: string;

  @IsOptional()
  @IsString()
  polling_station_name_l3?: string;

  @IsOptional()
  @IsString()
  polling_station_location?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  booth_no?: number;

  @IsOptional()
  @IsString()
  ps_no_location?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  @Max(1000)
  valid_interview?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  @Max(1000)
  valid_interview_limit?: number;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  gps_qc_required?: boolean;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  booster?: boolean;
}

// Update DTO
export class UpdateMasterPollingStationDynamicDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  pc_code?: number;

  @IsOptional()
  @IsString()
  ac_lot?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  week_no?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  lot_no?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ac_code?: number;

  @IsOptional()
  @IsString()
  polling_station_no?: string;

  @IsOptional()
  @IsString()
  polling_station_name?: string;

  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  gps_lng?: number;

  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  gps_lat?: number;

  @IsOptional()
  @IsString()
  gps?: string;

  @IsOptional()
  @IsString()
  polling_station_name_l2?: string;

  @IsOptional()
  @IsString()
  polling_station_name_l3?: string;

  @IsOptional()
  @IsString()
  polling_station_location?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  booth_no?: number;

  @IsOptional()
  @IsString()
  ps_no_location?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  @Max(1000)
  valid_interview?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  @Max(1000)
  valid_interview_limit?: number;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  gps_qc_required?: boolean;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  booster?: boolean;
}

// Response DTOs
export class MasterPollingStationDynamicResponseDto {
  id: number;
  pc_code?: number;
  ac_lot?: string;
  week_no?: number;
  lot_no?: number;
  ac_code?: number;
  polling_station_no?: string;
  polling_station_name?: string;
  gps_lng?: number;
  gps_lat?: number;
  gps?: string;
  polling_station_name_l2?: string;
  polling_station_name_l3?: string;
  polling_station_location?: string;
  booth_no?: number;
  ps_no_location?: string;
  valid_interview?: number;
  valid_interview_limit?: number;
  gps_qc_required?: boolean;
  booster?: boolean;
  created_at?: string;
  updated_at?: string;

  // Computed fields
  polling_station_full_name?: string;
  ps_name_and_code?: string;
}

export class MasterPollingStationDynamicListResponseDto {
  data: MasterPollingStationDynamicResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: {
    ac_code?: number;
    lot_no?: number;
    ac_lot?: string;
    polling_station_no?: string;
    polling_station_name?: string;
    polling_station_name_l2?: string;
    polling_station_location?: string;
    booth_no?: number;
    ps_no_location?: string;
    valid_interview?: number;
    valid_interview_limit?: number;
    gps?: string;
    week_no?: number;
    pc_code?: number;
    gps_qc_required?: boolean;
    booster?: boolean;
  };
}

// Bulk operations DTOs
export class BulkUpdateMasterPollingStationDynamicDto {
  @IsInt()
  @Min(1)
  ids: number[];

  @Type(() => UpdateMasterPollingStationDynamicDto)
  updateData: UpdateMasterPollingStationDynamicDto;
}

export class BulkDeleteMasterPollingStationDynamicDto {
  @IsInt()
  @Min(1)
  ids: number[];
}

// Calculate valid interview DTO
export class CalculateValidInterviewDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ac_code?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  lot_no?: number;
}

// Download PS List DTO
export class DownloadPSListDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ac_code?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  lot_no?: number;

  @IsOptional()
  @IsString()
  format?: 'csv' | 'excel' = 'csv';
}

// Upload PS List DTO
export class UploadPSListDto {
  @IsString()
  file_path: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  skip_duplicates?: boolean = true;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  validate_gps?: boolean = true;
}
