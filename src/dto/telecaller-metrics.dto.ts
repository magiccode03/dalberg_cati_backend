import { IsString, IsNumber, IsOptional, IsInt, Min, IsDateString, IsEnum, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for telecaller metrics query parameters
 */
export class TelecallerMetricsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be positive' })
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Teleform user ID must be an integer' })
  @Min(1, { message: 'Teleform user ID must be positive' })
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Telecalling group ID must be an integer' })
  @Min(1, { message: 'Telecalling group ID must be positive' })
  telecalling_group_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Status must be an integer' })
  status?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Date from must be in YYYY-MM-DD format' })
  date_from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Date to must be in YYYY-MM-DD format' })
  date_to?: string;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : 1)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : 20)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(1000, { message: 'Limit must not exceed 1000' })
  limit?: number = 20;
}

