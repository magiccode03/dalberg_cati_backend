import { IsNumber, IsString, IsOptional, IsIn, MinLength, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class QCUserRegistrationQueryDto {
  @IsOptional()
  @IsNumber({}, { message: 'QC ID must be a number' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  qc_id?: number;

  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  mobile_number?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Status must be a number' })
  @IsIn([1, 2], { message: 'Status must be 1 (Active) or 2 (Inactive)' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  status?: number;

  @IsOptional()
  @IsNumber({}, { message: 'GPS permission must be a number' })
  @IsIn([0, 1], { message: 'GPS permission must be 0 (Disabled) or 1 (Enabled)' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  gps?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Audio permission must be a number' })
  @IsIn([0, 1], { message: 'Audio permission must be 0 (Disabled) or 1 (Enabled)' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  audio?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Client audio check permission must be a number' })
  @IsIn([0, 1], { message: 'Client audio check permission must be 0 (Disabled) or 1 (Enabled)' })
  @Transform(({ value }) => value ? Number(value) : undefined)
  clientaudiocheck?: number;
}

export class QCUserUpdateDto {
  @IsNumber({}, { message: 'QC ID must be a number' })
  qc_id: number;

  @IsString({ message: 'Name must be a string' })
  @MinLength(1, { message: 'Name cannot be empty' })
  @MaxLength(60, { message: 'Name cannot exceed 60 characters' })
  name: string;

  @IsString({ message: 'Mobile number must be a string' })
  @MinLength(10, { message: 'Mobile number must be at least 10 digits' })
  @MaxLength(10, { message: 'Mobile number must be exactly 10 digits' })
  mobile_number: string;

  @IsNumber({}, { message: 'Status must be a number' })
  @IsIn([1, 2], { message: 'Status must be 1 (Active) or 2 (Inactive)' })
  status: number;

  @IsOptional()
  @IsNumber({}, { message: 'Audio permission must be a number' })
  @IsIn([0, 1], { message: 'Audio permission must be 0 (Disabled) or 1 (Enabled)' })
  @Transform(({ value }) => value === undefined ? 0 : Number(value))
  audio?: number;

  @IsOptional()
  @IsNumber({}, { message: 'GPS permission must be a number' })
  @IsIn([0, 1], { message: 'GPS permission must be 0 (Disabled) or 1 (Enabled)' })
  @Transform(({ value }) => value === undefined ? 0 : Number(value))
  gps?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Client audio check permission must be a number' })
  @IsIn([0, 1], { message: 'Client audio check permission must be 0 (Disabled) or 1 (Enabled)' })
  @Transform(({ value }) => value === undefined ? 0 : Number(value))
  clientaudiocheck?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Tele permission must be a number' })
  @IsIn([0, 1], { message: 'Tele permission must be 0 (Disabled) or 1 (Enabled)' })
  @Transform(({ value }) => value === undefined ? 0 : Number(value))
  tele?: number;
}