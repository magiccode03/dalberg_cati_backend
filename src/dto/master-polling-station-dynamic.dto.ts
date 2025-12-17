/**
 * Master Polling Station Dynamic DTOs
 * 
 * Data Transfer Objects for Master Polling Station Dynamic API request/response validation
 */

import { IsOptional, IsNumber, IsString, Min, Max, Length, IsNotEmpty } from 'class-validator';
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

export class MasterPollingStationDynamicListLogsQueryDto {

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

export class DownloadFileDto {
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  id!: number;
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
  ac_codes!: Array<{ ac_code: number, count: number }>;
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

/**
 * Master Polling Station Dynamic Update DTO
 * For updating polling station data
 */
export class MasterPollingStationDynamicUpdateDto {
  @IsOptional()
  @IsString()
  @Length(1, 255, { message: 'Polling station name must be between 1 and 255 characters' })
  polling_station_name?: string;

  @IsOptional()
  @IsString()
  @Length(0, 255, { message: 'Polling station name L2 must not exceed 255 characters' })
  polling_station_name_l2?: string;

  @IsOptional()
  @IsString()
  @Length(0, 255, { message: 'Polling station location must not exceed 255 characters' })
  polling_station_location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Valid interview limit must be a number' })
  @Min(0, { message: 'Valid interview limit must be at least 0' })
  valid_interview_limit?: number;
}
