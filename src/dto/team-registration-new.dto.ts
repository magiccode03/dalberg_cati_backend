import { IsString, IsNumber, IsEmail, IsOptional, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class TeamRegistrationNewDto {
  // Agency table fields (analytics database)
  @IsString()
  agency_name!: string;

  @IsNumber()
  qc_agency_id!: number;

  @IsNumber()
  show_second_level_column!: number; // 1 = Yes, 2 = No

  @IsNumber()
  status!: number; // 1 = Active, 0 = Inactive

  @IsNumber()
  qa_id!: number;

  // Users table fields (main database)
  @IsString()
  unique_id!: string;

  @IsString()
  first_name!: string;

  @IsString()
  last_name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

export class TeamRegistrationUpdateDto {
  // Agency table fields (analytics database)
  @IsString()
  agency_name!: string;

  @IsNumber()
  qc_agency_id!: number;

  @IsNumber()
  show_second_level_column!: number; // 1 = Yes, 2 = No

  @IsNumber()
  status!: number; // 1 = Active, 0 = Inactive

  @IsNumber()
  qa_id!: number;

  // Users table fields (main database)
  @IsString()
  unique_id!: string;

  @IsString()
  first_name!: string;

  @IsString()
  last_name!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value === '' ? undefined : value)
  password?: string; // Optional for updates
}

export class ReQCToggleDto {
  @IsNumber()
  agency_id!: number;

  @IsNumber()
  data_send_for_reqc!: number; // 1 = Enable, 2 = Disable
}
