import { IsOptional, IsEnum, IsInt, Min, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for CATI Dashboard query parameters
 */
export class CatiDashboardQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Teleform User ID must be an integer' })
  @Min(1, { message: 'Teleform User ID must be positive' })
  teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC Code must be an integer' })
  @Min(1, { message: 'AC Code must be positive' })
  ac_code?: number;

  @IsOptional()
  @IsEnum(['today'], { message: 'Filter must be today' })
  filter?: 'today';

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

