/**
 * Basic Demographics API DTOs
 * Based on basic_demographic.md documentation
 */

import { IsOptional, IsNumber, IsString, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';

export class BasicDemographicsDto {
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @IsIn([1, 2, 3, 4])
  progress_type?: number; // 1=PC, 2=District, 3=Zone, 4=AC (default: 4)

  @IsOptional()
  @IsString()
  progress_sub_type?: string; // For drill-down navigation

  @IsOptional()
  @IsString()
  psu_code?: string; // Search by specific code

  @IsOptional()
  @IsString()
  psu_name?: string; // Search by name

  @IsOptional()
  @IsString()
  progress_sub_type_label?: string; // Auto-generated label

  @IsOptional()
  @IsString()
  progress_page?: string; // Auto-generated page identifier

  // Demographic filter parameters
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @IsIn([1])
  gender_met?: number; // 1=Low Female Coverage

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @IsIn([1])
  locality_met?: number; // 1=Low Urban Coverage

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @IsIn([1])
  religion_met?: number; // 1=Low Muslim Coverage

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @IsIn([1, 2, 3])
  social_category_met?: number; // 1=Low G+O+E, 2=Low SC, 3=Low ST

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @IsIn([1, 2, 3, 4])
  age_met?: number; // 1=Low 18-24, 2=Low 25-34, 3=Low 35-50, 4=Low 50+

  // Caste filter parameters
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @IsIn([1, 2, 3])
  psu_caste_met?: number; // 1=First Caste Not Met, 2=Second Caste Not Met, 3=Third Caste Not Met
}
