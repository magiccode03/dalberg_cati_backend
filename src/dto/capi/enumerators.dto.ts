import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for enumerator list query parameters
 */
export class EnumeratorListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(10000, { message: 'Limit cannot exceed 10000' })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  limit?: number;
}

