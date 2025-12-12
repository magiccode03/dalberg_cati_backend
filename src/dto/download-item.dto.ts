/**
 * Download Item DTOs
 * Data Transfer Objects for download items management
 */

import { IsString, IsNotEmpty, IsOptional, IsEnum, IsInt, Min, Max, IsObject, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class DownloadItemApiDto {
  @IsString()
  @IsNotEmpty()
  url!: string;

  @IsEnum(['GET', 'POST', 'PUT', 'DELETE'])
  method!: 'GET' | 'POST' | 'PUT' | 'DELETE';

  @IsOptional()
  @IsObject()
  params?: Record<string, any> | string | null;
}

export class CreateDownloadItemDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @ValidateNested()
  @Type(() => DownloadItemApiDto)
  api!: DownloadItemApiDto;

  @IsEnum(['CSV', 'EXCEL', 'ZIP', 'JSON', 'PDF', 'OTHER'])
  type!: 'CSV' | 'EXCEL' | 'ZIP' | 'JSON' | 'PDF' | 'OTHER';

  @IsEnum(['CAPI', 'CATI', 'CAVI', 'CAPI_QC', 'OTHER'])
  survey_type!: 'CAPI' | 'CATI' | 'CAVI' | 'CAPI_QC' | 'OTHER';

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  status?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

}

export class UpdateDownloadItemDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => DownloadItemApiDto)
  api?: DownloadItemApiDto;

  @IsOptional()
  @IsEnum(['CSV', 'EXCEL', 'ZIP', 'JSON', 'PDF', 'OTHER'])
  type?: 'CSV' | 'EXCEL' | 'ZIP' | 'JSON' | 'PDF' | 'OTHER';

  @IsOptional()
  @IsEnum(['CAPI', 'CATI', 'CAVI', 'CAPI_QC', 'OTHER'])
  survey_type?: 'CAPI' | 'CATI' | 'CAVI' | 'CAPI_QC' | 'OTHER';

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  status?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class ListDownloadItemsQueryDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['CSV', 'EXCEL', 'ZIP', 'JSON', 'PDF', 'OTHER'])
  type?: 'CSV' | 'EXCEL' | 'ZIP' | 'JSON' | 'PDF' | 'OTHER';

  @IsOptional()
  @IsEnum(['CAPI', 'CATI', 'CAVI', 'CAPI_QC', 'OTHER'])
  survey_type?: 'CAPI' | 'CATI' | 'CAVI' | 'CAPI_QC' |'OTHER';

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  status?: number;
}

export class TrackDownloadDto {
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @IsOptional()
  @IsString()
  userAgent?: string;
}

export interface DownloadItemResponseDto {
  id: number;
  title: string;
  description: string | null;
  api: {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    params?: Record<string, any> | string | null;
  };
  type: 'CSV' | 'EXCEL' | 'ZIP' | 'JSON' | 'PDF' | 'OTHER';
  survey_type: 'CAPI' | 'CATI' | 'CAVI' | 'CAPI_QC' | 'OTHER';
  status: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListDownloadItemsResponseDto {
  data: DownloadItemResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

