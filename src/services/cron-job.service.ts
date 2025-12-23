/**
 * CRON Job Service
 * Business logic layer for CRON job management operations
 */

import { BaseService } from './base.service';
import { CronJobRepository } from '@/repositories/cron-job.repository';
import {
  ICronJobService,
  ICronJob,
  ICronJobExecution,
  ICronJobLog,
  ICronJobFilters,
  IPaginationParams,
  IPaginatedResponse,
  ExecutionStatus,
  TriggeredBy
} from '@/interfaces/cron-job.interfaces';
import { AppError } from '@/utils/errors';
import { v4 as uuidv4 } from 'uuid';
import * as cronParser from 'cron-parser';
import { logger } from '@/utils/logger';
import { getGlobalSchedulerInstance } from '@/services/cron-job-scheduler.service';
import { getCurrentUTCTime, logTimezoneInfo } from '@/utils/timezone';

export class CronJobService extends BaseService implements ICronJobService {
  private cronJobRepository: CronJobRepository;
  private schedulerService?: any; // CronJobSchedulerService - optional to avoid circular dependency

  constructor(cronJobRepository?: CronJobRepository, schedulerService?: any) {
    super();
    this.cronJobRepository = cronJobRepository || new CronJobRepository();
    this.schedulerService = schedulerService;
  }

  /**
   * Set scheduler service (to avoid circular dependency)
   */
  setSchedulerService(schedulerService: any): void {
    this.schedulerService = schedulerService;
  }

  /**
   * List jobs with filters and pagination
   */
  async listJobs(filters: ICronJobFilters, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJob>> {
    try {
      this.logInfo('Listing CRON jobs', { filters, pagination });
      return await this.cronJobRepository.findAll(filters, pagination);
    } catch (error) {
      this.handleServiceError(error, 'Error listing CRON jobs', { filters, pagination });
    }
  }

  /**
   * Get job by ID
   */
  async getJobById(id: string): Promise<ICronJob> {
    try {
      this.logInfo('Getting CRON job by ID', { id });
      const job = await this.cronJobRepository.findById(id);
      
      if (!job) {
        throw new AppError('Job not found', 404);
      }

      return job;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      this.handleServiceError(error, 'Error getting CRON job', { id });
    }
  }

  /**
   * Create new job
   */
  async createJob(jobData: Omit<ICronJob, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<ICronJob> {
    try {
      this.logInfo('Creating CRON job', { name: jobData.name, userId });

      // Validate cron expression
      this.validateCronExpression(jobData.cronExpression, jobData.timezone);

      // Create job
      const job = await this.cronJobRepository.create({
        ...jobData,
        createdBy: userId
      });

      // Calculate and store next run times
      await this.calculateAndStoreNextRuns(job.id, job.cronExpression, job.timezone);

      // Create audit log
      await this.cronJobRepository.createAuditLog({
        jobId: job.id,
        action: 'create',
        performedBy: userId,
        changes: { created: job }
      });

      this.logInfo('CRON job created successfully', { jobId: job.id });
      return job;
    } catch (error) {
      this.handleServiceError(error, 'Error creating CRON job', { jobData, userId });
    }
  }

  /**
   * Update job
   */
  async updateJob(id: string, updates: Partial<ICronJob>, userId: string): Promise<ICronJob> {
    try {
      this.logInfo('Updating CRON job', { id, userId });

      // Get existing job
      const existingJob = await this.getJobById(id);

      // Validate cron expression if it's being updated
      if (updates.cronExpression) {
        this.validateCronExpression(updates.cronExpression, updates.timezone || existingJob.timezone);
      }

      // Update job
      const updatedJob = await this.cronJobRepository.update(id, updates);

      // Recalculate next runs if cron expression or timezone changed
      if (updates.cronExpression || updates.timezone) {
        await this.calculateAndStoreNextRuns(
          id,
          updates.cronExpression || existingJob.cronExpression,
          updates.timezone || existingJob.timezone
        );
      }

      // Create audit log
      await this.cronJobRepository.createAuditLog({
        jobId: id,
        action: 'update',
        performedBy: userId,
        changes: {
          before: existingJob,
          after: updatedJob
        }
      });

      this.logInfo('CRON job updated successfully', { jobId: id });
      return updatedJob;
    } catch (error) {
      this.handleServiceError(error, 'Error updating CRON job', { id, updates, userId });
    }
  }

  /**
   * Delete job
   */
  async deleteJob(id: string, userId: string): Promise<void> {
    try {
      this.logInfo('Deleting CRON job', { id, userId });

      // Get existing job for audit log
      const existingJob = await this.getJobById(id);

      // Soft delete
      await this.cronJobRepository.delete(id);

      // Create audit log
      await this.cronJobRepository.createAuditLog({
        jobId: id,
        action: 'delete',
        performedBy: userId,
        changes: { deleted: existingJob }
      });

      this.logInfo('CRON job deleted successfully', { jobId: id });
    } catch (error) {
      this.handleServiceError(error, 'Error deleting CRON job', { id, userId });
    }
  }

  /**
   * Toggle job enabled status
   */
  async toggleJob(id: string, enabled: boolean, userId: string): Promise<ICronJob> {
    try {
      this.logInfo('Toggling CRON job', { id, enabled, userId });

      const updatedJob = await this.cronJobRepository.toggleEnabled(id, enabled);

      // Create audit log
      await this.cronJobRepository.createAuditLog({
        jobId: id,
        action: enabled ? 'enable' : 'disable',
        performedBy: userId,
        changes: { enabled }
      });

      this.logInfo('CRON job toggled successfully', { jobId: id, enabled });
      return updatedJob;
    } catch (error) {
      this.handleServiceError(error, 'Error toggling CRON job', { id, enabled, userId });
    }
  }

  /**
   * Run job now (manual trigger)
   */
  async runJobNow(id: string, userId: string): Promise<{ executionId: string; status: ExecutionStatus }> {
    try {
      this.logInfo('Running CRON job now', { id, userId });

      const job = await this.getJobById(id);

      if (!job.enabled) {
        throw new AppError('Job is disabled', 400);
      }

      // Create execution record
      const executionId = uuidv4();
      const execution = await this.cronJobRepository.createExecution({
        jobId: id,
        executionId,
        triggeredBy: 'manual',
        status: 'pending',
        startTime: new Date(),
        retryCount: 0
      });

      // Create audit log
      await this.cronJobRepository.createAuditLog({
        jobId: id,
        action: 'run_now',
        performedBy: userId
      });

      // Actually execute the job using scheduler service
      const scheduler = this.schedulerService || getGlobalSchedulerInstance();
      
      if (scheduler) {
        try {
          // Execute job asynchronously (don't wait for completion)
          scheduler.executeJobManually(id, executionId).catch((error: any) => {
            logger.error('Error executing job manually', { jobId: id, executionId, error });
            // Update execution status to failed
            this.cronJobRepository.updateExecution(executionId, {
              status: 'failed',
              errorMessage: error?.message || 'Unknown error'
            }).catch((updateError: any) => {
              logger.error('Error updating execution status', { executionId, updateError });
            });
          });
          
          this.logInfo('CRON job execution triggered', { jobId: id, executionId });
          return {
            executionId,
            status: 'pending'
          };
        } catch (error: any) {
          logger.error('Error triggering job execution', { jobId: id, executionId, error });
          // Still return execution ID even if trigger fails
          return {
            executionId,
            status: 'pending'
          };
        }
      } else {
        // Fallback if scheduler service not available
        this.logInfo('CRON job execution triggered (scheduler not available)', { jobId: id, executionId });
        return {
          executionId,
          status: 'pending'
        };
      }
    } catch (error) {
      this.handleServiceError(error, 'Error running CRON job', { id, userId });
    }
  }

  /**
   * Pause job
   */
  async pauseJob(id: string, userId: string): Promise<void> {
    try {
      this.logInfo('Pausing CRON job', { id, userId });

      await this.cronJobRepository.toggleEnabled(id, false);

      // Create audit log
      await this.cronJobRepository.createAuditLog({
        jobId: id,
        action: 'pause',
        performedBy: userId
      });

      this.logInfo('CRON job paused successfully', { jobId: id });
    } catch (error) {
      this.handleServiceError(error, 'Error pausing CRON job', { id, userId });
    }
  }

  /**
   * Resume job
   */
  async resumeJob(id: string, userId: string): Promise<void> {
    try {
      this.logInfo('Resuming CRON job', { id, userId });

      await this.cronJobRepository.toggleEnabled(id, true);

      // Create audit log
      await this.cronJobRepository.createAuditLog({
        jobId: id,
        action: 'resume',
        performedBy: userId
      });

      this.logInfo('CRON job resumed successfully', { jobId: id });
    } catch (error) {
      this.handleServiceError(error, 'Error resuming CRON job', { id, userId });
    }
  }

  /**
   * Get job logs
   */
  async getJobLogs(
    id: string,
    pagination: IPaginationParams,
    filters?: { status?: ExecutionStatus; dateFrom?: Date; dateTo?: Date }
  ): Promise<IPaginatedResponse<ICronJobExecution>> {
    try {
      this.logInfo('Getting CRON job logs', { id, pagination, filters });

      // Get executions with filters
      let executions = await this.cronJobRepository.getExecutions(id, pagination);

      // Apply additional filters
      if (filters?.status) {
        executions.data = executions.data.filter(e => e.status === filters.status);
      }
      if (filters?.dateFrom) {
        executions.data = executions.data.filter(e => e.startTime >= filters.dateFrom!);
      }
      if (filters?.dateTo) {
        executions.data = executions.data.filter(e => e.startTime <= filters.dateTo!);
      }

      return executions;
    } catch (error) {
      this.handleServiceError(error, 'Error getting CRON job logs', { id, pagination, filters });
    }
  }

  /**
   * Get execution history
   */
  async getExecutionHistory(id: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobExecution>> {
    try {
      this.logInfo('Getting CRON job execution history', { id, pagination });
      return await this.cronJobRepository.getExecutions(id, pagination);
    } catch (error) {
      this.handleServiceError(error, 'Error getting execution history', { id, pagination });
    }
  }

  /**
   * Get logs for a specific execution
   */
  async getExecutionLogs(executionId: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobLog>> {
    try {
      this.logInfo('Getting execution logs', { executionId, pagination });
      return await this.cronJobRepository.getLogs(executionId, pagination);
    } catch (error) {
      this.handleServiceError(error, 'Error getting execution logs', { executionId, pagination });
    }
  }

  /**
   * Get next runs preview
   */
  async getNextRuns(id: string, count: number = 10): Promise<{ scheduledAt: Date; timezone: string }[]> {
    try {
      this.logInfo('Calculating next runs', { id, count });

      const job = await this.getJobById(id);

      const runs = this.calculateNextRuns(job.cronExpression, job.timezone, count);

      return runs.map(run => ({
        scheduledAt: run,
        timezone: job.timezone
      }));
    } catch (error) {
      this.handleServiceError(error, 'Error calculating next runs', { id, count });
    }
  }

  /**
   * Validate cron expression
   */
  private validateCronExpression(expression: string, timezone: string): void {
    try {
      cronParser.parseExpression(expression, {
        tz: timezone
      });
    } catch (error: any) {
      throw new AppError(`Invalid cron expression: ${error.message}`, 400);
    }
  }

  /**
   * Calculate next run times
   * IMPORTANT: Always calculates from current backend time (not frontend time)
   */
  calculateNextRuns(cronExpression: string, timezone: string, count: number = 10): Date[] {
    try {
      // CRITICAL: Always use current backend time (UTC) as the base
      // This ensures nextRun is always in the future, not in the past
      const now = getCurrentUTCTime(); // Backend timestamp (UTC)
      const baseTime = new Date(now.getTime() + 1000); // Add 1 second to get next occurrence
      
      logTimezoneInfo('calculateNextRuns', {
        cronExpression,
        timezone,
        currentTime: now.toISOString(),
        baseTime: baseTime.toISOString()
      });
      
      const interval = cronParser.parseExpression(cronExpression, {
        tz: timezone,
        currentDate: baseTime // Explicitly set current date to backend time
      });

      const runs: Date[] = [];
      for (let i = 0; i < count; i++) {
        runs.push(interval.next().toDate());
      }

      logger.debug('Calculated next runs', {
        cronExpression,
        timezone,
        count: runs.length,
        firstRun: runs[0]?.toISOString(),
        lastRun: runs[runs.length - 1]?.toISOString()
      });

      return runs;
    } catch (error: any) {
      logger.error('Error calculating next runs', { error, cronExpression, timezone });
      throw new AppError(`Error calculating next runs: ${error.message}`, 400);
    }
  }

  /**
   * Calculate and store next run times
   * IMPORTANT: Always calculates from current backend time (not frontend time)
   */
  private async calculateAndStoreNextRuns(jobId: string, cronExpression: string, timezone: string): Promise<void> {
    try {
      // CRITICAL: Use current backend time (UTC) to ensure nextRun is always in the future
      const now = getCurrentUTCTime(); // Backend timestamp (UTC)
      
      logTimezoneInfo('calculateAndStoreNextRuns', {
        jobId,
        cronExpression,
        timezone,
        currentTime: now.toISOString()
      });
      
      const runs = this.calculateNextRuns(cronExpression, timezone, 10);
      const nextRun = runs[0];
      
      // Validate that nextRun is in the future
      if (nextRun <= now) {
        logger.warn('Calculated nextRun is in the past, recalculating', {
          jobId,
          nextRun: nextRun.toISOString(),
          currentTime: now.toISOString(),
          differenceMs: now.getTime() - nextRun.getTime()
        });
        // Recalculate with a fresh current time
        const freshNow = getCurrentUTCTime();
        const freshRuns = this.calculateNextRuns(cronExpression, timezone, 10);
        const freshNextRun = freshRuns[0];
        logger.info('Recalculated nextRun', {
          jobId,
          originalNextRun: nextRun.toISOString(),
          newNextRun: freshNextRun.toISOString(),
          currentTime: freshNow.toISOString(),
          differenceMs: freshNextRun.getTime() - freshNow.getTime()
        });
        await this.cronJobRepository.updateSchedule(jobId, freshNextRun, freshRuns);
      } else {
        logger.debug('Storing nextRun', {
          jobId,
          nextRun: nextRun.toISOString(),
          currentTime: now.toISOString(),
          differenceMs: nextRun.getTime() - now.getTime()
        });
        await this.cronJobRepository.updateSchedule(jobId, nextRun, runs);
      }
    } catch (error) {
      logger.error('Error storing next runs', { error, jobId, cronExpression, timezone });
      // Don't throw - this is not critical
    }
  }
}

