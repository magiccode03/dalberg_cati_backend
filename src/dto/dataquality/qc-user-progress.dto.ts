/**
 * QC User Progress API DTOs
 * PRIMARY USED IN PMT DASHBOARD - Data Transfer Objects for QC User Progress functionality
 */

import { IsOptional, IsString, IsNumber, IsIn, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';

export class QCUserProgressQueryDto {
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  qc_id?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : 1)
  @IsNumber()
  @IsIn([1, 2])
  telecaller_status?: number = 1; // Default: Active users

  @IsOptional()
  @IsString()
  @IsIn(['summary', 'detail'])
  report_type?: 'summary' | 'detail' = 'summary'; // Default: Summary report

  @IsOptional()
  @IsDateString()
  custom_date?: string; // For summary reports (date range start)

  @IsOptional()
  @IsDateString()
  custom_date_end?: string; // For summary reports (date range end)

  @IsOptional()
  @IsDateString()
  qc_complete_date?: string; // For detail reports (single date)
}
