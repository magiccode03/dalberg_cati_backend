import { IsOptional, IsNumber, IsString, IsDateString, Max } from 'class-validator';
import { Transform } from 'class-transformer';

export class CatiQcTeleformUserReportQueryDto {
  @IsOptional()
  @IsNumber({}, { message: 'AC code must be a number' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  ac_code?: number;

  @IsOptional()
  @IsNumber({}, { message: 'QC status must be a number' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  qc_status?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Date from must be a valid date string (YYYY-MM-DD)' })
  date_from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Date to must be a valid date string (YYYY-MM-DD)' })
  date_to?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Page must be a number' })
  @Transform(({ value }) => value ? Number(value) : 1)
  page?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Limit must be a number' })
  @Max(1000, { message: 'Limit must not be greater than 1000' })
  @Transform(({ value }) => value ? Number(value) : 20)
  limit?: number;
}
