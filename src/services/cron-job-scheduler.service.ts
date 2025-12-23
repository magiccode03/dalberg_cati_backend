/**
 * CRON Job Scheduler Service
 * Polls for due jobs and executes them based on job type
 * All timestamps are generated on the backend (not from frontend)
 */

import { CronJobRepository } from '@/repositories/cron-job.repository';
import {
  ICronJob,
  ExecutionStatus,
  TriggeredBy,
  JobType
} from '@/interfaces/cron-job.interfaces';
import { logger } from '@/utils/logger';
import { v4 as uuidv4 } from 'uuid';
import * as cronParser from 'cron-parser';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';
import axios from 'axios';
import { executeQuery as executeMainQuery } from '@/database/mysql';
import { executeAnalyticsQuery } from '@/database/analytics';
import { executeCatiQuery } from '@/database/cati';
import { getCurrentUTCTime, logTimezoneInfo } from '@/utils/timezone';

const execAsync = promisify(exec);

// Constants
const POLL_INTERVAL_MS = 10000; // 10 seconds
const DUE_JOB_BUFFER_SECONDS = 5;
const DEFAULT_SCRIPT_TIMEOUT = 300000; // 5 minutes
const DEFAULT_API_TIMEOUT = 30000; // 30 seconds
const DEFAULT_DATABASE_TIMEOUT = 60000; // 60 seconds
const DEFAULT_COMMAND_TIMEOUT = 60000; // 60 seconds
const MAX_STDOUT_BUFFER = 10 * 1024 * 1024; // 10MB

/**
 * Singleton instance
 */
let globalSchedulerInstance: CronJobSchedulerService | null = null;

export function setGlobalSchedulerInstance(instance: CronJobSchedulerService): void {
  globalSchedulerInstance = instance;
}

export function getGlobalSchedulerInstance(): CronJobSchedulerService | null {
  return globalSchedulerInstance;
}

export class CronJobSchedulerService {
  private readonly repository: CronJobRepository;
  private isRunning: boolean = false;
  private pollInterval: NodeJS.Timeout | null = null;
  private readonly executingJobs: Set<string> = new Set();

  constructor() {
    this.repository = new CronJobRepository();
  }

  /**
   * Start the scheduler
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      logger.warn('CronJobSchedulerService: Scheduler is already running');
      return;
    }

    this.isRunning = true;
    logger.info('CronJobSchedulerService: Starting scheduler');

    // Poll every 10 seconds for due jobs
    this.pollInterval = setInterval(async () => {
      await this.processDueJobs();
    }, POLL_INTERVAL_MS);

    // Process immediately on start
    await this.processDueJobs();
  }

  /**
   * Stop the scheduler
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    logger.info('CronJobSchedulerService: Scheduler stopped');
  }

  /**
   * Process due jobs
   */
  private async processDueJobs(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    try {
      const dueJobs = await this.repository.getDueJobs();
      
      if (dueJobs.length === 0) {
        logger.debug('CronJobSchedulerService: No due jobs found');
        return;
      }

      logger.info('CronJobSchedulerService: Found due jobs', { count: dueJobs.length });

      // Execute jobs in parallel
      const executionPromises = dueJobs.map(job => this.executeJob(job));
      await Promise.allSettled(executionPromises);
    } catch (error: any) {
      logger.error('CronJobSchedulerService: Error processing due jobs', {
        error: error?.message || 'Unknown error',
        stack: error?.stack
      });
    }
  }

  /**
   * Execute a single job manually (public method for run-now)
   * IMPORTANT: Manual execution does NOT affect the next scheduled run
   * The next_run_at schedule remains unchanged after manual execution
   */
  async executeJobManually(jobId: string, executionId?: string): Promise<{ executionId: string; status: ExecutionStatus }> {
    const job = await this.repository.findById(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }
    
    // If executionId is provided, update it to running status first
    if (executionId) {
      await this.repository.updateExecution(executionId, {
        status: 'running',
        triggeredBy: 'manual'
      });
    }
    
    // Execute the job with isManual=true so it doesn't update next_run_at
    // The executingJobs Set will prevent concurrent execution
    await this.executeJob(job, executionId, true);
    
    // Get the latest execution for this job
    const executions = await this.repository.getExecutions(jobId, { page: 1, limit: 1 });
    const latestExecution = executions.data[0];
    
    return {
      executionId: latestExecution?.executionId || executionId || '',
      status: latestExecution?.status || 'running'
    };
  }

  /**
   * Execute a single job
   * @param job - The job to execute
   * @param providedExecutionId - Optional execution ID (for manual runs)
   * @param isManual - If true, this is a manual run and should NOT update next_run_at schedule
   */
  private async executeJob(job: ICronJob, providedExecutionId?: string, isManual: boolean = false): Promise<void> {
    // Skip if already executing
    if (this.executingJobs.has(job.id)) {
      logger.debug('CronJobSchedulerService: Job already executing', { jobId: job.id });
      return;
    }

    // Check if job is within start/end date range
    const now = getCurrentUTCTime(); // Backend timestamp (UTC)
    if (job.startDate && now < new Date(job.startDate)) {
      logger.debug('CronJobSchedulerService: Job not yet started', { jobId: job.id });
      return;
    }

    if (job.endDate && now > new Date(job.endDate)) {
      logger.debug('CronJobSchedulerService: Job has ended', { jobId: job.id });
      return;
    }

      this.executingJobs.add(job.id);
      const executionId = providedExecutionId || uuidv4();
      const startTime = getCurrentUTCTime(); // Backend timestamp (UTC)
      let nextRunUpdated = false;
      
      logTimezoneInfo('executeJob', {
        jobId: job.id,
        executionId,
        startTime: startTime.toISOString(),
        isManual
      });

    try {
      // Create execution record
      if (!providedExecutionId) {
        await this.repository.createExecution({
          jobId: job.id,
          executionId,
          triggeredBy: 'scheduled',
          status: 'pending',
          startTime, // Backend timestamp
          retryCount: 0
        });
      }

      // Update status to running
      await this.repository.updateExecution(executionId, {
        status: 'running'
      });

      // CRITICAL: Update nextRun IMMEDIATELY to prevent re-execution
      // BUT: Only for scheduled runs, NOT for manual runs
      // Manual runs should not affect the next scheduled run time
      // IMPORTANT: This MUST complete before job execution to ensure next_run_at is updated
      // before any subsequent poll cycle can pick up this job again
      if (!isManual) {
        try {
          await this.updateNextRunImmediately(job, executionId);
          nextRunUpdated = true;
          logger.debug('CronJobSchedulerService: next_run_at updated successfully before job execution', {
            jobId: job.id,
            executionId
          });
        } catch (updateError: any) {
          logger.error('CronJobSchedulerService: Failed to update next_run_at - job will remain locked', {
            jobId: job.id,
            executionId,
            error: updateError?.message
          });
          // Don't set nextRunUpdated = true, so job stays locked
          throw updateError; // Re-throw to prevent job execution if schedule update fails
        }
      } else {
        // For manual runs, we still mark as updated so we can unlock
        // But we don't actually update the schedule
        nextRunUpdated = true;
        logger.info('CronJobSchedulerService: Manual execution - not updating next_run_at schedule', {
          jobId: job.id,
          executionId
        });
      }

      logger.info('CronJobSchedulerService: Executing job', {
        jobId: job.id,
        jobName: job.name,
        jobType: job.jobType,
        executionId
      });

      // Execute based on job type
      let result: any;
      switch (job.jobType) {
        case 'script':
          result = await this.executeScriptJob(job, executionId);
          break;
        case 'api':
          result = await this.executeApiJob(job, executionId);
          break;
        case 'database':
          result = await this.executeDatabaseJob(job, executionId);
          break;
        case 'command':
          result = await this.executeCommandJob(job, executionId);
          break;
        case 'queue':
          result = await this.executeQueueJob(job, executionId);
          break;
        default:
          throw new Error(`Unknown job type: ${job.jobType}`);
      }

      const endTime = getCurrentUTCTime(); // Backend timestamp (UTC)
      const durationMs = endTime.getTime() - startTime.getTime();
      
      logger.debug('Job execution completed', {
        jobId: job.id,
        executionId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationMs
      });

      // Update execution as success
      await this.repository.updateExecution(executionId, {
        status: 'success',
        endTime, // Backend timestamp
        durationMs
      });

      // Log success
      await this.repository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stdout',
        logLevel: 'info',
        message: `Job executed successfully in ${durationMs}ms`,
        metadata: { result }
      });

      logger.info('CronJobSchedulerService: Job executed successfully', {
        jobId: job.id,
        executionId,
        durationMs
      });

    } catch (error: any) {
      const endTime = getCurrentUTCTime(); // Backend timestamp (UTC)
      const durationMs = endTime.getTime() - startTime.getTime();

      logger.error('CronJobSchedulerService: Job execution failed', {
        jobId: job.id,
        executionId,
        error: error?.message || 'Unknown error',
        stack: error?.stack,
        durationMs
      });

      // Update execution as failed
      await this.repository.updateExecution(executionId, {
        status: 'failed',
        endTime, // Backend timestamp
        durationMs,
        errorMessage: error?.message || 'Unknown error'
      });

      // Log error
      await this.repository.createLog({
        executionId,
        jobId: job.id,
        logType: 'error',
        logLevel: 'error',
        message: `Job execution failed: ${error?.message || 'Unknown error'}`,
        metadata: { error: error?.stack, durationMs }
      });

      // Handle retry if configured
      if (job.retryConfig?.enabled && job.retryConfig.retryOnFailure) {
        await this.scheduleRetry(job, executionId);
      }
    } finally {
      // Always unlock the job after execution (both scheduled and manual)
      // For manual runs, we didn't update next_run_at, but we still need to unlock
      if (nextRunUpdated || isManual) {
        try {
          await this.repository.unlockJob(job.id);
          logger.debug('CronJobSchedulerService: Job unlocked successfully', {
            jobId: job.id,
            executionId,
            isManual
          });
        } catch (unlockError: any) {
          logger.error('CronJobSchedulerService: Error unlocking job', {
            jobId: job.id,
            executionId,
            error: unlockError?.message
          });
        }
      } else {
        logger.error('CronJobSchedulerService: Job NOT unlocked - next_run_at update failed. Job will remain locked.', {
          jobId: job.id,
          executionId
        });
      }
      this.executingJobs.delete(job.id);
    }
  }

  /**
   * Update next run time immediately when job starts (to prevent re-execution)
   */
  private async updateNextRunImmediately(job: ICronJob, executionId: string): Promise<void> {
    try {
      // Get current scheduled next run time
      const currentSchedule = await this.repository.getSchedule(job.id);
      
      // CRITICAL: Never fallback to new Date() - this causes jobs to run every minute
      if (!currentSchedule?.nextRunAt) {
        throw new Error(`Schedule missing nextRunAt for job ${job.id}. Cannot calculate next run safely.`);
      }
      
      const scheduledTime = currentSchedule.nextRunAt;
      const now = getCurrentUTCTime(); // Backend timestamp (UTC)
      
      logTimezoneInfo('updateNextRunImmediately', {
        jobId: job.id,
        executionId,
        scheduledTime: scheduledTime.toISOString(),
        currentTime: now.toISOString()
      });
      
      // CRITICAL: Always calculate from the scheduled time (which is when the job was supposed to run)
      // This ensures we get the NEXT occurrence after the scheduled time, not the current time
      // If scheduled time is in the past, we still use it to calculate the next occurrence
      // The cron parser will automatically find the next valid time based on the expression
      let baseTime: Date;
      if (scheduledTime.getTime() < now.getTime()) {
        // Scheduled time is in the past - this is normal when job is running
        // Calculate next run from the scheduled time (not current time) to get the correct interval
        baseTime = new Date(scheduledTime.getTime() + 1000); // Scheduled time + 1 second
        logger.debug('CronJobSchedulerService: Scheduled time is in the past (normal), calculating from scheduled time', {
          jobId: job.id,
          scheduledTime: scheduledTime.toISOString(),
          currentTime: now.toISOString(),
          baseTime: baseTime.toISOString()
        });
      } else {
        // Scheduled time is in the future (shouldn't happen, but handle it)
        baseTime = new Date(scheduledTime.getTime() + 1000);
      }
      
      // Calculate next run using cron parser
      // This will find the NEXT occurrence after baseTime based on the cron expression
      const interval = cronParser.parseExpression(job.cronExpression, {
        tz: job.timezone,
        currentDate: baseTime
      });
      
      const nextRun = interval.next().toDate();
      
      // CRITICAL: Validate that nextRun is actually in the future
      // If it's not, recalculate from current time as fallback
      if (nextRun.getTime() <= now.getTime()) {
        logger.warn('CronJobSchedulerService: Calculated nextRun is in the past, recalculating from current time', {
          jobId: job.id,
          scheduledTime: scheduledTime.toISOString(),
          calculatedNextRun: nextRun.toISOString(),
          currentTime: now.toISOString()
        });
        // Recalculate from current time
        const fallbackInterval = cronParser.parseExpression(job.cronExpression, {
          tz: job.timezone,
          currentDate: new Date(now.getTime() + 1000)
        });
        const fallbackNextRun = fallbackInterval.next().toDate();
        logger.info('CronJobSchedulerService: Recalculated nextRun from current time', {
          jobId: job.id,
          originalNextRun: nextRun.toISOString(),
          newNextRun: fallbackNextRun.toISOString()
        });
        // Use the fallback
        const runs: Date[] = [fallbackNextRun];
        for (let i = 0; i < 9; i++) {
          runs.push(fallbackInterval.next().toDate());
        }
        await this.repository.updateSchedule(job.id, fallbackNextRun, runs);
        await this.repository.updateExecution(executionId, {
          nextRunAt: fallbackNextRun
        });
        return; // Exit early since we already updated
      }
      
      // Calculate additional runs for caching
      const runs: Date[] = [nextRun];
      for (let i = 0; i < 9; i++) {
        runs.push(interval.next().toDate());
      }
      
      logger.debug('CronJobSchedulerService: Calculating next run', {
        jobId: job.id,
        cronExpression: job.cronExpression,
        scheduledTime: scheduledTime.toISOString(),
        baseTime: baseTime.toISOString(),
        calculatedNextRun: nextRun.toISOString(),
        timeDifferenceMinutes: Math.round((nextRun.getTime() - scheduledTime.getTime()) / 60000)
      });
      
      // CRITICAL: Update schedule IMMEDIATELY in database to prevent re-execution
      // This must happen synchronously and complete before job execution continues
      await this.repository.updateSchedule(job.id, nextRun, runs);
      
      // Verify the update was successful by checking the schedule again
      const updatedSchedule = await this.repository.getSchedule(job.id);
      if (!updatedSchedule || !updatedSchedule.nextRunAt) {
        throw new Error(`Failed to verify next_run_at update for job ${job.id}`);
      }
      
      // Validate that the updated next_run_at is actually in the future
      const updatedNextRun = updatedSchedule.nextRunAt;
      if (updatedNextRun.getTime() <= now.getTime()) {
        throw new Error(`Updated next_run_at (${updatedNextRun.toISOString()}) is not in the future. Current time: ${now.toISOString()}`);
      }
      
      // Update execution with next run time
      await this.repository.updateExecution(executionId, {
        nextRunAt: nextRun
      });
      
      logger.info('CronJobSchedulerService: Next run updated immediately and verified', {
        jobId: job.id,
        executionId,
        currentTime: now.toISOString(),
        scheduledTime: scheduledTime.toISOString(),
        nextRun: nextRun.toISOString(),
        verifiedNextRun: updatedNextRun.toISOString(),
        cronExpression: job.cronExpression,
        timeDifferenceMinutes: Math.round((nextRun.getTime() - now.getTime()) / 60000)
      });
    } catch (error: any) {
      logger.error('CronJobSchedulerService: Error updating next run immediately', {
        jobId: job.id,
        error: error?.message,
        stack: error?.stack
      });
      // Re-throw to prevent job execution if next run calculation fails
      throw error;
    }
  }

  /**
   * Execute script job
   */
  private async executeScriptJob(job: ICronJob, executionId: string): Promise<any> {
    const config = job.config as any;
    const scriptPath = config.scriptPath;
    const workingDirectory = config.workingDirectory || process.cwd();
    const timeout = config.timeout || DEFAULT_SCRIPT_TIMEOUT;

    if (!scriptPath) {
      throw new Error('scriptPath is required for script jobs');
    }

    // Resolve script path
    let fullPath: string;
    const isTrueAbsolutePath = path.isAbsolute(scriptPath) && 
      (scriptPath.startsWith('/Users/') || 
       scriptPath.startsWith('/home/') || 
       scriptPath.startsWith('/var/') ||
       scriptPath.match(/^[A-Z]:\\/));
    
    if (isTrueAbsolutePath) {
      fullPath = scriptPath;
    } else if (scriptPath.startsWith('/')) {
      fullPath = path.resolve(process.cwd(), scriptPath.substring(1));
    } else {
      fullPath = path.resolve(workingDirectory, scriptPath);
    }

    // Check if file exists
    try {
      await fs.access(fullPath);
    } catch (error: any) {
      throw new Error(`Script file not found: ${fullPath}`);
    }

    // Build command - prefer tsx
    let command: string;
    const tsxPath = path.resolve(process.cwd(), 'node_modules/.bin/tsx');
    const tsNodePath = path.resolve(process.cwd(), 'node_modules/.bin/ts-node');
    
    try {
      await fs.access(tsxPath);
      command = `${tsxPath} ${fullPath}`;
    } catch {
      try {
        await fs.access(tsNodePath);
        command = `${tsNodePath} ${fullPath}`;
      } catch {
        command = `npx tsx ${fullPath}`;
      }
    }
    
    const env = {
      ...process.env,
      ...config.environment,
      CRON_EXECUTION_ID: executionId,
      CRON_JOB_ID: job.id
    };

    logger.info('CronJobSchedulerService: Executing script', {
      jobId: job.id,
      scriptPath: fullPath,
      workingDirectory,
      timeout
    });

    // Execute with timeout
    const { stdout, stderr } = await Promise.race([
      execAsync(command, {
        cwd: workingDirectory,
        env,
        maxBuffer: MAX_STDOUT_BUFFER
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Script execution timeout after ${timeout}ms`)), timeout)
      )
    ]);

    // Log output
    if (stdout) {
      logger.info('CronJobSchedulerService: Script stdout', {
        jobId: job.id,
        executionId,
        output: stdout
      });
      
      await this.repository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stdout',
        logLevel: 'info',
        message: stdout
      });
    }

    if (stderr) {
      logger.warn('CronJobSchedulerService: Script stderr', {
        jobId: job.id,
        executionId,
        output: stderr
      });
      
      await this.repository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stderr',
        logLevel: 'warning',
        message: stderr
      });
    }

    return { stdout, stderr };
  }

  /**
   * Execute API job
   */
  private async executeApiJob(job: ICronJob, executionId: string): Promise<any> {
    const config = job.config as any;
    const url = config.apiUrl;
    const method = config.apiMethod || 'GET';
    const headers = config.apiHeaders || {};
    const body = config.apiBody;
    const timeout = config.timeout || DEFAULT_API_TIMEOUT;

    if (!url) {
      throw new Error('apiUrl is required for API jobs');
    }

    logger.info('CronJobSchedulerService: Executing API call', {
      jobId: job.id,
      url,
      method
    });

    const response = await axios({
      method,
      url,
      headers,
      data: body,
      timeout
    });

    await this.repository.createLog({
      executionId,
      jobId: job.id,
      logType: 'api_response',
      logLevel: 'info',
      message: `API call successful: ${response.status} ${response.statusText}`,
      metadata: {
        statusCode: response.status,
        headers: response.headers,
        data: response.data
      }
    });

    return response.data;
  }

  /**
   * Execute database job
   */
  private async executeDatabaseJob(job: ICronJob, executionId: string): Promise<any> {
    const config = job.config as any;
    const sqlQuery = config.sqlQuery;
    const database = config.database || 'main';
    const timeout = config.timeout || DEFAULT_DATABASE_TIMEOUT;

    if (!sqlQuery) {
      throw new Error('sqlQuery is required for database jobs');
    }

    logger.info('CronJobSchedulerService: Executing database query', {
      jobId: job.id,
      database
    });

    let result: any;
    const startTime = Date.now();

    switch (database) {
      case 'main':
        result = await executeMainQuery(sqlQuery, []);
        break;
      case 'analytics':
        result = await executeAnalyticsQuery(sqlQuery, []);
        break;
      case 'cati':
        result = await executeCatiQuery(sqlQuery, []);
        break;
      default:
        throw new Error(`Unknown database: ${database}`);
    }

    const duration = Date.now() - startTime;

    await this.repository.createLog({
      executionId,
      jobId: job.id,
      logType: 'sql_result',
      logLevel: 'info',
      message: `Query executed successfully in ${duration}ms`,
      metadata: {
        rowsAffected: Array.isArray(result) ? result.length : 0,
        executionTime: duration,
        query: sqlQuery
      }
    });

    return result;
  }

  /**
   * Execute command job
   */
  private async executeCommandJob(job: ICronJob, executionId: string): Promise<any> {
    const config = job.config as any;
    const command = config.command;
    const workingDirectory = config.workingDirectory || process.cwd();
    const timeout = config.timeout || DEFAULT_COMMAND_TIMEOUT;

    if (!command) {
      throw new Error('command is required for command jobs');
    }

    logger.info('CronJobSchedulerService: Executing command', {
      jobId: job.id,
      command,
      workingDirectory
    });

    const { stdout, stderr } = await Promise.race([
      execAsync(command, {
        cwd: workingDirectory,
        env: { ...process.env, ...config.environment },
        maxBuffer: MAX_STDOUT_BUFFER
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Command execution timeout after ${timeout}ms`)), timeout)
      )
    ]);

    // Log output
    if (stdout) {
      await this.repository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stdout',
        logLevel: 'info',
        message: stdout
      });
    }

    if (stderr) {
      await this.repository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stderr',
        logLevel: 'warning',
        message: stderr
      });
    }

    return { stdout, stderr };
  }

  /**
   * Execute queue job
   */
  private async executeQueueJob(job: ICronJob, executionId: string): Promise<any> {
    const config = job.config as any;
    logger.info('CronJobSchedulerService: Queue job execution not yet implemented', {
      jobId: job.id,
      queueName: config.queueName
    });
    throw new Error('Queue job execution not yet implemented');
  }

  /**
   * Schedule retry for failed job
   */
  private async scheduleRetry(job: ICronJob, executionId: string): Promise<void> {
    const retryConfig = job.retryConfig;
    if (!retryConfig?.enabled) {
      return;
    }

    const execution = await this.repository.getExecutionById(executionId);
    if (!execution) {
      return;
    }

    const retryCount = execution.retryCount || 0;
    const maxRetries = retryConfig.maxRetries || 3;

    if (retryCount >= maxRetries) {
      logger.warn('CronJobSchedulerService: Max retries reached', {
        jobId: job.id,
        executionId,
        retryCount
      });
      return;
    }

    const retryInterval = retryConfig.retryInterval || 5000;
    const retryTime = new Date(Date.now() + retryInterval); // Backend timestamp

    logger.info('CronJobSchedulerService: Scheduling retry', {
      jobId: job.id,
      executionId,
      retryCount: retryCount + 1,
      retryTime: retryTime.toISOString()
    });

    await this.repository.createExecution({
      jobId: job.id,
      executionId: uuidv4(),
      triggeredBy: 'retry',
      status: 'pending',
      startTime: retryTime, // Backend timestamp
      retryCount: retryCount + 1
    });
  }
}
