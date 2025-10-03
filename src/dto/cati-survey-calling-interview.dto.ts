import { IsString, IsNumber, IsOptional, IsEnum, Min, Max, IsDateString } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for CATI Survey Calling Interview query parameters
 */
export class CatiSurveyCallingInterviewQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  supervisor_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @IsString()
  district_name?: string;

  @IsOptional()
  @IsString()
  zone_name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_call_attempt?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_call_attempt?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  call_received?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  qc?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  qc_status?: number;

  @IsOptional()
  @IsDateString()
  generate_date_from?: string;

  @IsOptional()
  @IsDateString()
  generate_date_to?: string;

  @IsOptional()
  @IsDateString()
  call_date_from?: string;

  @IsOptional()
  @IsDateString()
  call_date_to?: string;

  @IsOptional()
  @IsDateString()
  survey_complete_date_from?: string;

  @IsOptional()
  @IsDateString()
  survey_complete_date_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  invalid_phone?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  reject_reason?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  recomplete?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sort_by?: string = 'id';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sort_order?: 'ASC' | 'DESC' = 'ASC';
}

/**
 * DTO for CATI Survey Calling Interview by Teleform User ID request
 */
export class CatiSurveyCallingInterviewByTeleformUserDto {
  @IsNumber()
  @Type(() => Number)
  teleformUserId!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

/**
 * DTO for CATI Survey Calling Interview by Status request
 */
export class CatiSurveyCallingInterviewByStatusDto {
  @IsNumber()
  @Type(() => Number)
  status!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

/**
 * DTO for CATI Survey Calling Interview by AC Code request
 */
export class CatiSurveyCallingInterviewByAcCodeDto {
  @IsNumber()
  @Type(() => Number)
  acCode!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

/**
 * DTO for CATI Survey Calling Interview search request
 */
export class CatiSurveyCallingInterviewSearchDto {
  @IsString()
  searchTerm!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

/**
 * DTO for CATI Survey Calling Interview summary request
 */
export class CatiSurveyCallingInterviewSummaryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsDateString()
  generate_date_from?: string;

  @IsOptional()
  @IsDateString()
  generate_date_to?: string;
}

/**
 * DTO for updating interview status
 */
export class UpdateInterviewStatusDto {
  @IsNumber()
  @Type(() => Number)
  status!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  reject_reason?: number;

  @IsOptional()
  @IsDateString()
  survey_complete_date?: string;

  @IsOptional()
  @IsString()
  callid?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  starttime?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  endtime?: number;
}
