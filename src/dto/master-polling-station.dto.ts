/**
 * Master Polling Station DTOs
 * Data Transfer Objects for Master Polling Station operations
 */

import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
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
  @Max(100)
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
