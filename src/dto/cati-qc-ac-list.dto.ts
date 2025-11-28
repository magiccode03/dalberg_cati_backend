import { IsOptional, IsNumber } from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO for CATI QC AC List filters
 */
export class CatiQcAcListQueryDto {
  @IsOptional()
  @IsNumber({}, { message: 'AC code must be a number' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  ac_code?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Teleform user ID must be a number' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  teleform_user_id?: number;
}

