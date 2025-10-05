/**
 * QC Team Registration DTOs
 * PRIMARY USED IN PMT DASHBOARD - Data transfer objects for QC team registration functionality
 */

import { IsString, IsNumber, IsOptional, MinLength, MaxLength, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';

export class QCTeamRegistrationCreateDto {
  @IsString({ message: 'Agency name must be a string' })
  @MinLength(1, { message: 'Agency name cannot be empty' })
  @MaxLength(100, { message: 'Agency name cannot exceed 100 characters' })
  agency_name: string;

  @IsNumber({}, { message: 'Status must be a number' })
  @IsIn([0, 1], { message: 'Status must be 0 (Inactive) or 1 (Active)' })
  @Transform(({ value }) => Number(value))
  status: number;

  @IsString({ message: 'Unique ID must be a string' })
  @MinLength(1, { message: 'Unique ID cannot be empty' })
  @MaxLength(50, { message: 'Unique ID cannot exceed 50 characters' })
  unique_id: string;

  @IsString({ message: 'Password must be a string' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(100, { message: 'Password cannot exceed 100 characters' })
  password: string;
}

export class QCTeamRegistrationUpdateDto {
  @IsString({ message: 'Agency name must be a string' })
  @MinLength(1, { message: 'Agency name cannot be empty' })
  @MaxLength(100, { message: 'Agency name cannot exceed 100 characters' })
  agency_name: string;

  @IsNumber({}, { message: 'Status must be a number' })
  @IsIn([0, 1], { message: 'Status must be 0 (Inactive) or 1 (Active)' })
  @Transform(({ value }) => Number(value))
  status: number;

  @IsString({ message: 'Unique ID must be a string' })
  @MinLength(1, { message: 'Unique ID cannot be empty' })
  @MaxLength(50, { message: 'Unique ID cannot exceed 50 characters' })
  unique_id: string;

  @IsOptional()
  @IsString({ message: 'Password must be a string' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(100, { message: 'Password cannot exceed 100 characters' })
  password?: string;
}