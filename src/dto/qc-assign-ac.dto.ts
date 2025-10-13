import { IsNumber, Min, IsOptional, IsIn, Max } from 'class-validator';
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
  @IsIn([1, 2, 3], { message: 'Audio QC status must be 1 (Pass), 2 (Fail), or 3 (Pending)' })
  audio_qc_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'GPS QC status must be a number' })
  @IsIn([1, 2, 3], { message: 'GPS QC status must be 1 (Pass), 2 (Fail), or 3 (Pending)' })
  gps_qc_status?: number;
}

