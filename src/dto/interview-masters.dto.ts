import { IsOptional, IsString, IsNumber, IsBoolean, IsInt, Min, Max, Length } from 'class-validator';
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
