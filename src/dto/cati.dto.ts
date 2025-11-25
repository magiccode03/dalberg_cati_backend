import { IsString, IsNumber, IsOptional, IsEnum, Min, Max, IsDateString } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for CATI AC Detail response
 */
export class CatiAcDetailDto {
  @IsOptional()
  @IsNumber()
  zone_code_custom!: number | null;

  @IsOptional()
  @IsString()
  zone_name_custom!: string | null;

  @IsOptional()
  @IsNumber()
  zone_code!: number | null;

  @IsOptional()
  @IsString()
  zone_name!: string | null;

  @IsOptional()
  @IsNumber()
  district_code!: number | null;

  @IsOptional()
  @IsString()
  district_name!: string | null;

  @IsOptional()
  @IsNumber()
  pc_code!: number | null;

  @IsOptional()
  @IsString()
  pc_name!: string | null;

  @IsNumber()
  ac_code!: number;

  @IsOptional()
  @IsString()
  ac_name!: string | null;

  @IsOptional()
  @IsString()
  mla_name!: string | null;

  @IsOptional()
  @IsNumber()
  electorate!: number | null;

  @IsOptional()
  @IsString()
  winner_2014!: string | null;

  @IsOptional()
  @IsNumber()
  tdp_2014!: number | null;

  @IsOptional()
  @IsNumber()
  bjp_2014!: number | null;

  @IsOptional()
  @IsNumber()
  ysrcp_2014!: number | null;

  @IsOptional()
  @IsNumber()
  inc_2014!: number | null;

  @IsOptional()
  @IsNumber()
  jsp_2014!: number | null;

  @IsOptional()
  @IsNumber()
  others_2014!: number | null;

  @IsOptional()
  @IsNumber()
  nota_2014!: number | null;

  @IsOptional()
  @IsNumber()
  total_count!: number | null;

  @IsOptional()
  @IsString()
  winner_2019_ae!: string | null;

  @IsOptional()
  @IsNumber()
  tdp_margin_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  tdp_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  ysrcp_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  inc_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  jsp_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  bjp_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  others_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  nota_2019_ae!: number | null;

  @IsOptional()
  @IsNumber()
  agency_id!: number | null;

  @IsOptional()
  @IsNumber()
  calling_data!: number | null;

  @IsOptional()
  @IsNumber()
  total_data!: number | null;

  @IsOptional()
  @IsNumber()
  assigned_data!: number | null;

  @IsOptional()
  @IsNumber()
  pending_data!: number | null;

  @IsOptional()
  @IsNumber()
  complete_data!: number | null;

  @IsOptional()
  @IsNumber()
  call_status1!: number | null;

  @IsOptional()
  @IsNumber()
  call_status2!: number | null;

  @IsOptional()
  @IsNumber()
  call_status3!: number | null;

  @IsOptional()
  @IsNumber()
  call_status4!: number | null;

  @IsOptional()
  @IsNumber()
  data_maharastra1!: number | null;

  @IsOptional()
  @IsNumber()
  data_maharastra2!: number | null;

  @IsOptional()
  @IsNumber()
  reject_call!: number | null;

  @IsOptional()
  @IsNumber()
  incomplete_call!: number | null;

  @IsOptional()
  @IsNumber()
  success_interview!: number | null;

  @IsOptional()
  @IsNumber()
  success_interview_below_18!: number | null;

  @IsOptional()
  @IsNumber()
  data_in_file!: number | null;

  @IsOptional()
  @IsNumber()
  data_available!: number | null;

  @IsOptional()
  @IsNumber()
  data_entry_total_data!: number | null;

  @IsOptional()
  @IsNumber()
  data_entry_assigned_data!: number | null;

  @IsOptional()
  @IsNumber()
  data_entry_complete_data!: number | null;

  @IsOptional()
  @IsDateString()
  date_of_election!: string | null;

  @IsOptional()
  @IsDateString()
  last_date_of_cati!: string | null;

  @IsOptional()
  @IsNumber()
  tdp_margin_weight!: number | null;

  @IsOptional()
  @IsNumber()
  tdp_margin_nonweight!: number | null;

  @IsOptional()
  @IsNumber()
  tdp_margin_weight_2019!: number | null;

  @IsOptional()
  @IsNumber()
  tdp_margin_nonweight_2019!: number | null;
}

/**
 * DTO for CATI AC Detail query parameters
 */
export class CatiAcDetailQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  zone_code_custom?: number;

  @IsOptional()
  @IsString()
  zone_name_custom?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  zone_code?: number;

  @IsOptional()
  @IsString()
  zone_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  district_code?: number;

  @IsOptional()
  @IsString()
  district_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pc_code?: number;

  @IsOptional()
  @IsString()
  pc_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ac_code?: number;

  @IsOptional()
  @IsString()
  ac_name?: string;

  @IsOptional()
  @IsString()
  mla_name?: string;

  @IsOptional()
  @IsString()
  winner_2014?: string;

  @IsOptional()
  @IsString()
  winner_2019_ae?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  agency_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_electorate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_electorate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_total_data?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_total_data?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_complete_data?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_complete_data?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_success_interview?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_success_interview?: number;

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
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sort_by?: string = 'ac_name';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sort_order?: 'ASC' | 'DESC' = 'ASC';
}

/**
 * DTO for CATI AC Detail by AC Code request
 */
export class CatiAcDetailByCodeDto {
  @IsString()
  ac_code!: string;
}

/**
 * DTO for CATI AC Detail summary response
 */
export class CatiAcDetailSummaryDto {
  @IsNumber()
  total_ac!: number;

  @IsNumber()
  total_voters!: number;

  @IsNumber()
  total_polling_stations!: number;

  ac_by_category!: {
    [key: string]: number;
  };

  ac_by_status!: {
    [key: string]: number;
  };

  top_ac_by_voters!: Array<{
    ac_code: string;
    ac_name: string;
    total_voters: number;
  }>;
}

/**
 * DTO for paginated CATI AC Detail response
 */
export class CatiAcDetailPaginatedResponseDto {
  @IsNumber()
  success!: boolean;

  data!: CatiAcDetailDto[] | null;

  @IsString()
  message!: string;

  @IsOptional()
  @IsNumber()
  total?: number;

  @IsOptional()
  @IsNumber()
  page?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsNumber()
  totalPages?: number;

  @IsString()
  timestamp!: string;
}

/**
 * DTO for single CATI AC Detail response
 */
export class CatiAcDetailResponseDto {
  @IsNumber()
  success!: boolean;

  data!: CatiAcDetailDto | null;

  @IsString()
  message!: string;

  @IsString()
  timestamp!: string;
}

/**
 * DTO for CATI AC Detail summary response
 */
export class CatiAcDetailSummaryResponseDto {
  @IsNumber()
  success!: boolean;

  data!: CatiAcDetailSummaryDto | null;

  @IsString()
  message!: string;

  @IsString()
  timestamp!: string;
}

/**
 * DTO for Telecaller Wise Data Query Parameters
 * CATI Database - Telecaller performance with call reports integration
 */
export class TelecallerWiseDataQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  teleform_user_id?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Date must be in YYYY-MM-DD format' })
  date?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Start date must be in YYYY-MM-DD format' })
  date_from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'End date must be in YYYY-MM-DD format' })
  date_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(1000)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(1000)
  limit?: number = 20;
}

