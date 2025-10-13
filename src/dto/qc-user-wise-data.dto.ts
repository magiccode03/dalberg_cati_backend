import { IsOptional, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for QC User Wise Data query parameters
 */
export class QcUserWiseDataQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC code must be a number' })
  qc_code?: number;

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
}

