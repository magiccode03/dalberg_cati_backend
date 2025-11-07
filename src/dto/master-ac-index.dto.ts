/**
 * Master AC Index DTOs - Simplified Version
 * Data Transfer Objects for Master AC Index API validation
 */

import { IsOptional, IsNumber, IsString, Min, Max, IsInt } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class MasterACIndexSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(300, { message: 'Limit cannot exceed 300' })
  limit?: number = 20;
}

// Response DTOs
export class MasterACIndexResponseDto {
  ac_code!: number;
  ac_name!: string;
  agency_id?: number;
  agency_name?: string;
  total_interview!: number;
  valid_interview!: number;
}

export class MasterACIndexListResponseDto {
  master_acs!: MasterACIndexResponseDto[];
  total_count!: number;
  current_page!: number;
  total_pages!: number;
  has_next!: boolean;
  has_previous!: boolean;
  filters?: MasterACIndexFiltersResponseDto; // Optional filters for search API
}

export class MasterACIndexFiltersResponseDto {
  agencies!: Array<{id: number, agency_name: string}>;
  ac_codes!: Array<{ac_code: number, ac_name: string, display_name: string}>;
}

export class MasterACIndexSearchQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(300, { message: 'Limit cannot exceed 300' })
  limit?: number = 20;
}

/**
 * Master AC Index Update DTO
 * For updating agency assignment to AC
 * Note: ac_code comes from query parameter, not request body
 */
export class MasterACIndexUpdateDto {
  @Type(() => Number)
  @IsInt({ message: 'Agency ID must be an integer' })
  agency_id!: number;
}
