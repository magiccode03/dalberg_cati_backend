/**
 * Fieldwork Progress API DTO
 * Based on fieldwork_progress.md documentation
 */

import { IsOptional, IsNumber, IsString, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

export class FieldworkProgressDto {
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @Min(1)
  @Max(4)
  progress_type?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  @IsNumber()
  @Min(1)
  @Max(4)
  progress_sub_type?: number;

  @IsOptional()
  @IsString()
  progress_sub_type_code?: string;

  @IsOptional()
  @IsString()
  progress_page?: string;

  @IsOptional()
  @IsString()
  progress_label?: string;

  @IsOptional()
  @IsString()
  progress_sub_type_label?: string;

  @IsOptional()
  @IsString()
  progress_bg_color_label?: string;
}
