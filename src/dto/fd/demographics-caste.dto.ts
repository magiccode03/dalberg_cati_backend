import 'reflect-metadata';
import { IsOptional, IsInt, IsString, IsIn, Min, Max, Length } from 'class-validator';
import { Transform, Type } from 'class-transformer';

/**
 * Demographics Caste API DTOs
 * Data Transfer Objects with validation for caste-wise demographic analysis
 */

export class CasteQueryDto {
  /**
   * Progress type - determines administrative level
   * 1 = PC, 2 = District, 3 = Zone, 4 = AC (default)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Progress type must be an integer' })
  @IsIn([1, 2, 3, 4], { message: 'Progress type must be 1 (PC), 2 (District), 3 (Zone), or 4 (AC)' })
  progress_type?: number = 4;

  /**
   * PSU Code - search by specific code (AC/PC/District/Zone code)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'PSU code must be an integer' })
  @Min(1, { message: 'PSU code must be at least 1' })
  psu_code?: number;

  /**
   * PSU Name - search by name (AC/PC/District/Zone name)
   * Supports partial matching with LIKE operator
   */
  @IsOptional()
  @IsString({ message: 'PSU name must be a string' })
  @Length(1, 255, { message: 'PSU name must be between 1 and 255 characters' })
  @Transform(({ value }) => value?.trim())
  psu_name?: string;

  /**
   * PSU Caste Met - filter by caste coverage status
   * 1 = First Caste Not Met (rank 1 caste with difference <= 0)
   * 2 = Second Caste Not Met (rank 2 caste with difference <= 0)
   * 3 = Third Caste Not Met (rank 3 caste with difference <= 0)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'PSU caste met must be an integer' })
  @IsIn([1, 2, 3], { message: 'PSU caste met must be 1 (First Caste Not Met), 2 (Second Caste Not Met), or 3 (Third Caste Not Met)' })
  psu_caste_met?: number;

  /**
   * Progress page - auto-generated page identifier based on progress_type
   * This is typically set automatically by the service layer
   */
  @IsOptional()
  @IsString({ message: 'Progress page must be a string' })
  @IsIn(['ac', 'pc', 'district', 'zone'], { message: 'Progress page must be ac, pc, district, or zone' })
  progress_page?: string;
}

/**
 * DTO for caste export functionality
 */
class CasteExportDto extends CasteQueryDto {
  /**
   * Export format
   */
  @IsOptional()
  @IsString({ message: 'Format must be a string' })
  @IsIn(['csv', 'excel'], { message: 'Format must be csv or excel' })
  format?: string = 'csv';
}

/**
 * DTO for caste navigation tiles
 */
class CasteNavigationDto {
  /**
   * Include counts in navigation tiles
   */
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  include_counts?: boolean = true;
}

/**
 * DTO for caste filter combinations
 */
class CasteFilterDto {
  /**
   * Progress type
   */
  @Type(() => Number)
  @IsInt({ message: 'Progress type must be an integer' })
  @IsIn([1, 2, 3, 4], { message: 'Progress type must be 1 (PC), 2 (District), 3 (Zone), or 4 (AC)' })
  progress_type: number;

  /**
   * Multiple caste met filters
   */
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') return value.split(',').map(Number);
    return [value];
  })
  @IsInt({ each: true, message: 'Each caste met filter must be an integer' })
  @IsIn([1, 2, 3], { each: true, message: 'Each caste met filter must be 1, 2, or 3' })
  caste_met_filters?: number[];

  /**
   * Minimum coverage threshold
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Minimum coverage must be an integer' })
  @Min(0, { message: 'Minimum coverage must be at least 0' })
  @Max(100, { message: 'Minimum coverage must be at most 100' })
  min_coverage?: number;

  /**
   * Maximum coverage threshold
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Maximum coverage must be an integer' })
  @Min(0, { message: 'Maximum coverage must be at least 0' })
  @Max(100, { message: 'Maximum coverage must be at most 100' })
  max_coverage?: number;
}

/**
 * DTO for caste recommendations
 */
class CasteRecommendationsDto {
  /**
   * Entity type and code for recommendations
   */
  @Type(() => Number)
  @IsInt({ message: 'Progress type must be an integer' })
  @IsIn([1, 2, 3, 4], { message: 'Progress type must be 1 (PC), 2 (District), 3 (Zone), or 4 (AC)' })
  progress_type: number;

  @Type(() => Number)
  @IsInt({ message: 'Entity code must be an integer' })
  @Min(1, { message: 'Entity code must be at least 1' })
  entity_code: number;

  /**
   * Priority level for recommendations
   */
  @IsOptional()
  @IsString({ message: 'Priority must be a string' })
  @IsIn(['high', 'medium', 'low', 'all'], { message: 'Priority must be high, medium, low, or all' })
  priority?: string = 'all';

  /**
   * Maximum number of recommendations
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(20, { message: 'Limit must be at most 20' })
  limit?: number = 10;
}

/**
 * DTO for bulk caste operations
 */
class BulkCasteDto {
  /**
   * Entity codes for bulk operations
   */
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') return value.split(',').map(Number);
    return [value];
  })
  @IsInt({ each: true, message: 'Each entity code must be an integer' })
  @Min(1, { each: true, message: 'Each entity code must be at least 1' })
  entity_codes: number[];

  /**
   * Progress type for bulk operation
   */
  @Type(() => Number)
  @IsInt({ message: 'Progress type must be an integer' })
  @IsIn([1, 2, 3, 4], { message: 'Progress type must be 1 (PC), 2 (District), 3 (Zone), or 4 (AC)' })
  progress_type: number;

  /**
   * Operation type
   */
  @IsString({ message: 'Operation must be a string' })
  @IsIn(['export', 'analyze', 'compare'], { message: 'Operation must be export, analyze, or compare' })
  operation: string;
}

// Export all DTOs
export {
  CasteQueryDto as default,
  CasteExportDto,
  CasteNavigationDto,
  CasteFilterDto,
  CasteRecommendationsDto,
  BulkCasteDto
};
