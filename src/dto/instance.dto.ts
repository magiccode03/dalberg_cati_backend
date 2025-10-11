import { IsNumber, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for instance server_id parameter
 */
export class InstanceServerIdDto {
  @Type(() => Number)
  @IsNumber({}, { message: 'Server ID must be a number' })
  @IsPositive({ message: 'Server ID must be a positive number' })
  server_id!: number;
}

