import { IsIn } from 'class-validator';

/**
 * DTO for AC Details request
 */
export class AcDetailsDto {
  @IsIn(['audio', 'gps'], { message: 'QC type must be either "audio" or "gps"' })
  qc_type: 'audio' | 'gps';
}

