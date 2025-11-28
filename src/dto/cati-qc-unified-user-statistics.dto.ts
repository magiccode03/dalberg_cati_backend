import { IsOptional, IsInt, IsIn, IsString, Min, IsDateString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for CATI QC Unified User Statistics query parameters
 */
export class CatiQcUnifiedUserStatisticsQueryDto {
  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  fill_form?: number;

  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  qc?: number = 1;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  agency_id?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  ac_code?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  teleform_user_id?: number;

  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  @Type(() => Number)
  status?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsDateString()
  qc_complete_start_date?: string;

  @IsOptional()
  @IsDateString()
  qc_complete_end_date?: string;

  @IsOptional()
  @IsDateString()
  data_entry_start_date?: string;

  @IsOptional()
  @IsDateString()
  data_entry_end_date?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page_size?: number;
}



/**
 * DTO for CATI QC Unified User Statistics Details query parameters
 */
export class CatiQcUnifiedUserStatisticsDetailsQueryDto {
  @IsNotEmpty({ message: 'user_id is required' })
  @IsInt()
  @Type(() => Number)
  user_id: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;
}
export class CatiQcUnifiedUserDetailsQueryDto{

  @IsInt()
  @Type(() => Number)
  teleform_user_id?: number;

  @IsInt()
  @Type(() => Number)
  id?: number;
}

export class CatiQcUserDetailsResponseQueryDto{

  @IsInt()
  @Type(() => Number)
  teleform_user_id?: number;

  @IsInt()
  @Type(() => Number)
  mobile_number?: number;

  @IsString()
  @Type(() => String)
  name?: string;

  @IsInt()
  @Type(() => Number)
  agency_id?: number;

  @IsInt()
  @Type(() => Number)
  status?: number;

  @IsInt()
  @Type(() => Number)
  ac_code?: number;

  @IsString()
  @Type(() => String)
  ac_name?: string;
  
  @IsString()
  @Type(() => String)
  created_at?: string;

  @IsInt()
  @Type(() => Number)
  id?: number;
  
}