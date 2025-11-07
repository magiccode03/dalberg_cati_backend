import { IsOptional, IsNumber, IsString, IsDateString, Max } from 'class-validator';
import { Transform } from 'class-transformer';

export class QcPendingInterviewsQueryDto {
  @IsOptional()
  @IsNumber({}, { message: 'QC teleform user ID must be a number' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  qc_teleform_user_id?: number;

  @IsOptional()
  @IsNumber({}, { message: 'AC code must be a number' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  ac_code?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Date from must be a valid date (YYYY-MM-DD)' })
  date_from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Date to must be a valid date (YYYY-MM-DD)' })
  date_to?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Page must be a number' })
  @Transform(({ value }) => value ? Number(value) : 1)
  page?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Limit must be a number' })
  @Transform(({ value }) => value ? Number(value) : 20)
  @Max(1000, { message: 'Limit must not be greater than 1000' })
  limit?: number;
}
