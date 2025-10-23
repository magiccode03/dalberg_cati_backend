/**
 * Interview DTOs
 * Data Transfer Objects for Interview table operations
 */

import { IsOptional, IsString, IsNumber, IsInt, Min, Max, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class InterviewQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  gps_qc_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  audio_qc_status?: number;

  @IsOptional()
  @IsString()
  audio_qc_complete_date?: string;

  @IsOptional()
  @IsString()
  gps_qc_assigned_date?: string;

  @IsOptional()
  @IsString()
  gps_qc_complete_date?: string;

  @IsOptional()
  @IsString()
  audio_qc_assigned_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  server_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_id?: number;

  @IsOptional()
  @IsString()
  ps_code?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  polling_station_no?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  gender?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1])
  instance?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1])
  master_polling_station?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1])
  master_ac?: number = 0;

  @IsOptional()
  @IsString()
  columns?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(15000)
  limit?: number = 50;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsString()
  sort_by?: string = 'server_id';

  @IsOptional()
  @IsString()
  @IsIn(['ASC', 'DESC'])
  sort_order?: string = 'ASC';
}
