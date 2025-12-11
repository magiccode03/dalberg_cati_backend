/**
 * CAPI File Download DTOs
 * Data Transfer Objects for CAPI interview file downloads
 */

import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class DownloadFileDto{
    @IsString()
    @IsNotEmpty()
    filename!: string;
}
