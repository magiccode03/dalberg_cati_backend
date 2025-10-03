import 'reflect-metadata';
import { IsOptional, IsInt, IsString, IsDateString, Min, Max, Length } from 'class-validator';
import { Transform, Type } from 'class-transformer';

/**
 * GPS Map API DTOs
 * Data Transfer Objects with validation for GPS mapping functionality
 */

export class GpsMapQueryDto {
  /**
   * Interview date filter (YYYY-MM-DD format)
   */
  @IsOptional()
  @IsDateString({}, { message: 'Interview date must be in YYYY-MM-DD format' })
  @Transform(({ value }) => value?.trim())
  interview_date?: string;

  /**
   * Assembly Constituency code filter
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;

  /**
   * Polling Station code filter
   */
  @IsOptional()
  @IsString({ message: 'PS code must be a string' })
  @Length(1, 50, { message: 'PS code must be between 1 and 50 characters' })
  @Transform(({ value }) => value?.trim())
  ps_code?: string;

  /**
   * Enumerator ID filter
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'User ID must be an integer' })
  @Min(1, { message: 'User ID must be at least 1' })
  user_id?: number;

  /**
   * Interviewer ID filter
   */
  @IsOptional()
  @IsString({ message: 'Interviewer ID must be a string' })
  @Length(1, 50, { message: 'Interviewer ID must be between 1 and 50 characters' })
  @Transform(({ value }) => value?.trim())
  interviewer_id?: string;

  /**
   * Interview status filter
   * -1: Dummy, 0: Invalid, 10: Valid, 20: Rejected, 30: GPS Check Pending,
   * 40: Under QC, 50: GPS Pass, 60: QC Completed, 70: Under RE-QC, 80: RE-QC Completed, 90: Remove From QC
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Status must be an integer' })
  @Min(-1, { message: 'Status must be at least -1' })
  @Max(90, { message: 'Status must be at most 90' })
  status?: number;

  /**
   * Status reason reject filter
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Status reason reject must be an integer' })
  @Min(0, { message: 'Status reason reject must be at least 0' })
  status_reason_reject?: number;

  /**
   * Server ID filter (specific interview)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Server ID must be an integer' })
  @Min(1, { message: 'Server ID must be at least 1' })
  server_id?: number;

  /**
   * Server date filter (LIKE search)
   */
  @IsOptional()
  @IsString({ message: 'Server date must be a string' })
  @Length(1, 50, { message: 'Server date must be between 1 and 50 characters' })
  @Transform(({ value }) => value?.trim())
  server_date?: string;

  /**
   * Collect device ID filter (LIKE search)
   */
  @IsOptional()
  @IsString({ message: 'Collect device ID must be a string' })
  @Length(1, 100, { message: 'Collect device ID must be between 1 and 100 characters' })
  @Transform(({ value }) => value?.trim())
  collect_device_id?: string;

  /**
   * Device ID filter (LIKE search)
   */
  @IsOptional()
  @IsString({ message: 'Device ID must be a string' })
  @Length(1, 100, { message: 'Device ID must be between 1 and 100 characters' })
  @Transform(({ value }) => value?.trim())
  device_id?: string;

  /**
   * Over achievement filter
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Over achievement must be an integer' })
  @Min(0, { message: 'Over achievement must be at least 0' })
  @Max(1, { message: 'Over achievement must be at most 1' })
  over_achievement?: number;

  /**
   * Polling station photo filter
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Photo PS must be an integer' })
  @Min(0, { message: 'Photo PS must be at least 0' })
  @Max(1, { message: 'Photo PS must be at most 1' })
  photo_ps?: number;

  /**
   * Selfie photo filter
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Photo selfie must be an integer' })
  @Min(0, { message: 'Photo selfie must be at least 0' })
  @Max(1, { message: 'Photo selfie must be at most 1' })
  photo_selfie?: number;

  /**
   * Agency ID (automatically set by middleware)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Agency ID must be an integer' })
  @Min(1, { message: 'Agency ID must be at least 1' })
  agency_id?: number;
}

/**
 * DTO for interview detail request
 */
class InterviewDetailDto {
  /**
   * Server ID of the interview (required)
   */
  @Type(() => Number)
  @IsInt({ message: 'Server ID must be an integer' })
  @Min(1, { message: 'Server ID must be at least 1' })
  server_id: number;
}

/**
 * DTO for GPS map search with additional filters
 */
class GpsMapSearchDto extends GpsMapQueryDto {
  /**
   * Maximum number of records to return
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(5000, { message: 'Limit must be at most 5000' })
  limit?: number = 2000;

  /**
   * Offset for pagination
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Offset must be an integer' })
  @Min(0, { message: 'Offset must be at least 0' })
  offset?: number = 0;
}

// Export additional DTOs
export { InterviewDetailDto, GpsMapSearchDto };
