/**
 * CATI File Download DTOs
 * Data Transfer Objects for CATI interview file downloads
 */

import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CatiFileDownloadRequestDto {
  @IsString()
  @IsNotEmpty()
  filename!: string;
}

export class CatiFileListRequestDto {
  @IsOptional()
  @IsString()
  sortBy?: 'name' | 'size' | 'date';

  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  filter?: string; // Filter by filename pattern
}

export class CatiFileDownloadResponseDto {
  filename!: string;
  filepath!: string;
  size!: number;
  sizeInMB!: string;
  createdAt!: Date;
  modifiedAt!: Date;
}

export class CatiFileListResponseDto {
  files!: CatiFileDownloadResponseDto[];
  totalFiles!: number;
  totalSize!: number;
  totalSizeInMB!: string;
  directory!: string;
}
