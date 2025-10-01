/**
 * Master AC Caste DTOs
 * Data Transfer Objects for Master AC Caste operations
 */

import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class MasterACCasteListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  caste_name?: string;

  @IsOptional()
  @IsString()
  absoulte_caste?: string;

  @IsOptional()
  @IsString()
  caste?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  rank?: number;

  @IsOptional()
  @IsString()
  caste_code?: string;

  @IsOptional()
  @IsString()
  castecode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minsample?: number;
}

export class MasterACCasteSearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  caste_name?: string;

  @IsOptional()
  @IsString()
  absoulte_caste?: string;

  @IsOptional()
  @IsString()
  caste?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  rank?: number;

  @IsOptional()
  @IsString()
  caste_code?: string;

  @IsOptional()
  @IsString()
  castecode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minsample?: number;
}
