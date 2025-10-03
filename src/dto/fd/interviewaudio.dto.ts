import { IsOptional, IsString, IsNumber, IsDateString, IsIn, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

/**
 * Interview Audio Search Query DTO
 * Validation for search parameters
 */
export class InterviewAudioSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  server_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsIn([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsIn([1, 2, 3])
  audio_qc?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsIn([1, 2, 3])
  audio_qc_status?: number;

  @IsOptional()
  @IsString()
  interview_date?: string;

  @IsOptional()
  @IsString()
  server_date?: string;

  @IsOptional()
  @IsString()
  device_id?: string;

  @IsOptional()
  @IsString()
  submission_token?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 50;
}

/**
 * Interview Audio Details Query DTO
 * Validation for getting specific interview details
 */
export class InterviewAudioDetailsDto {
  @IsString()
  submission_token!: string;
}

/**
 * Interview Audio Download Query DTO
 * Validation for audio file download
 */
export class InterviewAudioDownloadDto {
  @IsString()
  submission_token!: string;

  @IsOptional()
  @IsString()
  @IsIn(['audio1', 'audio2', 'audio3'])
  audio_column?: string = 'audio1';
}

/**
 * Interview Audio Statistics Query DTO
 * Validation for statistics parameters
 */
export class InterviewAudioStatisticsDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @IsString()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsString()
  @IsDateString()
  date_to?: string;
}

/**
 * Interview Audio Export Query DTO
 * Validation for export parameters
 */
export class InterviewAudioExportDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @IsString()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsString()
  @IsDateString()
  date_to?: string;

  @IsOptional()
  @IsString()
  @IsIn(['csv', 'excel'])
  format?: string = 'csv';
}

/**
 * Interview Audio Response DTO
 * Response structure for interview audio records
 */
export class InterviewAudioResponseDto {
  success: boolean;
  data: Array<{
    server_token: string;
    ac_code: number;
    ac_name: string;
    interview_date: string;
    interview_audio: string | null;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  filters: {
    ac_codes: Array<{ ac_code: number; ac_name: string }>;
    interview_dates: string[];
  };
  message: string;
  timestamp: string;
}

/**
 * Interview Audio Details Response DTO
 * Response structure for interview audio details
 */
export class InterviewAudioDetailsResponseDto {
  success: boolean;
  data: {
    server_token: string;
    server_id: number;
    ac_code: number;
    ac_name: string;
    interview_date: string;
    status: number;
    audio_qc: number;
    audio_qc_status: number;
    audio_files: {
      audio1?: {
        filename: string;
        duration?: string;
        status: number;
        url: string;
      };
      audio2?: {
        filename: string;
        duration?: string;
        status: number;
        url: string;
      };
      audio3?: {
        filename: string;
        duration?: string;
        status: number;
        url: string;
      };
    };
  };
  message: string;
  timestamp: string;
}

/**
 * Interview Audio Statistics Response DTO
 * Response structure for statistics
 */
export class InterviewAudioStatisticsResponseDto {
  success: boolean;
  data: {
    total_interviews: number;
    audio_qc_pending: number;
    audio_qc_failed: number;
    audio_qc_passed: number;
    total_audio_files: number;
    failed_audio_files: number;
    completion_percentage: number;
  };
  message: string;
  timestamp: string;
}

/**
 * Interview Audio Filter Options Response DTO
 * Response structure for filter options
 */
export class InterviewAudioFilterOptionsResponseDto {
  success: boolean;
  data: {
    ac_codes: Array<{ ac_code: number; ac_name: string }>;
    interview_dates: string[];
    audio_qc_statuses: Array<{ value: number; label: string }>;
    agencies: Array<{ agency_id: number; agency_name: string }>;
  };
  message: string;
  timestamp: string;
}

/**
 * Interview Audio Summary Response DTO
 * Response structure for summary
 */
export class InterviewAudioSummaryResponseDto {
  success: boolean;
  data: {
    total_interviews: number;
    audio_qc_failed: number;
    audio_qc_passed: number;
    audio_qc_pending: number;
    completion_percentage: number;
    last_updated: string;
    quality_metrics: {
      total_audio_files: number;
      failed_audio_files: number;
      success_rate: number;
    };
  };
  message: string;
  timestamp: string;
}


