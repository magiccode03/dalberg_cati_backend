import { IsOptional, IsNumber, IsString, IsArray, IsIn, Min, Max, IsDateString } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class GpsQcQueryDto {
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map((v: string) => Number(v));
    }
    return value ? Number(value) : undefined;
  })
  @IsNumber({}, { each: true, message: 'User ID must be a number or array of numbers' })
  user_id?: number | number[];

  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (Array.isArray(value)) {
      return value.map((v: any) => String(v));
    }
    return String(value);
  })
  @IsDateString({}, { each: true, message: 'Interview date must be a valid date string (YYYY-MM-DD)' })
  interview_date?: string | string[];

  @IsOptional()
  @IsString({ message: 'Device ID must be a string' })
  device_id?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'Page must be a number' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = parseInt(String(value), 10);
    return isNaN(num) ? undefined : num;
  })
  @IsNumber({}, { message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(1000, { message: 'Limit cannot exceed 1000' })
  limit?: number;
}

