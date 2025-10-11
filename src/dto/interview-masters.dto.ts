import { IsOptional, IsString, IsNumber, IsBoolean, IsInt, Min, Max, Length, IsArray, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for Interview Masters API responses
 */
export class InterviewMasterDto {
  @IsInt()
  id!: number;

  @IsString()
  @Length(1, 255)
  fullname!: string;

  @IsString()
  @Length(1, 100)
  login_id!: string;

  @IsInt()
  @Min(0)
  total_data_submitted!: number;

  @IsBoolean()
  is_active!: boolean;

  @IsString()
  created_at!: string;

  @IsString()
  updated_at!: string;
}

/**
 * DTO for Interview Masters list response
 */
export class InterviewMastersListResponseDto {
  @IsInt()
  total!: number;

  @IsInt()
  page!: number;

  @IsInt()
  limit!: number;

  @IsInt()
  total_pages!: number;

  data!: InterviewMasterDto[];
}

/**
 * DTO for Interview Masters query parameters
 */
export class InterviewMastersQueryDto {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  search?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_active?: boolean;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  login_id?: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  fullname?: string;
}

/**
 * DTO for Interview Master statistics
 */
export class InterviewMasterStatsDto {
  @IsInt()
  total_interviewers!: number;

  @IsInt()
  active_interviewers!: number;

  @IsInt()
  inactive_interviewers!: number;

  @IsInt()
  total_data_submitted!: number;

  @IsNumber()
  average_data_per_interviewer!: number;
}

/**
 * DTO for Interview Master update request
 */
export class InterviewMasterUpdateDto {
  @IsOptional()
  @IsString()
  @Length(1, 255)
  fullname?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  login_id?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  total_data_submitted?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt({ each: true })
  assigned_ac?: number[];
}

/**
 * DTO for Interview Master AC assignment update (only assigned_ac required)
 */
export class InterviewMasterACUpdateDto {
  @IsNotEmpty()
  @IsArray()
  @IsInt({ each: true })
  assigned_ac!: number[];
}

/**
 * DTO for single user AC assignment request
 */
export class SingleUserACAssignmentDto {
  @IsNotEmpty()
  @IsArray()
  @IsInt({ each: true })
  assigned_ac!: number[];
}

/**
 * DTO for bulk AC assignment request
 */
export class BulkACAssignmentDto {
  @IsNotEmpty()
  @IsArray()
  user_assignments!: UserACAssignmentDto[];
}

/**
 * DTO for individual user AC assignment
 */
export class UserACAssignmentDto {
  @IsNotEmpty()
  @IsInt()
  user_id!: number;

  @IsNotEmpty()
  @IsArray()
  @IsInt({ each: true })
  assigned_ac!: number[];
}

/**
 * DTO for bulk AC assignment response
 */
export class BulkACAssignmentResponseDto {
  @IsInt()
  total_processed!: number;

  @IsInt()
  successful_assignments!: number;

  @IsInt()
  failed_assignments!: number;

  @IsArray()
  results!: UserACAssignmentResultDto[];
}

/**
 * DTO for individual user AC assignment result
 */
export class UserACAssignmentResultDto {
  @IsInt()
  user_id!: number;

  @IsString()
  fullname!: string;

  @IsBoolean()
  success!: boolean;

  @IsArray()
  assigned_ac!: number[];

  @IsOptional()
  @IsString()
  error?: string;
}

/**
 * DTO for Interview Master update response
 */
export class InterviewMasterUpdateResponseDto {
  @IsInt()
  user_id!: number;

  @IsString()
  fullname!: string;

  @IsString()
  login_id!: string;

  @IsInt()
  total_data_submitted!: number;

  @IsBoolean()
  is_active!: boolean;

  @IsInt({ each: true })
  assigned_ac!: number[];

  @IsString()
  updated_at!: string;
}

/**
 * DTO for Interview Master update form data (GET response)
 */
export class InterviewMasterUpdateFormDto {
  @IsInt()
  user_id!: number;

  @IsString()
  fullname!: string;

  @IsString()
  login_id!: string;

  @IsInt()
  total_data_submitted!: number;

  @IsBoolean()
  is_active!: boolean;

  @IsInt({ each: true })
  assigned_ac!: number[];

  @IsString()
  updated_at!: string;
}

/**
 * DTO for Interview Assigned List item
 */
export class InterviewAssignedItemDto {
  @IsInt()
  user_id!: number;

  @IsString()
  fullname!: string;

  @IsString()
  login_id!: string;

  @IsInt({ each: true })
  assigned_ac!: number[];
}

/**
 * DTO for Interview Assigned List query parameters
 */
export class InterviewAssignedListQueryDto {
  @IsOptional()
  @IsString()
  @Length(1, 255)
  fullname?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  login_id?: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  agency_name?: string;
}

/**
 * DTO for Interview Assigned List response
 */
export class InterviewAssignedListResponseDto {
  @IsInt()
  total!: number;

  @IsArray()
  data!: InterviewAssignedItemDto[];
}
