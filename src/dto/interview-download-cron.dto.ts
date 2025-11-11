import { 
  IsEnum, 
  IsOptional, 
  IsInt, 
  Min, 
  Max,
  IsString,
  Matches,
  ValidateIf
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export enum CronType {
  INTERVAL = 'interval',  // Every X minutes
  DAILY = 'daily',        // Daily at specific time
  ONCE = 'once'           // Run once at specific time
}

/**
 * DTO for setting cron job schedule
 */
export class SetCronScheduleDto {
  @IsEnum(CronType, { message: 'Cron type must be one of: interval, daily, once' })
  cronType!: CronType;

  // For INTERVAL: minutes between executions (e.g., 5, 10, 30)
  @ValidateIf(o => o.cronType === CronType.INTERVAL)
  @IsInt({ message: 'Interval minutes must be an integer' })
  @Min(1, { message: 'Interval minutes must be at least 1' })
  @Max(1440, { message: 'Interval minutes cannot exceed 1440 (24 hours)' })
  @Type(() => Number)
  intervalMinutes?: number;

  // For DAILY and ONCE: time in HH:mm format (24-hour format)
  @ValidateIf(o => o.cronType === CronType.DAILY || o.cronType === CronType.ONCE)
  @IsString({ message: 'Time must be a string' })
  @Matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, { 
    message: 'Time must be in HH:mm format (24-hour format, e.g., 14:30)' 
  })
  time?: string; // Format: HH:mm (e.g., "14:30" for 2:30 PM)

  // For ONCE: date in YYYY-MM-DD format (optional, defaults to today if not provided)
  @ValidateIf(o => o.cronType === CronType.ONCE)
  @IsOptional()
  @IsString({ message: 'Date must be a string' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { 
    message: 'Date must be in YYYY-MM-DD format (e.g., 2025-11-10)' 
  })
  date?: string; // Format: YYYY-MM-DD (e.g., "2025-11-10")
}

