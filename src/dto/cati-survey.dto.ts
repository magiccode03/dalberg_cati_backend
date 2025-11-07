import { IsNumber, IsInt, IsPositive, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for CATI Survey Assignment Request
 */
export class CatiSurveyAssignmentDto {
  @IsNumber()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  teleform_user_id!: number;

  @IsNumber()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  ac_code!: number;
}

/**
 * DTO for CATI Survey Assignment Response
 */
export class CatiSurveyAssignmentResponseDto {
  @IsNumber()
  @IsInt()
  @Min(0)
  assigned_count!: number;

  @IsNumber()
  @IsInt()
  @IsPositive()
  teleform_user_id!: number;

  @IsNumber()
  @IsInt()
  @IsPositive()
  ac_code!: number;

  assignment_date!: Date;
  
  assigned_phones!: string[];
  
  message!: string;
}

/**
 * DTO for Assignment Statistics
 */
export class CatiAssignmentStatsDto {
  @IsNumber()
  @IsInt()
  @Min(0)
  total_available!: number;

  @IsNumber()
  @IsInt()
  @Min(0)
  assigned_in_batch!: number;

  @IsNumber()
  @IsInt()
  @Min(0)
  remaining_available!: number;

  @IsNumber()
  @IsInt()
  @IsPositive()
  ac_code!: number;

  @IsNumber()
  @IsInt()
  @IsPositive()
  teleform_user_id!: number;
}

/**
 * DTO for Assignment Validation
 */
export class CatiAssignmentValidationDto {
  isValid!: boolean;
  errors!: string[];
  acCodeExists!: boolean;
  telecallerExists!: boolean;
  availableDataCount!: number;
}

/**
 * DTO for CATI Survey Unassignment Request
 */
export class CatiSurveyUnassignmentDto {
  @IsNumber()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  teleform_user_id!: number;

  @IsNumber()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  ac_code!: number;
}

/**
 * DTO for CATI QC User Unassignment Request
 */
export class CatiQcUserUnassignmentDto {
  @IsNumber()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  qc_teleform_user_id!: number;

  @IsNumber()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  ac_code!: number;
}
