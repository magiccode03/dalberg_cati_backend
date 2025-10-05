/**
 * Project Setting DTOs
 * Data Transfer Objects for Project Setting API
 */

import { IsString, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class ProjectSettingUpdateDto {
  @IsNumber()
  form_id!: number;

  @IsString()
  project_name!: string;

  @IsString()
  pm_ids!: string; // Comma-separated IDs like "1390,1392,1393"

  @IsNumber()
  audio_qc_form_id!: number;

  @IsNumber()
  audio_re_qc_form_id!: number;

  @IsNumber()
  voice_broadcast_announcement_id!: number;
}

export class ProjectSettingInstanceUpdateDto {
  @IsString()
  instance_loi!: string;

  @IsString()
  instance_audio1!: string;

  @IsString()
  instance_audio2!: string;

  @IsString()
  instance_audio3!: string;

  @IsString()
  quality_check_type!: string;
}

export class ProjectSettingSampleUpdateDto {
  @IsNumber()
  total_sample!: number;

  @IsNumber()
  ac_sample!: number;

  @IsNumber()
  pollingstation_sample!: number;

  @IsNumber()
  enumerator_sample!: number;

  @IsNumber()
  female_quota!: number;

  @IsNumber()
  ps_cricle_radius!: number;
}
