import { IsOptional, IsInt, IsIn, IsString, Min, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for CATI QC Unified User Statistics query parameters
 */
export class CatiQcUnifiedUserStatisticsQueryDto {
  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  fill_form?: number;

  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  qc?: number = 1;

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
  @IsIn([0, 1])
  @Type(() => Number)
  status?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsDateString()
  qc_complete_start_date?: string;

  @IsOptional()
  @IsDateString()
  qc_complete_end_date?: string;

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
