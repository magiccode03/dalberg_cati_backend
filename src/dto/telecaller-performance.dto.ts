import { IsString, IsNumber, IsOptional, IsInt, Min, IsDateString, IsEnum } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for telecaller performance query parameters
 */
export class TelecallerPerformanceQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Teleform user ID must be an integer' })
  @Min(1, { message: 'Teleform user ID must be positive' })
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be positive' })
  ac_code?: number;

  @IsOptional()
  @IsEnum(['today', 'week'], { message: 'Filter must be either today or week' })
  filter?: 'today' | 'week';

  @IsOptional()
  @IsDateString({}, { message: 'Date must be in YYYY-MM-DD format' })
  date?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Start date must be in YYYY-MM-DD format' })
  start_date?: string;

  @IsOptional()
  @IsDateString({}, { message: 'End date must be in YYYY-MM-DD format' })
  end_date?: string;
}

/**
 * DTO for day-wise telecaller performance query parameters
 */
export class TelecallerPerformanceDaywiseQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Teleform user ID must be an integer' })
  @Min(1, { message: 'Teleform user ID must be positive' })
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be positive' })
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Days must be an integer' })
  @Min(1, { message: 'Days must be at least 1' })
  @Transform(({ value }) => value ? parseInt(value) : 7)
  days?: number = 7;

  @IsOptional()
  @IsDateString({}, { message: 'Start date must be in YYYY-MM-DD format' })
  start_date?: string;

  @IsOptional()
  @IsDateString({}, { message: 'End date must be in YYYY-MM-DD format' })
  end_date?: string;
}

