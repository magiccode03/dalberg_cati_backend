/**
 * Team Registration DTOs
 * 
 * Data Transfer Objects for Team Registration API request/response validation
 */

import { IsOptional, IsNumber, IsString, Min, Max, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class TeamRegistrationListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @IsString()
  agency_name?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsIn([0, 1])
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class TeamRegistrationResponseDto {
  agency_id!: number;
  agency_name!: string;
  username!: string;
  qc_agency!: string;
  total_ac!: number;
  total_interviews_conducted!: number;
  valid!: number;
  rejected!: number;
  under_qc!: number;
  show_second_level_column!: boolean;
  status!: string;
}

export class TeamRegistrationListResponseDto {
  team_registrations!: TeamRegistrationResponseDto[];
  total_count!: number;
  current_page!: number;
  total_pages!: number;
  has_next!: boolean;
  has_previous!: boolean;
}

export class TeamRegistrationFiltersResponseDto {
  agencies!: Array<{id: number, agency_name: string}>;
  qc_agencies!: Array<{id: number, agency_name: string, username: string}>;
  statuses!: Array<{value: number, label: string}>;
}
