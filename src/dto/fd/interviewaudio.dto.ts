/**
 * Interview Audio DTOs
 * Data Transfer Objects for Interview Audio API
 */

import { IsOptional, IsString, IsNumber, IsBoolean, IsArray, IsDateString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class InterviewAudioSearchDto {
  @IsOptional()
  @Type(() => Number)
  server_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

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
  audio_qc?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  audio_qc_status?: number;

  @IsOptional()
  @IsString()
  interview_date?: string;

  @IsOptional()
  @IsString()
  server_date?: string;

  @IsOptional()
  @IsString()
  device_id?: string;

  @IsOptional()
  @IsString()
  submission_token?: string;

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

export class InterviewAudioDetailsDto {
  @IsOptional()
  @Type(() => Number)
  server_id?: number;
}

export class InterviewAudioDownloadDto {
  @IsOptional()
  @IsString()
  submission_token?: string;
}

export class InterviewAudioStatisticsDto {
  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @IsDateString()
  interview_date?: string;
}

export class InterviewAudioExportDto {
  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @IsDateString()
  interview_date?: string;

  @IsOptional()
  @IsString()
  format?: string = 'csv';
}
