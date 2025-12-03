/**
 * CRON Logger Utility
 * Logs to both application logger and cron_job_logs table
 */

import { logger } from '../src/utils/logger';
import { CronJobRepository } from '../src/repositories/cron-job.repository';
import { LogLevel } from '../src/interfaces/cron-job.interfaces';

class CronLogger {
  private executionId: string | null = null;
  private jobId: string | null = null;
  private repository: CronJobRepository | null = null;

  /**
   * Initialize logger with execution context
   */
  initialize(executionId: string, jobId: string): void {
    this.executionId = executionId;
    this.jobId = jobId;
    this.repository = new CronJobRepository();
  }

  /**
   * Log info message
   */
  async info(message: string, metadata?: any): Promise<void> {
    // Log to application logger
    logger.info(`[CRON Script] ${message}`, metadata);

    // Also log to console (will be captured by scheduler as stdout)
    console.log(`[INFO] ${message}`, metadata ? JSON.stringify(metadata) : '');

    // Log to database if initialized
    if (this.executionId && this.jobId && this.repository) {
      try {
        await this.repository.createLog({
          executionId: this.executionId,
          jobId: this.jobId,
          logType: 'stdout',
          logLevel: 'info',
          message,
          metadata
        });
      } catch (error: any) {
        // Don't fail if database logging fails, just log the error
        logger.error('Failed to write to cron_job_logs', { error: error?.message });
      }
    }
  }

  /**
   * Log error message
   */
  async error(message: string, metadata?: any): Promise<void> {
    // Log to application logger
    logger.error(`[CRON Script] ${message}`, metadata);

    // Also log to console (will be captured by scheduler as stderr)
    console.error(`[ERROR] ${message}`, metadata ? JSON.stringify(metadata) : '');

    // Log to database if initialized
    if (this.executionId && this.jobId && this.repository) {
      try {
        await this.repository.createLog({
          executionId: this.executionId,
          jobId: this.jobId,
          logType: 'error',
          logLevel: 'error',
          message,
          metadata
        });
      } catch (error: any) {
        // Don't fail if database logging fails
        logger.error('Failed to write to cron_job_logs', { error: error?.message });
      }
    }
  }

  /**
   * Log warning message
   */
  async warn(message: string, metadata?: any): Promise<void> {
    // Log to application logger
    logger.warn(`[CRON Script] ${message}`, metadata);

    // Also log to console
    console.warn(`[WARN] ${message}`, metadata ? JSON.stringify(metadata) : '');

    // Log to database if initialized
    if (this.executionId && this.jobId && this.repository) {
      try {
        await this.repository.createLog({
          executionId: this.executionId,
          jobId: this.jobId,
          logType: 'stderr',
          logLevel: 'warning',
          message,
          metadata
        });
      } catch (error: any) {
        logger.error('Failed to write to cron_job_logs', { error: error?.message });
      }
    }
  }

  /**
   * Log debug message
   */
  async debug(message: string, metadata?: any): Promise<void> {
    // Log to application logger
    logger.debug(`[CRON Script] ${message}`, metadata);

    // Also log to console
    console.log(`[DEBUG] ${message}`, metadata ? JSON.stringify(metadata) : '');

    // Log to database if initialized
    if (this.executionId && this.jobId && this.repository) {
      try {
        await this.repository.createLog({
          executionId: this.executionId,
          jobId: this.jobId,
          logType: 'stdout',
          logLevel: 'debug',
          message,
          metadata
        });
      } catch (error: any) {
        logger.error('Failed to write to cron_job_logs', { error: error?.message });
      }
    }
  }
}

// Export singleton instance
export const cronLogger = new CronLogger();

// Auto-initialize from environment variables if available
if (process.env.CRON_EXECUTION_ID && process.env.CRON_JOB_ID) {
  cronLogger.initialize(process.env.CRON_EXECUTION_ID, process.env.CRON_JOB_ID);
}

