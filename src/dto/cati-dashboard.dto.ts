import { IsOptional, IsEnum } from 'class-validator';

/**
 * DTO for CATI Dashboard query parameters
 */
export class CatiDashboardQueryDto {
  @IsOptional()
  @IsEnum(['today'], { message: 'Filter must be today' })
  filter?: 'today';
}

