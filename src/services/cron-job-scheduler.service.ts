/**
 * CRON Job Scheduler Service
 * Polls for due jobs and executes them based on job type
 */

import { CronJobRepository } from '@/repositories/cron-job.repository';
import { CronJobService } from './cron-job.service';
import {
  ICronJob,
  ExecutionStatus,
  TriggeredBy,
  JobType
} from '@/interfaces/cron-job.interfaces';
import { logger } from '@/utils/logger';
import { v4 as uuidv4 } from 'uuid';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';
import axios from 'axios';
import { executeAnalyticsQuery } from '@/database/analytics';
import { executeQuery as executeMainQuery } from '@/database/mysql';
import { executeCatiQuery } from '@/database/cati';

const execAsync = promisify(exec);

// Global instance for dependency injection
let globalSchedulerInstance: CronJobSchedulerService | null = null;

export function setGlobalSchedulerInstance(instance: CronJobSchedulerService): void {
  globalSchedulerInstance = instance;
}

export function getGlobalSchedulerInstance(): CronJobSchedulerService | null {
  return globalSchedulerInstance;
}

export class CronJobSchedulerService {
  private cronJobRepository: CronJobRepository;
  private cronJobService: CronJobService;
  private isRunning: boolean = false;
  private pollInterval: NodeJS.Timeout | null = null;
  private executingJobs: Set<string> = new Set();

  constructor() {
    this.cronJobRepository = new CronJobRepository();
    this.cronJobService = new CronJobService(this.cronJobRepository);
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

    // Poll every minute for due jobs
    this.pollInterval = setInterval(async () => {
      await this.processDueJobs();
    }, 60000); // Check every minute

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
      const dueJobs = await this.cronJobRepository.getDueJobs();
      
      if (dueJobs.length === 0) {
        logger.debug('CronJobSchedulerService: No due jobs found');
        return;
      }

      logger.info('CronJobSchedulerService: Found due jobs', { count: dueJobs.length });

      // Execute jobs in parallel (but limit concurrency)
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
   * Uses the provided executionId if available, otherwise creates a new one
   */
  async executeJobManually(jobId: string, executionId?: string): Promise<{ executionId: string; status: ExecutionStatus }> {
    const job = await this.cronJobRepository.findById(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }
    
    // If executionId is provided, update it to running status first
    if (executionId) {
      await this.cronJobRepository.updateExecution(executionId, {
        status: 'running',
        triggeredBy: 'manual'
      });
    }
    
    // Execute the job (it will use the existing executionId if provided via environment)
    await this.executeJob(job, executionId);
    
    // Get the latest execution for this job
    const executions = await this.cronJobRepository.getExecutions(jobId, { page: 1, limit: 1 });
    const latestExecution = executions.data[0];
    
    return {
      executionId: latestExecution?.executionId || executionId || '',
      status: latestExecution?.status || 'running'
    };
  }

  /**
   * Execute a single job
   */
  private async executeJob(job: ICronJob, providedExecutionId?: string): Promise<void> {
    // Skip if already executing
    if (this.executingJobs.has(job.id)) {
      logger.debug('CronJobSchedulerService: Job already executing', { jobId: job.id });
      return;
    }

    // Check if job is within start/end date range
    const now = new Date();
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
    const startTime = new Date();

    try {
      // Create execution record only if not provided (for manual execution, it's already created)
      if (!providedExecutionId) {
        const execution = await this.cronJobRepository.createExecution({
          jobId: job.id,
          executionId,
          triggeredBy: 'scheduled',
          status: 'pending',
          startTime,
          retryCount: 0
        });
      }

      // Update status to running
      await this.cronJobRepository.updateExecution(executionId, {
        status: 'running'
      });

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

      const endTime = new Date();
      const durationMs = endTime.getTime() - startTime.getTime();

      // Update execution as success
      await this.cronJobRepository.updateExecution(executionId, {
        status: 'success',
        endTime,
        durationMs
      });

      // Log success
      await this.cronJobRepository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stdout',
        logLevel: 'info',
        message: `Job executed successfully in ${durationMs}ms`,
        metadata: { result }
      });

      // Calculate and update next run
      await this.updateNextRun(job, executionId);

      logger.info('CronJobSchedulerService: Job executed successfully', {
        jobId: job.id,
        executionId,
        durationMs
      });

    } catch (error: any) {
      const endTime = new Date();
      const durationMs = endTime.getTime() - startTime.getTime();

      logger.error('CronJobSchedulerService: Job execution failed', {
        jobId: job.id,
        executionId,
        error: error?.message || 'Unknown error',
        stack: error?.stack,
        durationMs
      });

      // Update execution as failed
      await this.cronJobRepository.updateExecution(executionId, {
        status: 'failed',
        endTime,
        durationMs,
        errorMessage: error?.message || 'Unknown error'
      });

      // Log error
      await this.cronJobRepository.createLog({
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
      this.executingJobs.delete(job.id);
    }
  }

  /**
   * Execute script job
   */
  private async executeScriptJob(job: ICronJob, executionId: string): Promise<any> {
    const config = job.config as any;
    const scriptPath = config.scriptPath;
    const workingDirectory = config.workingDirectory || process.cwd();
    const timeout = config.timeout || 700000; // Default 7 minutes

    if (!scriptPath) {
      throw new Error('scriptPath is required for script jobs');
    }

    // Resolve script path
    let fullPath: string;
    
    // Check if it's a true absolute path (starts with /Users, /home, C:\, etc.)
    // vs a relative path that starts with / (like /cron/update-capi.ts)
    const isTrueAbsolutePath = path.isAbsolute(scriptPath) && 
      (scriptPath.startsWith('/Users/') || 
       scriptPath.startsWith('/home/') || 
       scriptPath.startsWith('/var/') ||
       scriptPath.match(/^[A-Z]:\\/)); // Windows absolute path
    
    if (isTrueAbsolutePath) {
      // True absolute path (e.g., /Users/... or C:\...)
      fullPath = scriptPath;
    } else if (scriptPath.startsWith('/')) {
      // Path starts with / but is relative to project root
      // e.g., /cron/update-capi.ts -> cron/update-capi.ts relative to project root
      fullPath = path.resolve(process.cwd(), scriptPath.substring(1));
    } else {
      // Relative path
      fullPath = path.resolve(workingDirectory, scriptPath);
    }

    // Check if file exists
    try {
      await fs.access(fullPath);
      logger.debug('CronJobSchedulerService: Script file found', {
        originalPath: scriptPath,
        resolvedPath: fullPath,
        workingDirectory
      });
    } catch (error: any) {
      logger.error('CronJobSchedulerService: Script file not found', {
        originalPath: scriptPath,
        resolvedPath: fullPath,
        workingDirectory,
        cwd: process.cwd(),
        error: error?.message
      });
      throw new Error(`Script file not found: ${fullPath} (original path: ${scriptPath}, cwd: ${process.cwd()})`);
    }

    // Build command - prefer tsx (faster) over ts-node
    // Try to use local binary from node_modules, fallback to npx
    let command: string;
    const tsxPath = path.resolve(process.cwd(), 'node_modules/.bin/tsx');
    const tsNodePath = path.resolve(process.cwd(), 'node_modules/.bin/ts-node');
    
    try {
      // Check if tsx exists in node_modules (preferred - faster)
      await fs.access(tsxPath);
      command = `${tsxPath} ${fullPath}`;
      logger.info('CronJobSchedulerService: Using tsx from node_modules', { tsxPath, command });
    } catch {
      try {
        // Try ts-node as fallback
        await fs.access(tsNodePath);
        command = `${tsNodePath} ${fullPath}`;
        logger.info('CronJobSchedulerService: Using ts-node from node_modules', { tsNodePath, command });
      } catch {
        // Fallback to npx (will use local or global)
        command = `npx tsx ${fullPath}`;
        logger.info('CronJobSchedulerService: Using npx tsx', { command });
      }
    }
    
    // Pass execution context as environment variables for the script
    const env = {
      ...process.env,
      ...config.environment,
      CRON_EXECUTION_ID: executionId,
      CRON_JOB_ID: job.id
    };
    
    logger.info('CronJobSchedulerService: Command to execute', { command, fullPath, workingDirectory });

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
        maxBuffer: 10 * 1024 * 1024 // 10MB
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Script execution timeout after ${timeout}ms`)), timeout)
      )
    ]);

    // Log output to both database and application logger
    if (stdout) {
      // Log to application console (so you can see console.log output)
      logger.info('CronJobSchedulerService: Script stdout', {
        jobId: job.id,
        executionId,
        output: stdout
      });
      
      // Log to database
      await this.cronJobRepository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stdout',
        logLevel: 'info',
        message: stdout
      });
    }

    if (stderr) {
      // Log to application console
      logger.warn('CronJobSchedulerService: Script stderr', {
        jobId: job.id,
        executionId,
        output: stderr
      });
      
      // Log to database
      await this.cronJobRepository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stderr',
        logLevel: 'warning',
        message: stderr
      });
    }

    // If no output, log that
    if (!stdout && !stderr) {
      logger.debug('CronJobSchedulerService: Script executed with no output', {
        jobId: job.id,
        executionId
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
    const timeout = config.timeout || 30000; // Default 30 seconds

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

    // Log response
    await this.cronJobRepository.createLog({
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
    const timeout = config.timeout || 60000; // Default 60 seconds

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

    // Log result
    await this.cronJobRepository.createLog({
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
    const timeout = config.timeout || 60000; // Default 60 seconds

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
        maxBuffer: 10 * 1024 * 1024
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Command execution timeout after ${timeout}ms`)), timeout)
      )
    ]);

    // Log output
    // Log output to both database and application logger
    if (stdout) {
      // Log to application console
      logger.info('CronJobSchedulerService: Command stdout', {
        jobId: job.id,
        executionId,
        output: stdout
      });
      
      // Log to database
      await this.cronJobRepository.createLog({
        executionId,
        jobId: job.id,
        logType: 'stdout',
        logLevel: 'info',
        message: stdout
      });
    }

    if (stderr) {
      // Log to application console
      logger.warn('CronJobSchedulerService: Command stderr', {
        jobId: job.id,
        executionId,
        output: stderr
      });
      
      // Log to database
      await this.cronJobRepository.createLog({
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
    // Queue job execution would depend on your queue system (RabbitMQ, Redis, etc.)
    // For now, just log that it would be executed
    logger.info('CronJobSchedulerService: Queue job execution not yet implemented', {
      jobId: job.id,
      queueName: config.queueName
    });

    throw new Error('Queue job execution not yet implemented');
  }

  /**
   * Update next run time for a job
   */
  private async updateNextRun(job: ICronJob, executionId: string): Promise<void> {
    try {
      const runs = this.calculateNextRuns(job.cronExpression, job.timezone, 10);
      const nextRun = runs[0];
      await this.cronJobRepository.updateSchedule(job.id, nextRun, runs);
      
      // Update execution with next run time
      await this.cronJobRepository.updateExecution(executionId, {
        nextRunAt: nextRun
      });
    } catch (error: any) {
      logger.error('CronJobSchedulerService: Error updating next run', {
        jobId: job.id,
        error: error?.message
      });
    }
  }

  /**
   * Schedule retry for failed job
   */
  private async scheduleRetry(job: ICronJob, executionId: string): Promise<void> {
    const retryConfig = job.retryConfig;
    if (!retryConfig?.enabled) {
      return;
    }

    // Get current execution
    const execution = await this.cronJobRepository.getExecutionById(executionId);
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
    const retryTime = new Date(Date.now() + retryInterval);

    logger.info('CronJobSchedulerService: Scheduling retry', {
      jobId: job.id,
      executionId,
      retryCount: retryCount + 1,
      retryTime: retryTime.toISOString()
    });

    // Create new execution for retry
    await this.cronJobRepository.createExecution({
      jobId: job.id,
      executionId: uuidv4(),
      triggeredBy: 'retry',
      status: 'pending',
      startTime: retryTime,
      retryCount: retryCount + 1
    });
  }

  /**
   * Calculate next runs
   */
  private calculateNextRuns(cronExpression: string, timezone: string, count: number = 10): Date[] {
    return this.cronJobService.calculateNextRuns(cronExpression, timezone, count);
  }
}

