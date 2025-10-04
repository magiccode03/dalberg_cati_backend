import { IsString, IsNumber, IsEmail, IsOptional } from 'class-validator';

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
  password!: string;
}
