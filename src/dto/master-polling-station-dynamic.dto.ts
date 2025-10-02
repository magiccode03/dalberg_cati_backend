/**
 * Master Polling Station Dynamic DTOs
 * 
 * Data Transfer Objects for Master Polling Station Dynamic API request/response validation
 */

import { IsOptional, IsNumber, IsString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class MasterPollingStationDynamicListQueryDto {
  @IsOptional()
  @IsString()
  polling_station_name?: string;

  @IsOptional()
  @IsString()
  polling_station_no?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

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
  limit?: number = 20;
}

export class MasterPollingStationDynamicResponseDto {
  ac_code!: number;
  lot_no!: number;
  ac_lot!: string;
  polling_station_no!: string;
  polling_station_name!: string;
  polling_station_name_l2!: string | null;
  polling_station_location!: string | null;
  valid_interview!: number;
  valid_interview_limit!: number;
}

export class MasterPollingStationDynamicListResponseDto {
  polling_stations!: MasterPollingStationDynamicResponseDto[];
  total_count!: number;
  current_page!: number;
  total_pages!: number;
  has_next!: boolean;
  has_previous!: boolean;
}

export class MasterPollingStationDynamicFiltersResponseDto {
  ac_codes!: Array<{ac_code: number, count: number}>;
}

export class MasterPollingStationDynamicSearchQueryDto {
  @IsOptional()
  @IsString()
  polling_station_no?: string;

  @IsOptional()
  @IsString()
  polling_station_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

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
  limit?: number = 20;
}
