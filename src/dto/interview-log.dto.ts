import 'reflect-metadata';
import { IsOptional, IsInt, IsString, IsIn, Min, Max, Length, IsDateString } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for Interview Log query parameters
 * Based on interview_log_api.md specifications
 */
export class InterviewLogQueryDto {
  /**
   * Agency/State Team ID for filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Agency ID must be an integer' })
  @Min(1, { message: 'Agency ID must be at least 1' })
  agency_id?: number;

  /**
   * Server ID for specific interview search
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Server ID must be an integer' })
  @Min(1, { message: 'Server ID must be at least 1' })
  server_id?: number;

  /**
   * Interview date filter (YYYY-MM-DD format)
   */
  @IsOptional()
  @IsString({ message: 'Interview date must be a string' })
  @Transform(({ value }) => value?.trim())
  interview_date?: string;

  /**
   * Assembly Constituency code
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;

  /**
   * Polling Station code
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'PS code must be an integer' })
  @Min(1, { message: 'PS code must be at least 1' })
  ps_code?: number;

  /**
   * Enumerator User ID
   */
  @IsOptional()
  @IsString({ message: 'User ID must be a string' })
  @Length(1, 50, { message: 'User ID must be between 1 and 50 characters' })
  @Transform(({ value }) => value?.trim())
  user_id?: string;

  /**
   * Interviewer ID
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Interviewer ID must be an integer' })
  @Min(1, { message: 'Interviewer ID must be at least 1' })
  interviewer_id?: number;

  /**
   * Device ID
   */
  @IsOptional()
  @IsString({ message: 'Device ID must be a string' })
  @Length(1, 100, { message: 'Device ID must be between 1 and 100 characters' })
  @Transform(({ value }) => value?.trim())
  device_id?: string;

  /**
   * Respondent mobile number
   */
  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  @Length(10, 15, { message: 'Mobile number must be between 10 and 15 characters' })
  @Transform(({ value }) => value?.trim())
  mobile_no?: string;

  /**
   * Audio QC status (0=NA, 1=Pending, 2=Completed)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Audio QC must be an integer' })
  @IsIn([0, 1, 2], { message: 'Audio QC must be 0 (NA), 1 (Pending), or 2 (Completed)' })
  audio_qc?: number;

  /**
   * Audio QC result (0=NA, 1=Pass, 2=Fail, 3=Pending)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Audio QC status must be an integer' })
  @IsIn([0, 1, 2, 3], { message: 'Audio QC status must be 0 (NA), 1 (Pass), 2 (Fail), or 3 (Pending)' })
  audio_qc_status?: number;

  /**
   * Audio QC fail reason (1-8)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Audio1 status must be an integer' })
  @IsIn([1, 2, 3, 4, 5, 6, 7, 8], { message: 'Audio1 status must be between 1 and 8' })
  audio1_status?: number;

  /**
   * Audio Re-QC status (0=NA, 1=Pass, 2=Fail, 3=Pending)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'QC recheck status audio must be an integer' })
  @IsIn([0, 1, 2, 3], { message: 'QC recheck status audio must be 0 (NA), 1 (Pass), 2 (Fail), or 3 (Pending)' })
  qc_recheck_status_audio?: number;

  /**
   * Interview status (0,10,20,30,40,50,60,70,80,90)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Status must be an integer' })
  @IsIn([0, 10, 20, 30, 40, 50, 60, 70, 80, 90], { 
    message: 'Status must be one of: 0, 10, 20, 30, 40, 50, 60, 70, 80, 90' 
  })
  status?: number;

  /**
   * Server date filter
   */
  @IsOptional()
  @IsString({ message: 'Server date must be a string' })
  @Transform(({ value }) => value?.trim())
  server_date?: string;

  /**
   * Interview start time
   */
  @IsOptional()
  @IsString({ message: 'Start time must be a string' })
  @Transform(({ value }) => value?.trim())
  start_time?: string;

  /**
   * Interview end time
   */
  @IsOptional()
  @IsString({ message: 'End time must be a string' })
  @Transform(({ value }) => value?.trim())
  end_time?: string;

  /**
   * IVR Call Report
   */
  @IsOptional()
  @IsString({ message: 'Broadcast call report must be a string' })
  @Transform(({ value }) => value?.trim())
  broadcast_call_report?: string;

  /**
   * IVR Status
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Broadcast status must be an integer' })
  broadcast_status?: number;

  /**
   * Final outcome color (blue, green, red, amber)
   */
  @IsOptional()
  @IsString({ message: 'Outcome color must be a string' })
  @IsIn(['blue', 'green', 'red', 'amber'], { message: 'Outcome color must be blue, green, red, or amber' })
  outcome_color?: string;

  /**
   * QC scenario color (blue, green, red, amber)
   */
  @IsOptional()
  @IsString({ message: 'QC scenario color must be a string' })
  @IsIn(['blue', 'green', 'red', 'amber'], { message: 'QC scenario color must be blue, green, red, or amber' })
  qc_scenario_color?: string;

  /**
   * Audio quality
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Audio 1 quality must be an integer' })
  audio_1_quality?: number;

  /**
   * QC recheck audio value
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'QC recheck audio value must be an integer' })
  qc_recheck_audio_value?: number;

  /**
   * QC scenario
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'QC scenario must be an integer' })
  qc_scenario?: number;

  /**
   * Over achievement flag
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Over achievement must be an integer' })
  @IsIn([0, 1], { message: 'Over achievement must be 0 or 1' })
  over_achievement?: number;

  /**
   * Collection device ID
   */
  @IsOptional()
  @IsString({ message: 'Collect device ID must be a string' })
  @Length(1, 100, { message: 'Collect device ID must be between 1 and 100 characters' })
  @Transform(({ value }) => value?.trim())
  collect_device_id?: string;
}

/**
 * DTO for single interview detail by server ID
 */
export class InterviewDetailDto {
  /**
   * Server ID of the interview
   */
  @Type(() => Number)
  @IsInt({ message: 'Server ID must be an integer' })
  @Min(1, { message: 'Server ID must be at least 1' })
  server_id: number;
}

// Export the main DTO as default
export default InterviewLogQueryDto;
