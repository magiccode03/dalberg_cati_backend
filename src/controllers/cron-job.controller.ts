/**
 * CRON Job Controller
 * Handles CRON job management API endpoints
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { CronJobService } from '@/services/cron-job.service';
import {
  CreateCronJobDto,
  UpdateCronJobDto,
  ToggleCronJobDto,
  ListCronJobsQueryDto,
  GetJobLogsQueryDto,
  GetExecutionHistoryQueryDto,
  GetNextRunsQueryDto,
  CronJobResponseDto,
  CronJobDetailResponseDto,
  ExecutionResponseDto,
  ExecutionHistoryResponseDto,
  NextRunResponseDto,
  ListCronJobsResponseDto,
  GetJobLogsResponseDto,
  GetExecutionHistoryResponseDto,
  GetNextRunsResponseDto,
  RunJobNowResponseDto,
  GetExecutionLogsResponseDto
} from '@/dto/cron-job.dto';
import { ExecutionStatus } from '@/interfaces/cron-job.interfaces';

/**
 * CRON Job Controller
 */
export class CronJobController {
  private cronJobService: CronJobService;

  constructor(cronJobService?: CronJobService) {
    this.cronJobService = cronJobService || new CronJobService();
  }

  /**
   * @swagger
   * /api/cron-jobs:
   *   get:
   *     summary: List CRON jobs
   *     description: Get paginated list of CRON jobs with optional filters
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 20
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [enabled, disabled, running, failed]
   *       - in: query
   *         name: type
   *         schema:
   *           type: string
   *           enum: [script, api, queue, database, command]
   *     responses:
   *       200:
   *         description: Jobs retrieved successfully
   */
  public listJobs = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query as unknown as ListCronJobsQueryDto;
      const filters = {
        search: query.search,
        status: query.status as any,
        type: query.type as any
      };
      const pagination = {
        page: query.page || 1,
        limit: query.limit || 20
      };

      const result = await this.cronJobService.listJobs(filters, pagination);

      const response: ListCronJobsResponseDto = {
        data: result.data.map(this.mapJobToResponse),
        pagination: result.pagination
      };

      return ResponseHelper.success(res, response, 'Jobs retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}:
   *   get:
   *     summary: Get job details
   *     description: Get detailed information about a specific CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Job retrieved successfully
   *       404:
   *         description: Job not found
   */
  public getJobById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const job = await this.cronJobService.getJobById(id);

      const response: CronJobDetailResponseDto = this.mapJobToResponse(job);
      return ResponseHelper.success(res, response, 'Job retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs:
   *   post:
   *     summary: Create new CRON job
   *     description: Create a new scheduled CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateCronJob'
   *     responses:
   *       201:
   *         description: Job created successfully
   *       400:
   *         description: Validation error
   */
  public createJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const jobData = req.body as CreateCronJobDto;
      const userId = req.user?.id?.toString() || req.user?.unique_id || 'system';

      const job = await this.cronJobService.createJob(
        {
          name: jobData.name,
          description: jobData.description,
          jobType: jobData.jobType,
          cronExpression: jobData.cronExpression,
          timezone: jobData.timezone || 'Asia/Kolkata',
          enabled: jobData.enabled !== undefined ? jobData.enabled : true,
          startDate: jobData.startDate ? new Date(jobData.startDate) : null,
          endDate: jobData.endDate ? new Date(jobData.endDate) : null,
          config: jobData.config,
          retryConfig: jobData.retryConfig,
          notificationConfig: jobData.notificationConfig
        },
        userId
      );

      const response: CronJobDetailResponseDto = this.mapJobToResponse(job);
      return ResponseHelper.success(res, response, 'Job created successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}:
   *   put:
   *     summary: Update CRON job
   *     description: Update an existing CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UpdateCronJob'
   *     responses:
   *       200:
   *         description: Job updated successfully
   *       404:
   *         description: Job not found
   */
  public updateJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const updates = req.body as UpdateCronJobDto;
      const userId = req.user?.id?.toString() || req.user?.unique_id || 'system';

      const updateData: any = {};
      if (updates.name !== undefined) updateData.name = updates.name;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.jobType !== undefined) updateData.jobType = updates.jobType;
      if (updates.cronExpression !== undefined) updateData.cronExpression = updates.cronExpression;
      if (updates.timezone !== undefined) updateData.timezone = updates.timezone;
      if (updates.enabled !== undefined) updateData.enabled = updates.enabled;
      if (updates.startDate !== undefined) updateData.startDate = updates.startDate ? new Date(updates.startDate) : null;
      if (updates.endDate !== undefined) updateData.endDate = updates.endDate ? new Date(updates.endDate) : null;
      if (updates.config !== undefined) updateData.config = updates.config;
      if (updates.retryConfig !== undefined) updateData.retryConfig = updates.retryConfig;
      if (updates.notificationConfig !== undefined) updateData.notificationConfig = updates.notificationConfig;

      const job = await this.cronJobService.updateJob(id, updateData, userId);

      const response: CronJobDetailResponseDto = this.mapJobToResponse(job);
      return ResponseHelper.success(res, response, 'Job updated successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}:
   *   delete:
   *     summary: Delete CRON job
   *     description: Soft delete a CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Job deleted successfully
   *       404:
   *         description: Job not found
   */
  public deleteJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id?.toString() || req.user?.unique_id || 'system';

      await this.cronJobService.deleteJob(id, userId);
      return ResponseHelper.success(res, null, 'Job deleted successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}/toggle:
   *   patch:
   *     summary: Toggle job enabled status
   *     description: Enable or disable a CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - enabled
   *             properties:
   *               enabled:
   *                 type: boolean
   *     responses:
   *       200:
   *         description: Job toggled successfully
   */
  public toggleJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { enabled } = req.body as ToggleCronJobDto;
      const userId = req.user?.id?.toString() || req.user?.unique_id || 'system';

      const job = await this.cronJobService.toggleJob(id, enabled, userId);

      const response: CronJobDetailResponseDto = this.mapJobToResponse(job);
      return ResponseHelper.success(res, response, 'Job toggled successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}/run-now:
   *   post:
   *     summary: Run job now
   *     description: Manually trigger a CRON job execution
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Job execution triggered
   */
  public runJobNow = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id?.toString() || req.user?.unique_id || 'system';

      const result = await this.cronJobService.runJobNow(id, userId);

      const response: RunJobNowResponseDto = {
        executionId: result.executionId,
        status: result.status,
        estimatedStartTime: new Date().toISOString()
      };

      return ResponseHelper.success(res, response, 'Job execution triggered');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}/pause:
   *   post:
   *     summary: Pause job
   *     description: Pause a CRON job (disable it)
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Job paused successfully
   */
  public pauseJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id?.toString() || req.user?.unique_id || 'system';

      await this.cronJobService.pauseJob(id, userId);
      return ResponseHelper.success(res, null, 'Job paused successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}/resume:
   *   post:
   *     summary: Resume job
   *     description: Resume a paused CRON job (enable it)
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Job resumed successfully
   */
  public resumeJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id?.toString() || req.user?.unique_id || 'system';

      await this.cronJobService.resumeJob(id, userId);
      return ResponseHelper.success(res, null, 'Job resumed successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}/logs:
   *   get:
   *     summary: Get job logs
   *     description: Get execution logs for a CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 20
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [pending, running, success, failed, skipped, timeout]
   *       - in: query
   *         name: dateFrom
   *         schema:
   *           type: string
   *           format: date-time
   *       - in: query
   *         name: dateTo
   *         schema:
   *           type: string
   *           format: date-time
   *     responses:
   *       200:
   *         description: Logs retrieved successfully
   */
  public getJobLogs = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const query = req.query as unknown as GetJobLogsQueryDto;
      const pagination = {
        page: query.page || 1,
        limit: query.limit || 20
      };

      const filters: any = {};
      if (query.status) filters.status = query.status as ExecutionStatus;
      if (query.dateFrom) filters.dateFrom = new Date(query.dateFrom);
      if (query.dateTo) filters.dateTo = new Date(query.dateTo);

      const result = await this.cronJobService.getJobLogs(id, pagination, filters);

      // Get logs for each execution
      const executionsWithLogs = await Promise.all(
        result.data.map(async (execution) => {
          try {
            const logsResult = await this.cronJobService.getExecutionLogs(execution.executionId, { page: 1, limit: 50 });
            return {
              ...this.mapExecutionToResponse(execution),
              logs: logsResult.data.map(log => ({
                id: log.id,
                logType: log.logType,
                logLevel: log.logLevel,
                message: log.message,
                metadata: log.metadata,
                createdAt: log.createdAt.toISOString()
              }))
            };
          } catch (error) {
            // If logs can't be fetched, return execution without logs
            return {
              ...this.mapExecutionToResponse(execution),
              logs: []
            };
          }
        })
      );

      const response: GetJobLogsResponseDto = {
        data: executionsWithLogs as any,
        pagination: result.pagination
      };

      return ResponseHelper.success(res, response, 'Logs retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}/history:
   *   get:
   *     summary: Get execution history
   *     description: Get execution history for a CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 20
   *     responses:
   *       200:
   *         description: History retrieved successfully
   */
  public getExecutionHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const query = req.query as unknown as GetExecutionHistoryQueryDto;
      const pagination = {
        page: query.page || 1,
        limit: query.limit || 20
      };

      const result = await this.cronJobService.getExecutionHistory(id, pagination);

      const response: GetExecutionHistoryResponseDto = {
        data: result.data.map(this.mapExecutionHistoryToResponse),
        pagination: result.pagination
      };

      return ResponseHelper.success(res, response, 'History retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/{id}/next-runs:
   *   get:
   *     summary: Get next runs preview
   *     description: Calculate and return next scheduled run times for a CRON job
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: count
   *         schema:
   *           type: integer
   *           default: 10
   *           minimum: 1
   *           maximum: 50
   *     responses:
   *       200:
   *         description: Next runs calculated successfully
   */
  public getNextRuns = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const query = req.query as unknown as GetNextRunsQueryDto;
      const count = query.count || 10;

      const result = await this.cronJobService.getNextRuns(id, count);

      const response: GetNextRunsResponseDto = {
        runs: result.map(run => ({
          scheduledAt: run.scheduledAt.toISOString(),
          timezone: run.timezone
        }))
      };

      return ResponseHelper.success(res, response, 'Next runs calculated successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/cron-jobs/executions/{executionId}/logs:
   *   get:
   *     summary: Get logs for a specific execution
   *     description: Get detailed logs (from cronLogger) for a specific execution
   *     tags: [CRON Jobs]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: executionId
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 100
   *     responses:
   *       200:
   *         description: Logs retrieved successfully
   */
  public getExecutionLogs = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { executionId } = req.params;
      const query = req.query as unknown as GetExecutionHistoryQueryDto;
      const pagination = {
        page: query.page || 1,
        limit: query.limit || 100
      };

      const result = await this.cronJobService.getExecutionLogs(executionId, pagination);

      const response: GetExecutionLogsResponseDto = {
        data: result.data.map(log => ({
          id: log.id,
          logType: log.logType,
          logLevel: log.logLevel,
          message: log.message,
          metadata: log.metadata,
          createdAt: log.createdAt.toISOString()
        })),
        pagination: result.pagination
      };

      return ResponseHelper.success(res, response, 'Execution logs retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * Map job to response DTO
   */
  private mapJobToResponse(job: any): CronJobResponseDto {
    return {
      id: job.id,
      name: job.name,
      description: job.description,
      jobType: job.jobType,
      cronExpression: job.cronExpression,
      timezone: job.timezone,
      enabled: job.enabled,
      startDate: job.startDate ? job.startDate.toISOString() : null,
      endDate: job.endDate ? job.endDate.toISOString() : null,
      nextRun: job.nextRun ? job.nextRun.toISOString() : null,
      lastRun: job.lastRun ? job.lastRun.toISOString() : null,
      lastRunStatus: job.lastRunStatus,
      executionCount: job.executionCount,
      failureCount: job.failureCount,
      averageDuration: job.averageDuration,
      config: job.config,
      retryConfig: job.retryConfig,
      notificationConfig: job.notificationConfig,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
      createdBy: job.createdBy
    };
  }

  /**
   * Map execution to response DTO
   */
  private mapExecutionToResponse(execution: any): ExecutionResponseDto {
    return {
      id: execution.id,
      executionId: execution.executionId,
      startTime: execution.startTime.toISOString(),
      endTime: execution.endTime ? execution.endTime.toISOString() : null,
      duration: execution.durationMs,
      status: execution.status,
      triggeredBy: execution.triggeredBy,
      error: execution.errorMessage || null
    };
  }

  /**
   * Map execution history to response DTO
   */
  private mapExecutionHistoryToResponse(execution: any): ExecutionHistoryResponseDto {
    return {
      id: execution.id,
      executionId: execution.executionId,
      startTime: execution.startTime.toISOString(),
      endTime: execution.endTime ? execution.endTime.toISOString() : null,
      duration: execution.durationMs || 0,
      status: execution.status,
      triggeredBy: execution.triggeredBy
    };
  }
}

