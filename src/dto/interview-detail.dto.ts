/**
 * Interview Detail DTOs
 * Data Transfer Objects for interview detail operations
 */

import { IsOptional, IsString, IsNumber, IsDateString, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class InterviewDetailListQueryDto {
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
  limit?: number = 50;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  server_id?: number;

  @IsOptional()
  @IsString()
  ac_code?: string;

  @IsOptional()
  @IsString()
  ps_code?: string;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsString()
  device_id?: string;

  @IsOptional()
  @IsDateString()
  interview_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  audio_qc?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  gender?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @IsOptional()
  @IsString()
  outcome?: string;

  @IsOptional()
  @IsString()
  audio_fail_reason?: string;
}

export class InterviewDetailSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  server_id?: number;

  @IsOptional()
  @IsString()
  ac_code?: string;

  @IsOptional()
  @IsString()
  ps_code?: string;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsString()
  device_id?: string;

  @IsOptional()
  @IsDateString()
  interview_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  audio_qc?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  gender?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @IsOptional()
  @IsString()
  outcome?: string;

  @IsOptional()
  @IsString()
  audio_fail_reason?: string;
}
