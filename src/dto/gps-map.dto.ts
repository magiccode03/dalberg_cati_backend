/**
 * GPS Map DTOs
 * Data Transfer Objects for GPS Map operations
 */

import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class GPSMapDataDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(2000)
  limit?: number = 2000;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  server_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  over_achievement?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status_reason_reject?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  photo_ps?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  photo_selfie?: number;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ps_code?: number;

  @IsOptional()
  @IsString()
  interview_date?: string;

  @IsOptional()
  @IsString()
  server_date?: string;

  @IsOptional()
  @IsString()
  collect_device_id?: string;

  @IsOptional()
  @IsString()
  device_id?: string;
}

export class GPSSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  server_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  over_achievement?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status_reason_reject?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  photo_ps?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  photo_selfie?: number;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ps_code?: number;

  @IsOptional()
  @IsString()
  interview_date?: string;

  @IsOptional()
  @IsString()
  server_date?: string;

  @IsOptional()
  @IsString()
  collect_device_id?: string;

  @IsOptional()
  @IsString()
  device_id?: string;
}
