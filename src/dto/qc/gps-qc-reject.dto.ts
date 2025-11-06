import { IsNumber, IsOptional, IsString, Min, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';

export class GpsQcRejectQueryDto {
  @Transform(({ value }) => parseInt(String(value), 10))
  @IsNumber({}, { message: 'Server ID must be a number' })
  @Min(1, { message: 'Server ID must be at least 1' })
  server_id: number;
}

export class GpsQcRejectAllQueryDto {
  @Transform(({ value }) => parseInt(String(value), 10))
  @IsNumber({}, { message: 'AC code must be a number' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code: number;

  @Transform(({ value }) => parseInt(String(value), 10))
  @IsNumber({}, { message: 'User ID must be a number' })
  @Min(1, { message: 'User ID must be at least 1' })
  user_id: number;

  @IsDateString({}, { message: 'Interview date must be a valid date string (YYYY-MM-DD)' })
  interview_date: string;

  @IsString({ message: 'Device ID must be a string' })
  device_id: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'PS code must be a number' })
  ps_code?: number;
}

export class GpsQcPassToNextStageQueryDto {
  @Transform(({ value }) => parseInt(String(value), 10))
  @IsNumber({}, { message: 'AC code must be a number' })
  @Min(1, { message: 'AC code must be at least 1' })
  ac_code: number;

  @Transform(({ value }) => parseInt(String(value), 10))
  @IsNumber({}, { message: 'User ID must be a number' })
  @Min(1, { message: 'User ID must be at least 1' })
  user_id: number;

  @IsDateString({}, { message: 'Interview date must be a valid date string (YYYY-MM-DD)' })
  interview_date: string;

  @IsString({ message: 'Device ID must be a string' })
  device_id: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'PS code must be a number' })
  ps_code?: number;
}

