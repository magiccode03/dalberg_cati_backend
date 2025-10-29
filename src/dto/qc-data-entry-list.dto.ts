import { 
  IsOptional, 
  IsInt, 
  IsString, 
  Min, 
  Max,
  Matches
} from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO for QC Data Entry List query parameters
 */
export class QcDataEntryListQueryDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'QC teleform user ID must be an integer' })
  @Min(1, { message: 'QC teleform user ID must be a positive number' })
  qc_teleform_user_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt({ message: 'AC code must be an integer' })
  @Min(1, { message: 'AC code must be a positive number' })
  ac_code?: number;

  @IsOptional()
  @IsString({ message: 'Date from must be a string' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Date from must be in YYYY-MM-DD format' })
  date_from?: string;

  @IsOptional()
  @IsString({ message: 'Date to must be a string' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Date to must be in YYYY-MM-DD format' })
  date_to?: string;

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
