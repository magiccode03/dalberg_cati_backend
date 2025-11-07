import 'reflect-metadata';
import { IsOptional, IsInt, IsString, IsIn, Min, Max, Length, IsDateString } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for Rejection Report query parameters
 * Based on rejection_report_api.md specifications
 */
export class RejectionReportQueryDto {
  /**
   * Report period for data filtering
   */
  @IsOptional()
  @IsString({ message: 'Report days must be a string' })
  @IsIn(['all', 'today', 'yesterday', 'dby', 'l3', 'l7', 'l15', 'currentmonth', 'custom'], {
    message: 'Report days must be one of: all, today, yesterday, dby, l3, l7, l15, currentmonth, custom'
  })
  @Transform(({ value }) => value?.trim())
  report_days?: string;

  /**
   * Start date for custom range (YYYY-MM-DD format)
   */
  @IsOptional()
  @IsString({ message: 'Custom date must be a string' })
  @Transform(({ value }) => value?.trim())
  custom_date?: string;

  /**
   * End date for custom range (YYYY-MM-DD format)
   */
  @IsOptional()
  @IsString({ message: 'Custom date end must be a string' })
  @Transform(({ value }) => value?.trim())
  custom_date_end?: string;

  /**
   * Report level filtering
   */
  @IsOptional()
  @IsString({ message: 'Report level must be a string' })
  @IsIn(['0', 'ac', 'interviewer', 'polingstation'], {
    message: 'Report level must be one of: 0, ac, interviewer, polingstation'
  })
  @Transform(({ value }) => value?.trim())
  report_level?: string;

  /**
   * Assembly Constituency code
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;



  /**
   * Interviewer ID
   */
  @IsOptional()
  @IsString({ message: 'Interviewer ID must be a string' })
  @Length(1, 50, { message: 'Interviewer ID must be between 1 and 50 characters' })
  @Transform(({ value }) => value?.trim())
  interviewer_id?: string;


  /**
   * Quality report status filter
   */
  @IsOptional()
  @IsString({ message: 'Quality report status must be a string' })
  @IsIn([
    'autorejectstatus', 'shortinterviewstatus', 'duplicatemobilenumberstatus', 
    'noaudionomobilestatus', 'gpsrejectedstatus', 'autorejectedstatus', 
    'rtastatus', 'reautorejectedstatus', 'qcrejectstatus'
  ], {
    message: 'Quality report status must be a valid rejection type'
  })
  @Transform(({ value }) => value?.trim())
  qualityreportstatus?: string;

  /**
   * Server ID for specific interview search
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Server ID must be an integer' })
  @Min(1, { message: 'Server ID must be at least 1' })
  server_id?: number;

  /**
   * Mobile number search
   */
  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  @Length(10, 15, { message: 'Mobile number must be between 10 and 15 characters' })
  @Transform(({ value }) => value?.trim())
  mobile_no?: string;

  /**
   * Audio fail reason filter
   */
  @IsOptional()
  @IsString({ message: 'Audio fail reason must be a string' })
  @IsIn([
    'survey_conversation_gender', 'survey_conversation_upcoming', 'survey_conversation_2021_ae', 
    'survey_conversation_2024_election', 'no_conversation', 'irrelevant_conversation', 
    'interviewer_more_than_respondent_gender', 'interviewer_more_than_respondent_upcoming', 
    'interviewer_more_than_respondent_2021_ae', 'interviewer_more_than_respondent_2024_election', 
    'cannot_hear_response_clearly_gender', 'cannot_hear_response_clearly_upcoming', 
    'cannot_hear_response_clearly_2021_ae', 'cannot_hear_response_clearly_2024_election', 
    'survey_conversation_cannot_hear_previous', 'duplicate_audio', 'interviewer_acting_as_respondent', 'same_respondent_as_before'
  ], {
    message: 'Audio fail reason must be a valid audio failure type'
  })
  @Transform(({ value }) => value?.trim())
  audio_fail_reason?: string;

  /**
   * Page number for pagination (1-based)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  /**
   * Number of records per page
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Per page must be an integer' })
  @Min(1, { message: 'Per page must be at least 1' })
  @Max(1000, { message: 'Per page cannot exceed 1000' })
  per_page?: number;

}

/**
 * DTO for Rejection Report export parameters
 */
export class RejectionReportExportDto extends RejectionReportQueryDto {
  /**
   * Export format
   */
  @IsOptional()
  @IsString({ message: 'Format must be a string' })
  @IsIn(['csv', 'excel'], { message: 'Format must be csv or excel' })
  @Transform(({ value }) => value?.trim())
  format?: string;
}

// Export the main DTO as default
export default RejectionReportQueryDto;
