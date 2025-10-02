import { IsOptional } from 'class-validator';

export class AcWiseReportDto {
  @IsOptional()
  _?: any; // Placeholder property to prevent validation errors
}
