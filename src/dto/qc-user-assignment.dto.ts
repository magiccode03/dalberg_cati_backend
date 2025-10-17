import { IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for QC User Assignment query parameters
 */
export class QcUserAssignmentQueryDto {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  qc_id?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  ac_code?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  interviewer_id?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  pageSize?: number;
}

