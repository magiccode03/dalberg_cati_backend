/**
 * Master AC Index DTOs
 * Data Transfer Objects for Master AC Index operations
 */

import { IsOptional, IsString, IsInt, Min, Max, Length } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Master AC Index Search DTO
 * For filtering and searching Master AC Index records
 */
export class MasterACIndexSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  ac_code?: number;

  @IsOptional()
  @IsString({ message: 'AC name must be a string' })
  @Length(1, 255, { message: 'AC name must be between 1 and 255 characters' })
  ac_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Agency ID must be an integer' })
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number = 20;
}

/**
 * Master AC Index Search Query DTO
 * For specific search operations with limited filters
 */
export class MasterACIndexSearchQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Agency ID must be an integer' })
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number = 20;
}

/**
 * Master AC Index Update DTO
 * For updating agency assignment to AC
 */
export class MasterACIndexUpdateDto {
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  ac_code!: number;

  @Type(() => Number)
  @IsInt({ message: 'Agency ID must be an integer' })
  agency_id!: number;
}
