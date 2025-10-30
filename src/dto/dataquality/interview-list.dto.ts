/**
 * Interview List API DTOs
 * PRIMARY USED IN PMT DASHBOARD - Data Transfer Objects for Interview List functionality
 */

import { IsOptional, IsString, IsNumber, IsDateString, IsArray } from 'class-validator';
import { Transform } from 'class-transformer';

export class InterviewListDto {
  @IsOptional()
  @IsString()
  server_id?: string;

  @IsOptional()
  @IsDateString()
  interview_date?: string;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  interviewer_id?: string;

  @IsOptional()
  @IsString()
  qc_date?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  qc_date_array?: string[];

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  qc_id?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  audio_qc_status?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  audio1_status?: number;

  // @IsOptional()
  // @IsString()
  // qc_scenario_color?: string; // Column doesn't exist in MySQL

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  status?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  tele_qc_status?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  gps_qc_status?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  broadcast_status?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  over_achievement?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  ps_code?: number;

  @IsOptional()
  @IsString()
  device_id?: string;

  @IsOptional()
  @IsString()
  collect_device_id?: string;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  limit?: number;
}
