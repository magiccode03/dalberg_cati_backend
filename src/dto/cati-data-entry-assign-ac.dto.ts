import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CatiDataEntryAssignAcDto {
  @IsInt()
  @Min(1)
  @Type(() => Number)
  teleform_user_id!: number;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  ac_code!: number;
}

export class CatiDataEntryUnassignAcDto {
  @IsInt()
  @Min(1)
  @Type(() => Number)
  teleform_user_id!: number;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  ac_code!: number;
}
