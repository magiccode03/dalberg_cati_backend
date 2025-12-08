/**
 * Findings API DTOs
 * Based on finding_api.md documentation
 */

import { IsOptional, IsNumber, IsString, IsIn, IsInt, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class FindingsDto {
  /**
   * Findings page type
   */
  @IsOptional()
  @IsString()
  @IsIn(['vote-share-estimates', 'gain-and-losses', 'second-choice', 'approval-ratings', 'wisdom-of-crowds'], {
    message: 'Page name must be one of: vote-share-estimates, gain-and-losses, second-choice, approval-ratings, wisdom-of-crowds'
  })
  @Transform(({ value }) => value?.trim())
  page_name?: string;

  /**
   * Geographic level filtering
   */
  @IsOptional()
  @IsString()
  @IsIn(['ac', 'pc', 'district', 'zone'], {
    message: 'Progress type must be one of: ac, pc, district, zone'
  })
  @Transform(({ value }) => value?.trim())
  progress_type?: string;

  /**
   * Weight type for calculations
   */
  @IsOptional()
  @IsString()
  @IsIn(['nonweight', 'weight_demographic', 'weight_voteshare'], {
    message: 'Weight type must be one of: nonweight, weight_demographic, weight_voteshare'
  })
  @Transform(({ value }) => value?.trim())
  weight_type?: string;

  /**
   * Assembly Constituency code for AC level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;

  /**
   * Parliamentary Constituency code for PC level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'PC code must be an integer' })
  @Min(1, { message: 'PC code must be at least 1' })
  pc_code?: number;

  /**
   * District code for district level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'District code must be an integer' })
  @Min(1, { message: 'District code must be at least 1' })
  district_code?: number;

  /**
   * Zone code for zone level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Zone code must be an integer' })
  @Min(1, { message: 'Zone code must be at least 1' })
  zone_code?: number;

  /**
   * Question ID for chart data
   */
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  question_id?: string;

  /**
   * Chart ID for specific chart type
   */
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  chart_id?: string;

  /**
   * Demographic filter query
   */
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  demographic_filter?: string;

  /**
   * Page number for pagination (1-based)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  /**
   * Number of records per page
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Per page must be an integer' })
  @Min(1, { message: 'Per page must be at least 1' })
  @Max(1000, { message: 'Per page cannot exceed 1000' })
  per_page?: number;
}

/**
 * DTO for Chart Data parameters
 */
export class VoteShareEstimatesDto {
  /**
   * Geographic level filtering
   */
  @IsOptional()
  @IsString()
  @IsIn(['ac', 'pc', 'district', 'zone'], {
    message: 'Progress type must be one of: ac, pc, district, zone'
  })
  @Transform(({ value }) => value?.trim())
  progress_type?: string;

  /**
   * Assembly Constituency code for AC level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;

  /**
   * Parliamentary Constituency code for PC level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'PC code must be an integer' })
  @Min(1, { message: 'PC code must be at least 1' })
  pc_code?: number;

  /**
   * District code for district level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'District code must be an integer' })
  @Min(1, { message: 'District code must be at least 1' })
  district_code?: number;

  /**
   * Zone code for zone level filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Zone code must be an integer' })
  @Min(1, { message: 'Zone code must be at least 1' })
  zone_code?: number;

  /**
   * Page number for pagination
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  /**
   * Records per page
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Per page must be an integer' })
  @Min(1, { message: 'Per page must be at least 1' })
  @Max(1000, { message: 'Per page cannot exceed 1000' })
  per_page?: number;
}

export class ChartDataDto {
  /**
   * Question ID for chart data (required)
   */
  @IsString()
  @Transform(({ value }) => value?.trim())
  question_id: string;

  /**
   * Chart ID for specific chart type (required)
   */
  @IsString()
  @Transform(({ value }) => value?.trim())
  chart_id: string;

  /**
   * Weight type for calculations
   */
  @IsOptional()
  @IsString()
  @IsIn(['nonweight', 'weight_demographic', 'weight_voteshare'], {
    message: 'Weight type must be one of: nonweight, weight_demographic, weight_voteshare'
  })
  @Transform(({ value }) => value?.trim())
  weight_type?: string;

  /**
   * Demographic filter query
   */
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  demographic_filter?: string;

  /**
   * Assembly Constituency code for filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;
}


export class BarChartDataDto {
  /**
   * Question ID for chart data (required)
   */
  @IsString()
  @Transform(({ value }) => value?.trim())
  question_id: string;

  /**
   * Chart ID for specific chart type (required)
   */
  @IsString()
  @Transform(({ value }) => value?.trim())
  chart_id: string;
  
  /**
   * Assembly Constituency code for filtering
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;
}
