import { IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for AC QC Statistics query parameters
 */
export class AcQcStatisticsQueryDto {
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
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page_size?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;
}

