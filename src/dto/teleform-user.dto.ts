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
 * DTO for creating a teleform user
 */
export class CreateTeleformUserDto {
  @IsInt({ message: 'Teleform user ID must be an integer' })
  @IsNotEmpty({ message: 'Teleform user ID is required' })
  @Min(1, { message: 'Teleform user ID must be a positive number' })
  teleform_user_id!: number;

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
  qc?: number = 0;

  
  @IsOptional()
  @IsInt({ message: 'QC recheck must be an integer' })
  @Min(0, { message: 'QC recheck must be non-negative' })
  qc_recheck?: number = 0;


  @IsOptional()
  @IsInt({ message: 'QC must be an integer' })
  @Min(0, { message: 'QC must be non-negative' })
  data_entry?: number = 0;

  @IsOptional()
  @IsInt({ message: 'State ID must be an integer' })
  @Min(1, { message: 'State ID must be a positive number' })
  state_id?: number;

  @IsOptional()
  @IsInt({ message: 'Supervisor ID must be an integer' })
  @Min(1, { message: 'Supervisor ID must be a positive number' })
  supervisor_id?: number = 1;

  @IsOptional()
  @IsInt({ message: 'Agency ID must be an integer' })
  @Min(1, { message: 'Agency ID must be a positive number' })
  agency_id?: number = 1;

  @IsOptional()
  @IsInt({ message: 'Telecalling group ID must be an integer' })
  @Min(1, { message: 'Telecalling group ID must be a positive number' })
  telecalling_group_id?: number = 1;

  @IsOptional()
  @IsInt({ message: 'Under training must be an integer' })
  @Min(0, { message: 'Under training must be 0 or 1' })
  @Max(1, { message: 'Under training must be 0 or 1' })
  under_training?: number = 0;

  @IsOptional()
  @IsInt({ message: 'Status must be an integer' })
  @Min(0, { message: 'Status must be non-negative' })
  @Max(1, { message: 'Status must be 0 or 1' })
  status?: number = 1;
}

/**
 * DTO for updating a teleform user
 */
export class UpdateTeleformUserDto {
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(1, { message: 'Name must not be empty' })
  @MaxLength(60, { message: 'Name must not exceed 60 characters' })
  name!: string;

  @IsString({ message: 'Mobile number must be a string' })
  @IsNotEmpty({ message: 'Mobile number is required' })
  @Matches(/^[0-9]{10}$/, { message: 'Mobile number must be exactly 10 digits' })
  mobile_number!: string;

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
  qc?: number;

  @IsOptional()
  @IsInt({ message: 'QC recheck must be an integer' })
  @Min(0, { message: 'QC recheck must be non-negative' })
  qc_recheck?: number;

  @IsOptional()
  @IsInt({ message: 'QC must be an integer' })
  @Min(0, { message: 'QC must be non-negative' })
  data_entry?: number;

  @IsOptional()
  @IsInt({ message: 'State ID must be an integer' })
  @Min(1, { message: 'State ID must be a positive number' })
  state_id?: number;

  @IsOptional()
  @IsInt({ message: 'Supervisor ID must be an integer' })
  @Min(1, { message: 'Supervisor ID must be a positive number' })
  supervisor_id?: number;

  @IsOptional()
  @IsInt({ message: 'Agency ID must be an integer' })
  @Min(1, { message: 'Agency ID must be a positive number' })
  agency_id?: number;

  @IsOptional()
  @IsInt({ message: 'Telecalling group ID must be an integer' })
  @Min(1, { message: 'Telecalling group ID must be a positive number' })
  telecalling_group_id?: number;

  @IsOptional()
  @IsInt({ message: 'Under training must be an integer' })
  @Min(0, { message: 'Under training must be 0 or 1' })
  @Max(1, { message: 'Under training must be 0 or 1' })
  under_training?: number;

  @IsOptional()
  @IsInt({ message: 'Status must be an integer' })
  @Min(0, { message: 'Status must be non-negative' })
  @Max(1, { message: 'Status must be 0 or 1' })
  status?: number;
}

/**
 * DTO for teleform user query filters
 */
export class TeleformUserQueryDto {
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Teleform user ID must be an integer' })
  teleform_user_id?: number;

  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  mobile_number?: string;

  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  name?: string;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Form ID must be an integer' })
  form_id?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Fill form must be an integer' })
  fill_form?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Data entry must be an integer' })
  data_entry?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'State ID must be an integer' })
  state_id?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'QC must be an integer' })
  qc?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Supervisor ID must be an integer' })
  supervisor_id?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Agency ID must be an integer' })
  agency_id?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Telecalling group ID must be an integer' })
  telecalling_group_id?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Under training must be an integer' })
  under_training?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsInt({ message: 'Status must be an integer' })
  status?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : 1)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : 10)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(10000, { message: 'Limit must not exceed 10000' })
  limit?: number = 10;

  @IsOptional()
  @IsString({ message: 'Search must be a string' })
  search?: string;
}

/**
 * DTO for teleform user verification
 */
export class TeleformUserVerificationDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'Teleform user ID must be an integer' })
  teleform_user_id?: number;

  @IsOptional()
  @IsString({ message: 'Mobile number must be a string' })
  @Matches(/^[0-9]{10}$/, { message: 'Mobile number must be exactly 10 digits' })
  mobile_number?: string;
}
