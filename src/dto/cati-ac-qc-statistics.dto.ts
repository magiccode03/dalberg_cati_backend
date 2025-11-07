import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for CATI AC QC Statistics query parameters
 */
export class CatiAcQcStatisticsQueryDto {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  ac_code?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  agency_id?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  qc_id?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(300)
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(300)
  @Type(() => Number)
  page_size?: number = 20;
}
