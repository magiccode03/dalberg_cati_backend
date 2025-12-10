/**
 * CATI File Download DTOs
 * Data Transfer Objects for CATI interview file downloads
 */

import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class DownloadFileDto{
    @IsString()
    @IsNotEmpty()
    filename!: string;
}
