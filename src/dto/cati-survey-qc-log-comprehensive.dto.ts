import { 
  IsNumber, 
  IsOptional, 
  IsInt,
  IsNotEmpty,
  Min,
  Max,
  IsEnum
} from 'class-validator';
import { Type } from 'class-transformer';
import { QcSaveType } from '@/interfaces/cati-survey-qc-log.interfaces';

/**
 * Comprehensive DTO for QC logging CATI Survey Calling Interview
 * This DTO is used for logging QC form data to cati_survey_qc_log table
 */
export class CatiSurveyQcLogComprehensiveDto {
  @IsNotEmpty({ message: 'qc_teleform_user_id is required' })
  @Type(() => Number)
  @IsInt({ message: 'QC teleform user ID must be an integer' })
  @Min(1, { message: 'QC teleform user ID must be positive' })
  qc_teleform_user_id!: number;

  @IsNotEmpty({ message: 'save_type is required' })
  @Type(() => Number)
  @IsEnum([1, 2], { message: 'save_type must be 1 (onChange/onClick auto-save) or 2 (Submit button click)' })
  save_type!: QcSaveType;

  @IsNotEmpty({ message: 'qc_data is required' })
  qc_data!: any; // JSON data - can be any object structure
}

