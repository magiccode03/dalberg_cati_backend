import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for QC User Wise Data query parameters
 */
export class QcUserWiseDataQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC ID must be a number' })
  qc_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'AC ID must be a number' })
  ac_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC user status must be a number' })
  qc_user_status?: number;

  @IsOptional()
  @IsString({ message: 'Date from must be a string' })
  date_from?: string;

  @IsOptional()
  @IsString({ message: 'Date to must be a string' })
  date_to?: string;

  @IsOptional()
  @IsString({ message: 'Audio QC assigned date from must be a string' })
  audio_qc_assigned_date_from?: string;

  @IsOptional()
  @IsString({ message: 'Audio QC assigned date to must be a string' })
  audio_qc_assigned_date_to?: string;

  @IsOptional()
  @IsString({ message: 'Audio QC complete date from must be a string' })
  audio_qc_complete_date_from?: string;

  @IsOptional()
  @IsString({ message: 'Audio QC complete date to must be a string' })
  audio_qc_complete_date_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Page must be a number' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Page size must be a number' })
  @Min(1, { message: 'Page size must be at least 1' })
  @Max(300, { message: 'Page size cannot exceed 300' })
  pageSize?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(300, { message: 'Limit cannot exceed 300' })
  limit?: number;
}

