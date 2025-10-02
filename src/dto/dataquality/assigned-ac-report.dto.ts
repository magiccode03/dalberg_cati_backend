import { IsOptional } from 'class-validator';

export class AssignedAcReportDto {
  @IsOptional()
  _?: any; // Placeholder to prevent validation errors - not used
}
