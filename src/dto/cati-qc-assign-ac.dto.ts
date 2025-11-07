import { IsNumber, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO for CATI QC Assign AC request
 */
export class CatiQcAssignAcDto {
  @IsNotEmpty({ message: 'Teleform user ID is required' })
  @IsNumber({}, { message: 'Teleform user ID must be a number' })
  @Transform(({ value }) => Number(value))
  teleform_user_id: number;

  @IsNotEmpty({ message: 'AC code is required' })
  @IsNumber({}, { message: 'AC code must be a number' })
  @Transform(({ value }) => Number(value))
  ac_code: number;
}

