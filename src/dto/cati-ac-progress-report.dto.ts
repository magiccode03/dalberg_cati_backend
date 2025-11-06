import { IsString, IsNumber, IsOptional, IsInt, Min, IsDateString } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for CATI AC progress report query parameters
 */
export class CatiAcProgressReportQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be positive' })
  ac_code?: number;

  @IsOptional()
  @IsString({ message: 'AC name must be a string' })
  ac_name?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Date must be in YYYY-MM-DD format' })
  date?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Start date must be in YYYY-MM-DD format' })
  start_date?: string;

  @IsOptional()
  @IsDateString({}, { message: 'End date must be in YYYY-MM-DD format' })
  end_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  limit?: number;
}
