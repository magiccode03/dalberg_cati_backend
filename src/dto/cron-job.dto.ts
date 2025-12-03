/**
 * CRON Job Manager DTOs
 * Data Transfer Objects for CRON job management with validation
 */

import 'reflect-metadata';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsInt,
  Min,
  Max,
  IsDateString,
  IsObject,
  ValidateNested,
  IsArray,
  IsUrl,
  IsIn,
  MinLength,
  MaxLength
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Job Type Enum
export enum JobTypeEnum {
  SCRIPT = 'script',
  API = 'api',
  QUEUE = 'queue',
  DATABASE = 'database',
  COMMAND = 'command'
}

// Create/Update Job DTO
export class CreateCronJobDto {
  @IsString()
  @IsNotEmpty({ message: 'Job name is required' })
  @MinLength(1, { message: 'Job name must not be empty' })
  @MaxLength(255, { message: 'Job name must not exceed 255 characters' })
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(JobTypeEnum, { message: 'Invalid job type' })
  jobType!: JobTypeEnum;

  @IsString()
  @IsNotEmpty({ message: 'Cron expression is required' })
  @MaxLength(100, { message: 'Cron expression must not exceed 100 characters' })
  cronExpression!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Timezone must not exceed 50 characters' })
  timezone?: string = 'Asia/Kolkata';

  @IsOptional()
  @IsBoolean()
  enabled?: boolean = true;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsObject()
  @IsNotEmpty({ message: 'Config is required' })
  config!: any;

  @IsOptional()
  @IsObject()
  retryConfig?: any;

  @IsOptional()
  @IsObject()
  notificationConfig?: any;
}

export class UpdateCronJobDto {
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Job name must not be empty' })
  @MaxLength(255, { message: 'Job name must not exceed 255 characters' })
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(JobTypeEnum, { message: 'Invalid job type' })
  jobType?: JobTypeEnum;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Cron expression must not exceed 100 characters' })
  cronExpression?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Timezone must not exceed 50 characters' })
  timezone?: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsObject()
  config?: any;

  @IsOptional()
  @IsObject()
  retryConfig?: any;

  @IsOptional()
  @IsObject()
  notificationConfig?: any;
}

// Toggle Job DTO
export class ToggleCronJobDto {
  @IsBoolean()
  @IsNotEmpty({ message: 'Enabled status is required' })
  enabled!: boolean;
}

// Query DTOs
export class ListCronJobsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['enabled', 'disabled', 'running', 'failed'])
  status?: string;

  @IsOptional()
  @IsEnum(JobTypeEnum)
  type?: JobTypeEnum;
}

export class GetJobLogsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsIn(['pending', 'running', 'success', 'failed', 'skipped', 'timeout'])
  status?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}

export class GetExecutionHistoryQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class GetNextRunsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  count?: number = 10;
}

// Response DTOs
export class CronJobResponseDto {
  id!: string;
  name!: string;
  description?: string;
  jobType!: string;
  cronExpression!: string;
  timezone!: string;
  enabled!: boolean;
  startDate?: string | null;
  endDate?: string | null;
  nextRun?: string | null;
  lastRun?: string | null;
  lastRunStatus?: string | null;
  executionCount?: number;
  failureCount?: number;
  averageDuration?: number;
  config?: any;
  retryConfig?: any;
  notificationConfig?: any;
  createdAt!: string;
  updatedAt!: string;
  createdBy!: string;
}

export class CronJobDetailResponseDto extends CronJobResponseDto {
  // Includes all fields from CronJobResponseDto
}

export class ExecutionLogItemDto {
  id!: string;
  logType!: string;
  logLevel!: string;
  message!: string;
  metadata?: any;
  createdAt!: string;
}

export class ExecutionResponseDto {
  id!: string;
  executionId!: string;
  startTime!: string;
  endTime?: string | null;
  duration?: number | null;
  status!: string;
  triggeredBy!: string;
  error?: string | null;
  logs?: ExecutionLogItemDto[];
}

export class ExecutionHistoryResponseDto {
  id!: string;
  executionId!: string;
  startTime!: string;
  endTime?: string | null;
  duration!: number;
  status!: string;
  triggeredBy!: string;
}

export class NextRunResponseDto {
  scheduledAt!: string;
  timezone!: string;
}

export class PaginationDto {
  page!: number;
  limit!: number;
  total!: number;
  totalPages!: number;
}

export class ListCronJobsResponseDto {
  data!: CronJobResponseDto[];
  pagination!: PaginationDto;
}

export class GetJobLogsResponseDto {
  data!: ExecutionResponseDto[];
  pagination!: PaginationDto;
}

export class GetExecutionHistoryResponseDto {
  data!: ExecutionHistoryResponseDto[];
  pagination!: PaginationDto;
}

export class GetNextRunsResponseDto {
  runs!: NextRunResponseDto[];
}

export class ExecutionLogResponseDto {
  id!: string;
  logType!: string;
  logLevel!: string;
  message!: string;
  metadata?: any;
  createdAt!: string;
}

export class GetExecutionLogsResponseDto {
  data!: ExecutionLogResponseDto[];
  pagination!: PaginationDto;
}

export class RunJobNowResponseDto {
  executionId!: string;
  status!: string;
  estimatedStartTime?: string;
}

