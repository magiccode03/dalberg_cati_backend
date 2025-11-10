import { IsOptional, IsInt, Min, Max, IsEnum, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for Call Detail query parameters
 */
export class CallDetailQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Teleform User ID must be an integer' })
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC Code must be an integer' })
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Telecalling group ID must be an integer' })
  @Min(1, { message: 'Telecalling group ID must be positive' })
  telecalling_group_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Call Received must be 0 or 1' })
  @Min(0, { message: 'Call Received must be 0 or 1' })
  @Max(1, { message: 'Call Received must be 0 or 1' })
  call_received?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Duration must be an integer' })
  @Min(0, { message: 'Duration must be positive' })
  duration?: number;

  @IsOptional()
  @IsEnum(['today', 'week'], { message: 'Filter must be either today or week' })
  filter?: 'today' | 'week';

  @IsOptional()
  @IsDateString({}, { message: 'Date must be a valid date (YYYY-MM-DD)' })
  date?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Date from must be a valid date (YYYY-MM-DD)' })
  date_from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Date to must be a valid date (YYYY-MM-DD)' })
  date_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(1000, { message: 'Limit cannot exceed 1000' })
  limit?: number = 100;
}

