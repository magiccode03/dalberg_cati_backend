import { 
  IsString, 
  IsNumber, 
  IsOptional, 
  IsNotEmpty, 
  MinLength, 
  MaxLength, 
  Min, 
  Max,
  Matches,
  IsInt,
  IsBoolean
} from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO for creating a data entry user
 */
export class CreateDataEntryUserDto {
  @IsInt({ message: 'Data entry user ID must be an integer' })
  @IsNotEmpty({ message: 'Data entry user ID is required' })
  @Min(1, { message: 'Data entry user ID must be a positive number' })
  data_entry_user_id!: number;

  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(1, { message: 'Name must not be empty' })
  @MaxLength(60, { message: 'Name must not exceed 60 characters' })
  name!: string;

  @IsString({ message: 'Mobile number must be a string' })
  @IsNotEmpty({ message: 'Mobile number is required' })
  @Matches(/^[0-9]{10}$/, { message: 'Mobile number must be exactly 10 digits' })
  mobile_number!: string;

  @IsInt({ message: 'Form ID must be an integer' })
  @IsNotEmpty({ message: 'Form ID is required' })
  @Min(1, { message: 'Form ID must be a positive number' })
  form_id!: number;

  @IsOptional()
  @IsInt({ message: 'Fill form must be an integer' })
  @Min(0, { message: 'Fill form must be non-negative' })
  fill_form?: number = 0;

  @IsOptional()
  @IsInt({ message: 'Form data must be an integer' })
  @Min(0, { message: 'Form data must be non-negative' })
  form_data?: number = 0;

  @IsOptional()
  @IsInt({ message: 'QC must be an integer' })
  @Min(0, { message: 'QC must be non-negative' })
  @Max(1, { message: 'QC must be 0 or 1' })
  qc?: number = 0;

  @IsOptional()
  @IsInt({ message: 'QC recheck must be an integer' })
  @Min(0, { message: 'QC recheck must be non-negative' })
  @Max(1, { message: 'QC recheck must be 0 or 1' })
  qc_recheck?: number = 0;

  @IsOptional()
  @IsInt({ message: 'Supervisor ID must be an integer' })
  @Min(1, { message: 'Supervisor ID must be a positive number' })
  supervisor_id?: number = 1;

  @IsOptional()
  @IsInt({ message: 'Agency ID must be an integer' })
  @Min(1, { message: 'Agency ID must be a positive number' })
  agency_id?: number = 1;

  @IsOptional()
  @IsInt({ message: 'Data entry group ID must be an integer' })
  @Min(1, { message: 'Data entry group ID must be a positive number' })
  data_entry_group_id?: number = 1;

  @IsOptional()
  @IsInt({ message: 'Under training must be an integer' })
  @Min(0, { message: 'Under training must be non-negative' })
  @Max(1, { message: 'Under training must be 0 or 1' })
  under_training?: number = 0;

  @IsOptional()
  @IsInt({ message: 'Status must be an integer' })
  @Min(0, { message: 'Status must be non-negative' })
  @Max(1, { message: 'Status must be 0 or 1' })
  status?: number = 1;
}

/**
 * DTO for updating a data entry user
 */
export class UpdateDataEntryUserDto {
  @IsOptional()
  @IsInt({ message: 'Data entry user ID must be an integer' })
  @Min(1, { message: 'Data entry user ID must be a positive number' })
  data_entry_user_id?: number;

  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @MinLength(1, { message: 'Name must not be empty' })
  @MaxLength(60, { message: 'Name must not exceed 60 characters' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  @Matches(/^[0-9]{10}$/, { message: 'Mobile number must be exactly 10 digits' })
  mobile_number?: string;

  @IsOptional()
  @IsInt({ message: 'Form ID must be an integer' })
  @Min(1, { message: 'Form ID must be a positive number' })
  form_id?: number;

  @IsOptional()
  @IsInt({ message: 'Fill form must be an integer' })
  @Min(0, { message: 'Fill form must be non-negative' })
  fill_form?: number;

  @IsOptional()
  @IsInt({ message: 'Form data must be an integer' })
  @Min(0, { message: 'Form data must be non-negative' })
  form_data?: number;

  @IsOptional()
  @IsInt({ message: 'QC must be an integer' })
  @Min(0, { message: 'QC must be non-negative' })
  @Max(1, { message: 'QC must be 0 or 1' })
  qc?: number;

  @IsOptional()
  @IsInt({ message: 'QC recheck must be an integer' })
  @Min(0, { message: 'QC recheck must be non-negative' })
  @Max(1, { message: 'QC recheck must be 0 or 1' })
  qc_recheck?: number;

  @IsOptional()
  @IsInt({ message: 'Supervisor ID must be an integer' })
  @Min(1, { message: 'Supervisor ID must be a positive number' })
  supervisor_id?: number;

  @IsOptional()
  @IsInt({ message: 'Agency ID must be an integer' })
  @Min(1, { message: 'Agency ID must be a positive number' })
  agency_id?: number;

  @IsOptional()
  @IsInt({ message: 'Data entry group ID must be an integer' })
  @Min(1, { message: 'Data entry group ID must be a positive number' })
  data_entry_group_id?: number;

  @IsOptional()
  @IsInt({ message: 'Under training must be an integer' })
  @Min(0, { message: 'Under training must be non-negative' })
  @Max(1, { message: 'Under training must be 0 or 1' })
  under_training?: number;

  @IsOptional()
  @IsInt({ message: 'Status must be an integer' })
  @Min(0, { message: 'Status must be non-negative' })
  @Max(1, { message: 'Status must be 0 or 1' })
  status?: number;
}

/**
 * DTO for data entry user query parameters
 */
export class DataEntryUserQueryDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Data entry user ID must be an integer' })
  data_entry_user_id?: number;

  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  @Matches(/^[0-9]{10}$/, { message: 'Mobile number must be exactly 10 digits' })
  mobile_number?: string;

  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  name?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Form ID must be an integer' })
  form_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Fill form must be an integer' })
  fill_form?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'QC must be an integer' })
  qc?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Supervisor ID must be an integer' })
  supervisor_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Agency ID must be an integer' })
  agency_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Data entry group ID must be an integer' })
  data_entry_group_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Under training must be an integer' })
  under_training?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Status must be an integer' })
  status?: number;

  @IsOptional()
  @IsString({ message: 'Search must be a string' })
  search?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(1000, { message: 'Limit must not exceed 1000' })
  limit?: number = 20;
}

/**
 * DTO for data entry user verification
 */
export class DataEntryUserVerificationDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Data entry user ID must be an integer' })
  data_entry_user_id?: number;

  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  @Matches(/^[0-9]{10}$/, { message: 'Mobile number must be exactly 10 digits' })
  mobile_number?: string;
}
