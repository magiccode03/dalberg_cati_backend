import { IsOptional, IsString, IsNumber, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';

export class EnumeratorWiseDto {
  @IsOptional()
  @IsString()
  user_id?: string;

  @IsOptional()
  @IsDateString()
  interview_date?: string;

  @IsOptional()
  @IsString()
  device_id?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  progress_phase?: number;

  @IsOptional()
  @IsString()
  tele_qc_id?: string;
}
