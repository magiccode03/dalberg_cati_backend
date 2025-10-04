import 'reflect-metadata';
import { IsOptional, IsInt, IsString, IsDateString, Min, Max, Length, IsIn } from 'class-validator';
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
   * 0: Terminated, 10: Valid, 20: Rejected, 40: Under QC, 60: QC Completed, 70: Under Re-QC, 80: Re-QC Completed
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Status must be an integer' })
  @IsIn([0, 10, 20, 40, 60, 70, 80], { message: 'Status must be one of: 0 (Terminated), 10 (Valid), 20 (Rejected), 40 (Under QC), 60 (QC Completed), 70 (Under Re-QC), 80 (Re-QC Completed)' })
  status?: number;

  /**
   * Status reason reject filter
   * 21: Short Interview, 22: Duplicate Mobile, 25: Audio Rejected, 26: GPS Rejected, 27: GPS Bulk Rejected, 32: Tele Rejected (Wrong Name), 33: Tele Rejected (No Interview), 39: N+W+RTA, 61: Tele Rejected (NNW)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Status reason reject must be an integer' })
  @IsIn([21, 22, 25, 26, 27, 32, 33, 39, 61], { message: 'Status reason reject must be one of: 21 (Short Interview), 22 (Duplicate Mobile), 25 (Audio Rejected), 26 (GPS Rejected), 27 (GPS Bulk Rejected), 32 (Tele Rejected - Wrong Name), 33 (Tele Rejected - No Interview), 39 (N+W+RTA), 61 (Tele Rejected - NNW)' })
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
