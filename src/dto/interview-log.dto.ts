import 'reflect-metadata';
import { IsOptional, IsInt, IsString, IsIn, Min, Max, Length, IsDateString, IsArray, ArrayMinSize, ArrayMaxSize } from 'class-validator';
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
   * Date range filter - same as reports repository
   */
  @IsOptional()
  @IsString({ message: 'Interview date must be a string' })
  @IsIn(['all', 'today', 'yesterday', 'dby', 'custom', 'l3', 'l7', 'l15', 'currentmonth'], {
    message: 'Interview date must be one of: all, today, yesterday, dby, custom, l3, l7, l15, currentmonth'
  })
  interview_date?: string;

  /**
   * Start date for custom range (YYYY-MM-DD format) - Required when interview_date = 'custom'
   */
  @IsOptional()
  @IsDateString({}, { message: 'Custom date must be a valid date string (YYYY-MM-DD)' })
  custom_date?: string;

  /**
   * End date for custom range (YYYY-MM-DD format) - Required when interview_date = 'custom'
   */
  @IsOptional()
  @IsDateString({}, { message: 'Custom date end must be a valid date string (YYYY-MM-DD)' })
  custom_date_end?: string;

  /**
   * Assembly Constituency code
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;

  /**
   * Polling Station code - can be integer or compound format (AC_CODE_PS_CODE)
   */
  @IsOptional()
  @IsString({ message: 'PS code must be a string' })
  @Transform(({ value }) => {
    // Handle compound format like "1_109" or simple integer string
    if (typeof value === 'string') {
      return value;
    }
    return value?.toString();
  })
  ps_code?: string;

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
   * Audio QC status (0=NA, 1=Pending, 2=Completed) - supports multiple selection
   */
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (typeof value === 'string') {
      const values = value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    if (Array.isArray(value)) {
      const values = value.map(v => parseInt(v)).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    const parsed = parseInt(value);
    return !isNaN(parsed) ? [parsed] : undefined;
  })
  @IsArray({ message: 'Audio QC must be an array of integers' })
  @ArrayMinSize(1, { message: 'Audio QC array must have at least one value' })
  @ArrayMaxSize(3, { message: 'Audio QC array cannot have more than 3 values' })
  @IsInt({ each: true, message: 'Each Audio QC value must be an integer' })
  @IsIn([0, 1, 2], { each: true, message: 'Each Audio QC value must be 0 (NA), 1 (Pending), or 2 (Completed)' })
  audio_qc?: number[];

  /**
   * Audio QC result (0=NA, 1=Pass, 2=Fail, 3=Pending) - supports multiple selection
   */
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (typeof value === 'string') {
      const values = value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    if (Array.isArray(value)) {
      const values = value.map(v => parseInt(v)).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    const parsed = parseInt(value);
    return !isNaN(parsed) ? [parsed] : undefined;
  })
  @IsArray({ message: 'Audio QC status must be an array of integers' })
  @ArrayMinSize(1, { message: 'Audio QC status array must have at least one value' })
  @ArrayMaxSize(4, { message: 'Audio QC status array cannot have more than 4 values' })
  @IsInt({ each: true, message: 'Each Audio QC status value must be an integer' })
  @IsIn([0, 1, 2, 3], { each: true, message: 'Each Audio QC status value must be 0 (NA), 1 (Pass), 2 (Fail), or 3 (Pending)' })
  audio_qc_status?: number[];

  /**
   * Audio QC fail reason (1-8) - supports multiple selection
   */
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (typeof value === 'string') {
      const values = value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    if (Array.isArray(value)) {
      const values = value.map(v => parseInt(v)).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    const parsed = parseInt(value);
    return !isNaN(parsed) ? [parsed] : undefined;
  })
  @IsArray({ message: 'Audio1 status must be an array of integers' })
  @ArrayMinSize(1, { message: 'Audio1 status array must have at least one value' })
  @ArrayMaxSize(8, { message: 'Audio1 status array cannot have more than 8 values' })
  @IsInt({ each: true, message: 'Each Audio1 status value must be an integer' })
  @IsIn([1, 2, 3, 4, 5, 6, 7, 8], { each: true, message: 'Each Audio1 status value must be between 1 and 8' })
  audio1_status?: number[];

  /**
   * Audio Re-QC status (0=NA, 1=Pass, 2=Fail, 3=Pending) - supports multiple selection
   */
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (typeof value === 'string') {
      const values = value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    if (Array.isArray(value)) {
      const values = value.map(v => parseInt(v)).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    const parsed = parseInt(value);
    return !isNaN(parsed) ? [parsed] : undefined;
  })
  @IsArray({ message: 'QC recheck status audio must be an array of integers' })
  @ArrayMinSize(1, { message: 'QC recheck status audio array must have at least one value' })
  @ArrayMaxSize(4, { message: 'QC recheck status audio array cannot have more than 4 values' })
  @IsInt({ each: true, message: 'Each QC recheck status audio value must be an integer' })
  @IsIn([0, 1, 2, 3], { each: true, message: 'Each QC recheck status audio value must be 0 (NA), 1 (Pass), 2 (Fail), or 3 (Pending)' })
  qc_recheck_status_audio?: number[];

  /**
   * Interview status (0,10,20,30,40,50,60,70,80,90) - supports multiple selection
   */
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (typeof value === 'string') {
      const values = value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    if (Array.isArray(value)) {
      const values = value.map(v => parseInt(v)).filter(v => !isNaN(v));
      return values.length > 0 ? values : undefined;
    }
    const parsed = parseInt(value);
    return !isNaN(parsed) ? [parsed] : undefined;
  })
  @IsArray({ message: 'Status must be an array of integers' })
  @ArrayMinSize(1, { message: 'Status array must have at least one value' })
  @ArrayMaxSize(10, { message: 'Status array cannot have more than 10 values' })
  @IsInt({ each: true, message: 'Each status value must be an integer' })
  @IsIn([0, 10, 20, 30, 40, 50, 60, 70, 80, 90], { 
    each: true,
    message: 'Each status value must be one of: 0, 10, 20, 30, 40, 50, 60, 70, 80, 90' 
  })
  status?: number[];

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
  // qc_scenario_color?: string; // Column doesn't exist in MySQL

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

  /**
   * Page number for pagination (default: 1)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  /**
   * Records per page (default: 50, max: 100)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number;
}

// Export the main DTO as default
export default InterviewLogQueryDto;
