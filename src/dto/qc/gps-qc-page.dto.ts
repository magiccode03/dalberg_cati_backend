import { IsOptional, IsNumber, IsString, IsDateString, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class GpsQcPageQueryDto {
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'AC code must be a number' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'User ID must be a number' })
  @Min(1, { message: 'User ID must be at least 1' })
  user_id?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Interview date must be a valid date string (YYYY-MM-DD)' })
  interview_date?: string;

  @IsOptional()
  @IsString({ message: 'Device ID must be a string' })
  device_id?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'PS code must be a number' })
  ps_code?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'Status must be a number' })
  status?: number;
}

