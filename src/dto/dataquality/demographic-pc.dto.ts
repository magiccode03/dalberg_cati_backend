import { IsOptional } from 'class-validator';

export class DemographicPCDto {
  @IsOptional()
  _?: any; // Placeholder to prevent validation errors - not used
}
