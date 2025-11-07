import { IsNumber, Min, IsOptional, IsIn, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for QC Assign AC request
 */
export class QcAssignAcDto {
  @IsNumber({}, { message: 'QC ID must be a number' })
  @Min(1, { message: 'QC ID must be positive' })
  qc_id: number;

  @IsNumber({}, { message: 'AC code must be a number' })
  @Min(1, { message: 'AC code must be positive' })
  ac_code: number;
}

/**
 * DTO for QC Unassign AC request
 */
export class QcUnassignAcDto {
  @IsNumber({}, { message: 'QC ID must be a number' })
  @Min(1, { message: 'QC ID must be positive' })
  qc_id: number;

  @IsNumber({}, { message: 'AC code must be a number' })
  @Min(1, { message: 'AC code must be positive' })
  ac_code: number;
}

/**
 * DTO for QC Interview List query parameters
 */
export class QcInterviewListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Audio QC status must be a number' })
  @IsIn([1, 2, 3], { message: 'Audio QC status must be 1 (Pass), 2 (Fail), or 3 (Pending)' })
  audio_qc_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'GPS QC status must be a number' })
  @IsIn([1, 2, 3], { message: 'GPS QC status must be 1 (Pass), 2 (Fail), or 3 (Pending)' })
  gps_qc_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Page must be a number' })
  @Min(1, { message: 'Page must be at least 1' })
  @Max(1000, { message: 'Page must not exceed 1000' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit must not exceed 100' })
  limit?: number = 10;
}

/**
 * DTO for updating interview QC status
 */
export class UpdateInterviewQcStatusDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Audio QC status must be a number' })
  audio_qc_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'GPS QC status must be a number' })
  @IsIn([1, 2, 3], { message: 'GPS QC status must be 1 (Pass), 2 (Fail), or 3 (Pending)' })
  gps_qc_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Audio QC rejection level must be a number' })
  audio_qc_rejection_level?: number;

  @IsOptional()
  audio_qc_assigned_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC audio status must be a number' })
  qc_audio_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC Q2 must be a number' })
  qc_q2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC Q3 must be a number' })
  qc_q3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC Q4 must be a number' })
  qc_q4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC Q5 must be a number' })
  qc_q5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC Q6 must be a number' })
  qc_q6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC Q7 must be a number' })
  qc_q7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'QC Q8 must be a number' })
  qc_q8?: number;

  @IsOptional()
  @IsString({ message: 'QC Q9 must be a string' })
  qc_q9?: string;

  @IsOptional()
  audio_qc_complete_date?: string;
}

