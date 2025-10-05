/**
 * Master AC DTOs
 * Data Transfer Objects for Master AC system validation
 */

import { IsOptional, IsNumber, IsString, IsArray, Min, Max, Length } from 'class-validator';
import { Type } from 'class-transformer';

export class MasterACSearchDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  ac_code?: number;

  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  district_code?: number;

  @IsOptional()
  @IsString()
  district_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  pc_code?: number;

  @IsOptional()
  @IsString()
  pc_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  agency_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  zone_code?: number;

  @IsOptional()
  @IsString()
  zone_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  total_electorate?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  male?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  female?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  rural?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  urban?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sc?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  st?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  general_obc?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  hindu?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  muslim?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  christian?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sikh?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  buddhist?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  jain?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  religion_others?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  religion_not_stated?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_18_24?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_25_34?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_35_50?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_50_above?: number;

  @IsOptional()
  @IsString()
  current_mla?: string;

  @IsOptional()
  @IsString()
  current_mp?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  ac_target?: number;
}


export class MasterACListQueryDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 20;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  ac_code?: number;

  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  district_code?: number;

  @IsOptional()
  @IsString()
  district_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  pc_code?: number;

  @IsOptional()
  @IsString()
  pc_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  agency_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  zone_code?: number;

  @IsOptional()
  @IsString()
  zone_name?: string;
}

export class MasterACStatsQueryDto {
  @IsNumber()
  ac_code: number;
}

export class MasterACDemographicsQueryDto {
  @IsNumber()
  ac_code: number;
}

export class MasterACByAgencyQueryDto {
  @IsNumber()
  agency_id: number;
}

export class MasterACUpdateDto {
  @IsOptional()
  @IsString()
  @Length(1, 30)
  ac_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  total_electorate?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  male?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  female?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  rural?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  urban?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sc?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  st?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  general_obc?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  hindu?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  muslim?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  christian?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sikh?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  buddhist?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  jain?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  religion_others?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  religion_not_stated?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_18_24?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_25_34?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_35_50?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  age_50_above?: number;
}
