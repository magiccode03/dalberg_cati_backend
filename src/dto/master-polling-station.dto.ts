/**
 * Master Polling Station DTOs
 * Data Transfer Objects for Master Polling Station operations
 */

import { IsOptional, IsString, IsNumber, Min, Max, Length } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class MasterPollingStationListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(15000)
  limit?: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  polling_station_no?: string;

  @IsOptional()
  @IsString()
  polling_station_name?: string;

  @IsOptional()
  @IsString()
  district_name?: string;

  @IsOptional()
  @IsString()
  zone_name?: string;

  @IsOptional()
  @IsString()
  pc_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;
}

export class MasterPollingStationSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  polling_station_no?: string;

  @IsOptional()
  @IsString()
  polling_station_name?: string;

  @IsOptional()
  @IsString()
  district_name?: string;

  @IsOptional()
  @IsString()
  zone_name?: string;

  @IsOptional()
  @IsString()
  pc_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;
}

export class MasterPollingStationUpdateDto {
  @IsOptional()
  @IsString()
  @Length(1, 255, { message: 'Polling station name must be between 1 and 255 characters' })
  polling_station_name?: string;

  @IsOptional()
  @IsString()
  @Length(0, 255, { message: 'Polling station name L2 must be between 0 and 255 characters' })
  polling_station_name_l2?: string;

  @IsOptional()
  @IsString()
  @Length(1, 65, { message: 'GPS must be between 1 and 65 characters' })
  gps?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'GPS latitude must be a number' })
  gps_lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'GPS longitude must be a number' })
  gps_lng?: number;
}
