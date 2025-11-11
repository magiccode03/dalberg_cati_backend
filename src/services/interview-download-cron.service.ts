/**
 * Interview Download Cron Service
 * Handles scheduled downloads of interview table data
 */

import * as cron from 'node-cron';
import { InterviewDownloadService } from '@/services/interview-download.service';
import { logger } from '@/utils/logger';

export interface CronJobLog {
  timestamp: string;
  type: 'success' | 'error' | 'info';
  message: string;
  details?: any;
}

export enum CronType {
  INTERVAL = 'interval',
  DAILY = 'daily',
  ONCE = 'once'
}

export interface CronScheduleConfig {
  cronType: CronType;
  intervalMinutes?: number;
  time?: string; // HH:mm format
  date?: string; // YYYY-MM-DD format
}

export class InterviewDownloadCronService {
  private service: InterviewDownloadService;
  private cronJob: cron.ScheduledTask | null = null;
  private currentSchedule: CronScheduleConfig | null = null;
  private logs: CronJobLog[] = [];
  private readonly MAX_LOGS = 100; // Keep last 100 logs
  private lastExecutionTime: Date | null = null;
  private nextExecutionTime: Date | null = null;
  private isRunning: boolean = false;

  constructor() {
    this.service = new InterviewDownloadService();
    this.calculateNextExecution();
  }

  /**
   * Add log entry
   */
  private addLog(type: 'success' | 'error' | 'info', message: string, details?: any): void {
    const log: CronJobLog = {
      timestamp: new Date().toISOString(),
      type,
      message,
      details
    };
    
    this.logs.unshift(log); // Add to beginning
    if (this.logs.length > this.MAX_LOGS) {
      this.logs = this.logs.slice(0, this.MAX_LOGS); // Keep only last MAX_LOGS
    }
  }

  /**
   * Generate cron expression from schedule config
   */
  private generateCronExpression(config: CronScheduleConfig): string {
    if (config.cronType === CronType.INTERVAL) {
      // Interval: every X minutes
      const minutes = config.intervalMinutes || 5;
      return `*/${minutes} * * * *`;
    } else if (config.cronType === CronType.DAILY) {
      // Daily: at specific time (HH:mm)
      const [hours, minutes] = (config.time || '00:00').split(':').map(Number);
      return `${minutes} ${hours} * * *`;
    } else if (config.cronType === CronType.ONCE) {
      // Once: at specific date and time
      const [hours, minutes] = (config.time || '00:00').split(':').map(Number);
      if (config.date) {
        const [year, month, day] = config.date.split('-').map(Number);
        // For one-time, we'll use a specific date
        return `${minutes} ${hours} ${day} ${month} *`;
      } else {
        // If no date specified, use today
        const now = new Date();
        return `${minutes} ${hours} ${now.getDate()} ${now.getMonth() + 1} *`;
      }
    }
    // Default: every 5 minutes
    return '*/5 * * * *';
  }

  /**
   * Calculate next execution time
   */
  private calculateNextExecution(): void {
    if (!this.cronJob || !this.currentSchedule) {
      this.nextExecutionTime = null;
      return;
    }

    const now = new Date();
    let next: Date;

    if (this.currentSchedule.cronType === CronType.INTERVAL) {
      // Next execution: current time + interval minutes
      const minutes = this.currentSchedule.intervalMinutes || 5;
      next = new Date(now.getTime() + minutes * 60 * 1000);
    } else if (this.currentSchedule.cronType === CronType.DAILY) {
      // Next execution: today or tomorrow at specified time
      const [hours, minutes] = (this.currentSchedule.time || '00:00').split(':').map(Number);
      next = new Date(now);
      next.setHours(hours, minutes, 0, 0);
      if (next <= now) {
        next.setDate(next.getDate() + 1); // Tomorrow
      }
    } else if (this.currentSchedule.cronType === CronType.ONCE) {
      // Next execution: specific date and time
      const [hours, minutes] = (this.currentSchedule.time || '00:00').split(':').map(Number);
      if (this.currentSchedule.date) {
        const [year, month, day] = this.currentSchedule.date.split('-').map(Number);
        // Create date in local timezone
        next = new Date(year, month - 1, day, hours, minutes, 0, 0);
      } else {
        next = new Date(now);
        next.setHours(hours, minutes, 0, 0);
        if (next <= now) {
          // If time has passed today, it's invalid (should have been validated)
          this.nextExecutionTime = null;
          return;
        }
      }
      
      // If the scheduled time is in the past, set to null
      // This should not happen if validation worked, but check anyway
      if (next <= now) {
        this.addLog('info', 'Scheduled time is in the past, setting nextExecutionTime to null', {
          scheduled: next.toISOString(),
          now: now.toISOString()
        });
        this.nextExecutionTime = null;
        return;
      }
    } else {
      // Default: 5 minutes from now
      next = new Date(now.getTime() + 5 * 60 * 1000);
    }

    this.nextExecutionTime = next;
  }

  /**
   * Get schedule description
   */
  private getScheduleDescription(config: CronScheduleConfig): string {
    if (config.cronType === CronType.INTERVAL) {
      return `Every ${config.intervalMinutes || 5} minutes`;
    } else if (config.cronType === CronType.DAILY) {
      return `Daily at ${config.time || '00:00'}`;
    } else if (config.cronType === CronType.ONCE) {
      const dateStr = config.date || 'today';
      return `Once on ${dateStr} at ${config.time || '00:00'}`;
    }
    return 'Every 5 minutes';
  }

  /**
   * Set schedule configuration
   */
  public setSchedule(config: CronScheduleConfig, autoStart: boolean = true): { valid: boolean; error?: string } {
    // Validate date/time for "once" type
    if (config.cronType === CronType.ONCE) {
      const validation = this.validateOnceSchedule(config);
      if (!validation.valid) {
        this.addLog('error', 'Invalid schedule', { config, error: validation.error });
        return validation;
      }
    }

    this.currentSchedule = config;
    const description = this.getScheduleDescription(config);
    this.addLog('info', 'Schedule updated', { config, description });
    
    // If cron is running, restart it with new schedule
    if (this.cronJob) {
      this.addLog('info', 'Cron is running, restarting with new schedule');
      this.stop();
      this.start();
    } else if (autoStart) {
      // If autoStart is true (default) and cron is not running, start it
      // This ensures that setting a new schedule automatically starts the cron
      this.addLog('info', 'Auto-starting cron with new schedule', { config, description });
      try {
        this.start();
        // Verify it actually started
        if (!this.cronJob) {
          this.addLog('error', 'Failed to start cron job after setting schedule', { config });
          return { valid: false, error: 'Failed to start cron job. Please check logs for details.' };
        }
        this.addLog('info', 'Cron job started successfully after setting schedule', { 
          running: this.cronJob !== null,
          nextExecution: this.nextExecutionTime?.toISOString()
        });
      } catch (error: any) {
        this.addLog('error', 'Error starting cron job', { error: error.message, config });
        return { valid: false, error: `Failed to start cron job: ${error.message}` };
      }
    } else {
      this.addLog('info', 'Schedule updated but not starting (autoStart=false)', { config });
    }
    
    return { valid: true };
  }

  /**
   * Validate "once" schedule to ensure date/time is in the future
   */
  private validateOnceSchedule(config: CronScheduleConfig): { valid: boolean; error?: string } {
    if (config.cronType !== CronType.ONCE || !config.time) {
      return { valid: true };
    }

    const now = new Date();
    let scheduledTime: Date;

    if (config.date) {
      const [year, month, day] = config.date.split('-').map(Number);
      const [hours, minutes] = config.time.split(':').map(Number);
      // Create date in local timezone (same as server timezone)
      scheduledTime = new Date(year, month - 1, day, hours, minutes, 0, 0);
    } else {
      // If no date, use today
      const [hours, minutes] = config.time.split(':').map(Number);
      scheduledTime = new Date(now);
      scheduledTime.setHours(hours, minutes, 0, 0);
      // If time has passed today, it's invalid
      if (scheduledTime <= now) {
        return {
          valid: false,
          error: `Scheduled time (today ${config.time}) is in the past. Please select a future time or specify a future date.`
        };
      }
    }

    // Check if scheduled time is in the past
    if (scheduledTime <= now) {
      const dateStr = config.date || 'today';
      return {
        valid: false,
        error: `Scheduled time (${dateStr} ${config.time}) is in the past. Please select a future date and time.`
      };
    }

    return { valid: true };
  }

  /**
   * Get current schedule configuration
   */
  public getSchedule(): CronScheduleConfig | null {
    return this.currentSchedule;
  }

  /**
   * Start the cron job
   */
  public start(scheduleConfig?: CronScheduleConfig): void {
    if (this.cronJob) {
      this.addLog('info', 'Cron job is already running');
      logger.warn('InterviewDownloadCronService: Cron job is already running');
      return;
    }

    // Use provided schedule or current schedule or default
    if (scheduleConfig) {
      this.currentSchedule = scheduleConfig;
    } else if (!this.currentSchedule) {
      // Default: every 5 minutes
      this.currentSchedule = {
        cronType: CronType.INTERVAL,
        intervalMinutes: 5
      };
    }

    const cronExpression = this.generateCronExpression(this.currentSchedule);
    const description = this.getScheduleDescription(this.currentSchedule);

    this.isRunning = true;
    this.addLog('info', 'Starting cron job', { 
      schedule: cronExpression, 
      description,
      config: this.currentSchedule
    });
    logger.info('InterviewDownloadCronService: Starting cron job', {
      schedule: cronExpression,
      description,
      config: this.currentSchedule
    });

    this.cronJob = cron.schedule(cronExpression, async () => {
      try {
        this.lastExecutionTime = new Date();
        this.addLog('info', 'Cron job triggered - starting interview table download');
        logger.info('InterviewDownloadCronService: Cron job triggered - starting interview table download');
        
        const result = await this.service.downloadInterviewTable();
        
        this.addLog('success', 'Cron job completed successfully', {
          filePath: result.filePath,
          fileName: result.fileName,
          recordCount: result.recordCount
        });
        logger.info('InterviewDownloadCronService: Cron job completed successfully', {
          filePath: result.filePath,
          fileName: result.fileName,
          recordCount: result.recordCount
        });

        // If it's a one-time job, stop after execution
        if (this.currentSchedule?.cronType === CronType.ONCE) {
          this.addLog('info', 'One-time cron job completed, stopping');
          this.stop();
        } else {
          // For interval and daily, calculate next execution after completion
          this.calculateNextExecution();
        }
      } catch (error: any) {
        this.addLog('error', 'Cron job failed', {
          error: error.message || 'Unknown error',
          stack: error.stack
        });
        logger.error('InterviewDownloadCronService: Cron job failed', { error });
      }
    }, {
      timezone: 'Asia/Kolkata' // Adjust timezone as needed
    });

    // Calculate next execution time after starting
    this.calculateNextExecution();
    
    if (this.nextExecutionTime) {
      this.addLog('info', 'Cron job started successfully', {
        nextExecution: this.nextExecutionTime.toISOString(),
        cronExpression,
        description
      });
      logger.info('InterviewDownloadCronService: Cron job started successfully', {
        nextExecution: this.nextExecutionTime.toISOString(),
        cronExpression,
        description
      });
    } else {
      this.addLog('info', 'Cron job started but nextExecutionTime is null', {
        schedule: cronExpression,
        config: this.currentSchedule
      });
      logger.warn('InterviewDownloadCronService: Cron job started but nextExecutionTime is null', {
        schedule: cronExpression,
        config: this.currentSchedule
      });
    }
  }

  /**
   * Stop the cron job
   */
  public stop(): void {
    if (this.cronJob) {
      this.cronJob.stop();
      this.cronJob = null;
      this.isRunning = false;
      this.nextExecutionTime = null;
      this.addLog('info', 'Cron job stopped');
      logger.info('InterviewDownloadCronService: Cron job stopped');
    } else {
      this.addLog('info', 'Cron job is not running');
    }
  }

  /**
   * Get cron job status
   */
  public getStatus(): {
    running: boolean;
    schedule: string;
    description: string;
    cronType: CronType | null;
    config: CronScheduleConfig | null;
    lastExecutionTime: string | null;
    nextExecutionTime: string | null;
  } {
    const cronExpression = this.currentSchedule 
      ? this.generateCronExpression(this.currentSchedule)
      : '*/5 * * * *';
    const description = this.currentSchedule
      ? this.getScheduleDescription(this.currentSchedule)
      : 'Every 5 minutes';

    return {
      running: this.isRunning && this.cronJob !== null,
      schedule: cronExpression,
      description,
      cronType: this.currentSchedule?.cronType || null,
      config: this.currentSchedule,
      lastExecutionTime: this.lastExecutionTime ? this.lastExecutionTime.toISOString() : null,
      nextExecutionTime: this.nextExecutionTime ? this.nextExecutionTime.toISOString() : null
    };
  }

  /**
   * Get logs
   */
  public getLogs(limit?: number, type?: 'success' | 'error' | 'info'): CronJobLog[] {
    let filteredLogs = this.logs;
    
    if (type) {
      filteredLogs = filteredLogs.filter(log => log.type === type);
    }
    
    if (limit) {
      filteredLogs = filteredLogs.slice(0, limit);
    }
    
    return filteredLogs;
  }

  /**
   * Clear logs
   */
  public clearLogs(): void {
    this.logs = [];
    this.addLog('info', 'Logs cleared');
  }

  /**
   * Get error logs only
   */
  public getErrorLogs(limit?: number): CronJobLog[] {
    return this.getLogs(limit, 'error');
  }
}

