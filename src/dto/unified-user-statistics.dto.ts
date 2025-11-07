import { IsOptional, IsInt, IsIn, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for Unified User Statistics query parameters
 */
export class UnifiedUserStatisticsQueryDto {
  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  fill_form?: number;

  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  qc?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  agency_id?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  ac_code?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  teleform_user_id?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  telecalling_group_id?: number;

  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  status?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page_size?: number;
}

