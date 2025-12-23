/**
 * CRON Job Repository
 * Data access layer for CRON job management operations
 */

import { BaseRepository } from './base.repository';
import { logger } from '@/utils/logger';
import { executeQuery, executeQueryOne, executeInsert, executeUpdate, executeDelete } from '@/database/mysql';
import {
  ICronJobRepository,
  ICronJob,
  ICronJobExecution,
  ICronJobLog,
  ICronJobSchedule,
  ICronJobAuditLog,
  ICronJobFilters,
  IPaginationParams,
  IPaginatedResponse,
  ExecutionStatus,
  TriggeredBy,
  LogType,
  LogLevel,
  AuditAction
} from '@/interfaces/cron-job.interfaces';
import { v4 as uuidv4 } from 'uuid';

const DB_NAME = 'cv_fullstack_main';

export class CronJobRepository extends BaseRepository implements ICronJobRepository {
  /**
   * Find all jobs with filters and pagination
   */
  async findAll(filters: ICronJobFilters, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJob>> {
    try {
      const { page, limit } = pagination;
      const offset = (page - 1) * limit;

      // Build WHERE clause
      const whereConditions: string[] = ['deleted_at IS NULL'];
      const params: any[] = [];

      if (filters.search) {
        whereConditions.push('(name LIKE ? OR description LIKE ?)');
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm);
      }

      if (filters.status === 'enabled') {
        whereConditions.push('enabled = TRUE');
      } else if (filters.status === 'disabled') {
        whereConditions.push('enabled = FALSE');
      }

      if (filters.type) {
        whereConditions.push('job_type = ?');
        params.push(filters.type);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total count
      const countQuery = `SELECT COUNT(*) as total FROM ${DB_NAME}.cron_jobs ${whereClause}`;
      const countResult = await executeQueryOne<{ total: number }>(countQuery, params);
      const total = countResult?.total || 0;

      // Get jobs with pagination
      const jobsQuery = `
        SELECT 
          cj.*,
          cjs.next_run_at,
          (SELECT MAX(start_time) FROM ${DB_NAME}.cron_job_executions WHERE job_id = cj.id) as last_run,
          (SELECT status FROM ${DB_NAME}.cron_job_executions 
           WHERE job_id = cj.id 
           ORDER BY start_time DESC LIMIT 1) as last_run_status
        FROM ${DB_NAME}.cron_jobs cj
        LEFT JOIN ${DB_NAME}.cron_job_schedules cjs ON cj.id = cjs.job_id
        ${whereClause}
        ORDER BY cj.created_at DESC
        LIMIT ? OFFSET ?
      `;

      const jobs = await executeQuery<any>(jobsQuery, [...params, limit, offset]);

      // Get statistics for each job
      const jobsWithStats = await Promise.all(
        jobs.map(async (job: any) => {
          const stats = await this.getJobStatistics(job.id);
          return {
            ...this.mapJobFromDB(job),
            ...stats
          };
        })
      );

      return {
        data: jobsWithStats,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      this.logError('Error finding all jobs', { error, filters, pagination });
      throw error;
    }
  }

  /**
   * Find job by ID
   */
  async findById(id: string): Promise<ICronJob | null> {
    try {
      const job = await executeQueryOne<any>(`
        SELECT 
          cj.*,
          cjs.next_run_at
        FROM ${DB_NAME}.cron_jobs cj
        LEFT JOIN ${DB_NAME}.cron_job_schedules cjs ON cj.id = cjs.job_id
        WHERE cj.id = ? AND cj.deleted_at IS NULL
      `, [id]);

      if (!job) {
        return null;
      }

      const stats = await this.getJobStatistics(id);
      return {
        ...this.mapJobFromDB(job),
        ...stats
      };
    } catch (error) {
      this.logError('Error finding job by ID', { error, id });
      throw error;
    }
  }

  /**
   * Create new job
   */
  async create(job: Omit<ICronJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<ICronJob> {
    try {
      const id = uuidv4();
      // CRITICAL: Use UTC_TIMESTAMP() to ensure created_at/updated_at are in UTC
      // MySQL's CURRENT_TIMESTAMP uses database server timezone, not connection timezone
      const result = await executeInsert(`
        INSERT INTO ${DB_NAME}.cron_jobs (
          id, name, description, job_type, cron_expression, timezone, enabled,
          start_date, end_date, config, retry_config, notification_config, created_by,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
      `, [
        id,
        job.name,
        job.description || null,
        job.jobType,
        job.cronExpression,
        job.timezone,
        job.enabled,
        job.startDate || null,
        job.endDate || null,
        JSON.stringify(job.config),
        job.retryConfig ? JSON.stringify(job.retryConfig) : null,
        job.notificationConfig ? JSON.stringify(job.notificationConfig) : null,
        job.createdBy
      ]);

      const createdJob = await this.findById(id);
      if (!createdJob) {
        throw new Error('Failed to retrieve created job');
      }

      return createdJob;
    } catch (error) {
      this.logError('Error creating job', { error, job });
      throw error;
    }
  }

  /**
   * Update job
   */
  async update(id: string, updates: Partial<ICronJob>): Promise<ICronJob> {
    try {
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (updates.name !== undefined) {
        updateFields.push('name = ?');
        updateValues.push(updates.name);
      }
      if (updates.description !== undefined) {
        updateFields.push('description = ?');
        updateValues.push(updates.description || null);
      }
      if (updates.jobType !== undefined) {
        updateFields.push('job_type = ?');
        updateValues.push(updates.jobType);
      }
      if (updates.cronExpression !== undefined) {
        updateFields.push('cron_expression = ?');
        updateValues.push(updates.cronExpression);
      }
      if (updates.timezone !== undefined) {
        updateFields.push('timezone = ?');
        updateValues.push(updates.timezone);
      }
      if (updates.enabled !== undefined) {
        updateFields.push('enabled = ?');
        updateValues.push(updates.enabled);
      }
      if (updates.startDate !== undefined) {
        updateFields.push('start_date = ?');
        updateValues.push(updates.startDate || null);
      }
      if (updates.endDate !== undefined) {
        updateFields.push('end_date = ?');
        updateValues.push(updates.endDate || null);
      }
      if (updates.config !== undefined) {
        updateFields.push('config = ?');
        updateValues.push(JSON.stringify(updates.config));
      }
      if (updates.retryConfig !== undefined) {
        updateFields.push('retry_config = ?');
        updateValues.push(updates.retryConfig ? JSON.stringify(updates.retryConfig) : null);
      }
      if (updates.notificationConfig !== undefined) {
        updateFields.push('notification_config = ?');
        updateValues.push(updates.notificationConfig ? JSON.stringify(updates.notificationConfig) : null);
      }

      if (updateFields.length === 0) {
        throw new Error('No fields to update');
      }

      // CRITICAL: Use UTC_TIMESTAMP() instead of NOW() to ensure UTC timezone
      updateFields.push('updated_at = UTC_TIMESTAMP()');
      updateValues.push(id);

      await executeUpdate(`
        UPDATE ${DB_NAME}.cron_jobs 
        SET ${updateFields.join(', ')}
        WHERE id = ? AND deleted_at IS NULL
      `, updateValues);

      const updatedJob = await this.findById(id);
      if (!updatedJob) {
        throw new Error('Failed to retrieve updated job');
      }

      return updatedJob;
    } catch (error) {
      this.logError('Error updating job', { error, id, updates });
      throw error;
    }
  }

  /**
   * Delete job (soft delete)
   */
  async delete(id: string): Promise<void> {
    try {
      await executeUpdate(`
        UPDATE ${DB_NAME}.cron_jobs 
        SET deleted_at = UTC_TIMESTAMP() 
        WHERE id = ? AND deleted_at IS NULL
      `, [id]);
    } catch (error) {
      this.logError('Error deleting job', { error, id });
      throw error;
    }
  }

  /**
   * Toggle job enabled status
   */
  async toggleEnabled(id: string, enabled: boolean): Promise<ICronJob> {
    try {
      await executeUpdate(`
        UPDATE ${DB_NAME}.cron_jobs 
        SET enabled = ?, updated_at = UTC_TIMESTAMP() 
        WHERE id = ? AND deleted_at IS NULL
      `, [enabled, id]);

      const updatedJob = await this.findById(id);
      if (!updatedJob) {
        throw new Error('Failed to retrieve updated job');
      }

      return updatedJob;
    } catch (error) {
      this.logError('Error toggling job', { error, id, enabled });
      throw error;
    }
  }

  /**
   * Create execution record
   */
  async createExecution(execution: Omit<ICronJobExecution, 'id' | 'createdAt'>): Promise<ICronJobExecution> {
    try {
      const id = uuidv4();
      // CRITICAL: Set created_at explicitly to start_time to ensure timestamps are consistent
      // This prevents created_at from being set to a later time than start_time
      await executeInsert(`
        INSERT INTO ${DB_NAME}.cron_job_executions (
          id, job_id, execution_id, triggered_by, status, start_time, next_run_at, retry_count, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        id,
        execution.jobId,
        execution.executionId,
        execution.triggeredBy,
        execution.status,
        execution.startTime,
        execution.nextRunAt || null,
        execution.retryCount || 0,
        execution.startTime // Set created_at to start_time for consistency
      ]);

      const createdExecution = await this.getExecutionById(execution.executionId);
      if (!createdExecution) {
        throw new Error('Failed to retrieve created execution');
      }

      return createdExecution;
    } catch (error) {
      this.logError('Error creating execution', { error, execution });
      throw error;
    }
  }

  /**
   * Update execution record
   */
  async updateExecution(executionId: string, updates: Partial<ICronJobExecution>): Promise<ICronJobExecution> {
    try {
      // Note: We don't validate end_time vs start_time here because:
      // 1. MySQL TIMESTAMP stores only seconds (not milliseconds), causing rounding
      // 2. start_time might be rounded up (e.g., 53.872 -> 54.000)
      // 3. end_time has millisecond precision, so it can appear before rounded start_time
      // The duration_ms field accurately tracks the actual execution time
      // If validation is needed, it should use the original startTime from execution context, not from DB

      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (updates.status !== undefined) {
        updateFields.push('status = ?');
        updateValues.push(updates.status);
      }
      if (updates.endTime !== undefined) {
        updateFields.push('end_time = ?');
        updateValues.push(updates.endTime || null);
      }
      if (updates.durationMs !== undefined) {
        updateFields.push('duration_ms = ?');
        updateValues.push(updates.durationMs || null);
      }
      if (updates.errorMessage !== undefined) {
        updateFields.push('error_message = ?');
        updateValues.push(updates.errorMessage || null);
      }
      if (updates.retryCount !== undefined) {
        updateFields.push('retry_count = ?');
        updateValues.push(updates.retryCount);
      }
      if (updates.nextRunAt !== undefined) {
        updateFields.push('next_run_at = ?');
        updateValues.push(updates.nextRunAt || null);
      }

      if (updateFields.length === 0) {
        throw new Error('No fields to update');
      }

      updateValues.push(executionId);

      await executeUpdate(`
        UPDATE ${DB_NAME}.cron_job_executions 
        SET ${updateFields.join(', ')}
        WHERE execution_id = ?
      `, updateValues);

      const updatedExecution = await this.getExecutionById(executionId);
      if (!updatedExecution) {
        throw new Error('Failed to retrieve updated execution');
      }

      return updatedExecution;
    } catch (error) {
      this.logError('Error updating execution', { error, executionId, updates });
      throw error;
    }
  }

  /**
   * Get executions for a job
   */
  async getExecutions(jobId: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobExecution>> {
    try {
      const { page, limit } = pagination;
      const offset = (page - 1) * limit;

      const countQuery = `SELECT COUNT(*) as total FROM ${DB_NAME}.cron_job_executions WHERE job_id = ?`;
      const countResult = await executeQueryOne<{ total: number }>(countQuery, [jobId]);
      const total = countResult?.total || 0;

      const executions = await executeQuery<any>(`
        SELECT * FROM ${DB_NAME}.cron_job_executions
        WHERE job_id = ?
        ORDER BY start_time DESC
        LIMIT ? OFFSET ?
      `, [jobId, limit, offset]);

      return {
        data: executions.map(this.mapExecutionFromDB),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      this.logError('Error getting executions', { error, jobId, pagination });
      throw error;
    }
  }

  /**
   * Get execution by execution ID
   */
  async getExecutionById(executionId: string): Promise<ICronJobExecution | null> {
    try {
      const execution = await executeQueryOne<any>(`
        SELECT * FROM ${DB_NAME}.cron_job_executions
        WHERE execution_id = ?
      `, [executionId]);

      return execution ? this.mapExecutionFromDB(execution) : null;
    } catch (error) {
      this.logError('Error getting execution by ID', { error, executionId });
      throw error;
    }
  }

  /**
   * Create log entry
   */
  async createLog(log: Omit<ICronJobLog, 'id' | 'createdAt'>): Promise<ICronJobLog> {
    try {
      const id = uuidv4();
      await executeInsert(`
        INSERT INTO ${DB_NAME}.cron_job_logs (
          id, execution_id, job_id, log_type, log_level, message, metadata
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        id,
        log.executionId,
        log.jobId,
        log.logType,
        log.logLevel,
        log.message,
        log.metadata ? JSON.stringify(log.metadata) : null
      ]);

      const createdLog = await executeQueryOne<any>(`
        SELECT * FROM ${DB_NAME}.cron_job_logs WHERE id = ?
      `, [id]);

      return this.mapLogFromDB(createdLog);
    } catch (error) {
      this.logError('Error creating log', { error, log });
      throw error;
    }
  }

  /**
   * Get logs for an execution
   */
  async getLogs(executionId: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobLog>> {
    try {
      const { page, limit } = pagination;
      const offset = (page - 1) * limit;

      const countQuery = `SELECT COUNT(*) as total FROM ${DB_NAME}.cron_job_logs WHERE execution_id = ?`;
      const countResult = await executeQueryOne<{ total: number }>(countQuery, [executionId]);
      const total = countResult?.total || 0;

      const logs = await executeQuery<any>(`
        SELECT * FROM ${DB_NAME}.cron_job_logs
        WHERE execution_id = ?
        ORDER BY created_at ASC
        LIMIT ? OFFSET ?
      `, [executionId, limit, offset]);

      return {
        data: logs.map(this.mapLogFromDB),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      this.logError('Error getting logs', { error, executionId, pagination });
      throw error;
    }
  }

  /**
   * Get schedule for a job
   */
  async getSchedule(jobId: string): Promise<ICronJobSchedule | null> {
    try {
      const schedule = await executeQueryOne<any>(`
        SELECT 
          id,
          job_id,
          next_run_at,
          calculated_runs,
          last_calculated_at
        FROM ${DB_NAME}.cron_job_schedules 
        WHERE job_id = ?
      `, [jobId]);

      if (!schedule) {
        return null;
      }

      // Safely parse calculated_runs JSON
      let calculatedRuns: Date[] = [];
      if (schedule.calculated_runs) {
        try {
          // Handle both string and already-parsed JSON
          const parsed = typeof schedule.calculated_runs === 'string' 
            ? JSON.parse(schedule.calculated_runs) 
            : schedule.calculated_runs;
          
          if (Array.isArray(parsed)) {
            calculatedRuns = parsed.map((d: string) => new Date(d));
          }
        } catch (parseError) {
          logger.warn('Error parsing calculated_runs JSON, using empty array', {
            jobId,
            calculated_runs: schedule.calculated_runs,
            error: parseError instanceof Error ? parseError.message : 'Unknown error'
          });
          calculatedRuns = [];
        }
      }

      return {
        id: schedule.id,
        jobId: schedule.job_id,
        nextRunAt: schedule.next_run_at ? new Date(schedule.next_run_at) : null,
        calculatedRuns,
        lastCalculatedAt: schedule.last_calculated_at ? new Date(schedule.last_calculated_at) : null
      };
    } catch (error) {
      this.logError('Error getting schedule', { error, jobId });
      throw error;
    }
  }

  /**
   * Update schedule
   */
  async updateSchedule(jobId: string, nextRunAt: Date, calculatedRuns?: Date[]): Promise<void> {
    try {
      const existing = await executeQueryOne<any>(`
        SELECT id FROM ${DB_NAME}.cron_job_schedules WHERE job_id = ?
      `, [jobId]);

      if (existing) {
        await executeUpdate(`
          UPDATE ${DB_NAME}.cron_job_schedules 
          SET next_run_at = ?, last_calculated_at = UTC_TIMESTAMP(), calculated_runs = ?
          WHERE job_id = ?
        `, [
          nextRunAt,
          calculatedRuns ? JSON.stringify(calculatedRuns.map(d => d.toISOString())) : null,
          jobId
        ]);
      } else {
        const id = uuidv4();
        await executeInsert(`
          INSERT INTO ${DB_NAME}.cron_job_schedules (
            id, job_id, next_run_at, calculated_runs
          ) VALUES (?, ?, ?, ?)
        `, [
          id,
          jobId,
          nextRunAt,
          calculatedRuns ? JSON.stringify(calculatedRuns.map(d => d.toISOString())) : null
        ]);
      }
    } catch (error) {
      this.logError('Error updating schedule', { error, jobId, nextRunAt });
      throw error;
    }
  }

  /**
   * Get jobs due to run with atomic locking
   * Uses database-level locking to prevent duplicate executions across instances
   */
  async getDueJobs(): Promise<ICronJob[]> {
    try {
      // CRITICAL: Atomic claim using UPDATE with WHERE locked_at IS NULL
      // This ensures only ONE instance can claim a job, even in multi-node deployments
      // First, atomically lock the jobs that are due
      // CRITICAL: Only lock jobs where next_run_at is in the past (due to run)
      // The IS NOT NULL check ensures we don't lock jobs without schedules
      const updateResult = await executeUpdate(`
        UPDATE ${DB_NAME}.cron_jobs cj
        INNER JOIN ${DB_NAME}.cron_job_schedules cjs ON cj.id = cjs.job_id
        SET cj.locked_at = UTC_TIMESTAMP()
        WHERE cj.enabled = TRUE 
          AND cj.deleted_at IS NULL
          AND cj.locked_at IS NULL
          AND cjs.next_run_at IS NOT NULL
          AND cjs.next_run_at <= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 SECOND)
          AND (cj.start_date IS NULL OR cj.start_date <= UTC_TIMESTAMP())
          AND (cj.end_date IS NULL OR cj.end_date >= UTC_TIMESTAMP())
      `);

      // Also handle jobs without schedules (next_run_at IS NULL)
      const updateResultNoSchedule = await executeUpdate(`
        UPDATE ${DB_NAME}.cron_jobs cj
        LEFT JOIN ${DB_NAME}.cron_job_schedules cjs ON cj.id = cjs.job_id
        SET cj.locked_at = UTC_TIMESTAMP()
        WHERE cj.enabled = TRUE 
          AND cj.deleted_at IS NULL
          AND cj.locked_at IS NULL
          AND cjs.job_id IS NULL
          AND (cj.start_date IS NULL OR cj.start_date <= UTC_TIMESTAMP())
          AND (cj.end_date IS NULL OR cj.end_date >= UTC_TIMESTAMP())
      `);

      // If no rows were updated, no jobs are due
      if ((!updateResult || updateResult.affectedRows === 0) && (!updateResultNoSchedule || updateResultNoSchedule.affectedRows === 0)) {
        return [];
      }

      // Now SELECT the jobs we just locked (within the last minute)
      // CRITICAL: Don't re-check next_run_at here - the UPDATE query already filtered for due jobs
      // We only want jobs that were just locked (within last 10 seconds to account for poll interval)
      const jobs = await executeQuery<any>(`
        SELECT 
          cj.*,
          cjs.next_run_at
        FROM ${DB_NAME}.cron_jobs cj
        LEFT JOIN ${DB_NAME}.cron_job_schedules cjs ON cj.id = cjs.job_id
        WHERE cj.enabled = TRUE 
          AND cj.deleted_at IS NULL
          AND cj.locked_at IS NOT NULL
          AND cj.locked_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 SECOND)
          AND (cj.start_date IS NULL OR cj.start_date <= UTC_TIMESTAMP())
          AND (cj.end_date IS NULL OR cj.end_date >= UTC_TIMESTAMP())
      `);

      return jobs.map(this.mapJobFromDB);
    } catch (error) {
      this.logError('Error getting due jobs', { error });
      throw error;
    }
  }

  /**
   * Unlock a job after execution completes
   */
  async unlockJob(jobId: string): Promise<void> {
    try {
      await executeUpdate(`
        UPDATE ${DB_NAME}.cron_jobs
        SET locked_at = NULL
        WHERE id = ?
      `, [jobId]);
    } catch (error) {
      this.logError('Error unlocking job', { error, jobId });
      // Don't throw - unlocking failure shouldn't break execution flow
    }
  }

  /**
   * Create audit log
   */
  async createAuditLog(audit: Omit<ICronJobAuditLog, 'id' | 'createdAt'>): Promise<void> {
    try {
      const id = uuidv4();
      await executeInsert(`
        INSERT INTO ${DB_NAME}.cron_job_audit_logs (
          id, job_id, action, performed_by, changes, ip_address, user_agent
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        id,
        audit.jobId,
        audit.action,
        audit.performedBy,
        audit.changes ? JSON.stringify(audit.changes) : null,
        audit.ipAddress || null,
        audit.userAgent || null
      ]);
    } catch (error) {
      this.logError('Error creating audit log', { error, audit });
      throw error;
    }
  }

  /**
   * Get job statistics
   */
  async getJobStatistics(jobId: string): Promise<{
    executionCount: number;
    failureCount: number;
    averageDuration: number;
    lastRun?: Date | null;
    lastRunStatus?: ExecutionStatus | null;
  }> {
    try {
      const stats = await executeQueryOne<any>(`
        SELECT 
          COUNT(*) as execution_count,
          SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failure_count,
          AVG(duration_ms) as average_duration,
          MAX(start_time) as last_run,
          (SELECT status FROM ${DB_NAME}.cron_job_executions 
           WHERE job_id = ? 
           ORDER BY start_time DESC LIMIT 1) as last_run_status
        FROM ${DB_NAME}.cron_job_executions
        WHERE job_id = ?
      `, [jobId, jobId]);

      return {
        executionCount: stats?.execution_count || 0,
        failureCount: stats?.failure_count || 0,
        averageDuration: Math.round(stats?.average_duration || 0),
        lastRun: stats?.last_run ? new Date(stats.last_run) : null,
        lastRunStatus: stats?.last_run_status || null
      };
    } catch (error) {
      this.logError('Error getting job statistics', { error, jobId });
      return {
        executionCount: 0,
        failureCount: 0,
        averageDuration: 0,
        lastRun: null,
        lastRunStatus: null
      };
    }
  }

  /**
   * Map database row to ICronJob
   */
  private mapJobFromDB(row: any): ICronJob {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      jobType: row.job_type,
      cronExpression: row.cron_expression,
      timezone: row.timezone,
      enabled: Boolean(row.enabled),
      startDate: row.start_date ? new Date(row.start_date) : null,
      endDate: row.end_date ? new Date(row.end_date) : null,
      config: typeof row.config === 'string' ? JSON.parse(row.config) : row.config,
      retryConfig: row.retry_config ? (typeof row.retry_config === 'string' ? JSON.parse(row.retry_config) : row.retry_config) : undefined,
      notificationConfig: row.notification_config ? (typeof row.notification_config === 'string' ? JSON.parse(row.notification_config) : row.notification_config) : undefined,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      deletedAt: row.deleted_at ? new Date(row.deleted_at) : null,
      nextRun: row.next_run_at ? new Date(row.next_run_at) : null,
      lastRun: row.last_run ? new Date(row.last_run) : null,
      lastRunStatus: row.last_run_status || null
    };
  }

  /**
   * Map database row to ICronJobExecution
   */
  private mapExecutionFromDB(row: any): ICronJobExecution {
    return {
      id: row.id,
      jobId: row.job_id,
      executionId: row.execution_id,
      triggeredBy: row.triggered_by,
      status: row.status,
      startTime: new Date(row.start_time),
      endTime: row.end_time ? new Date(row.end_time) : null,
      durationMs: row.duration_ms || null,
      nextRunAt: row.next_run_at ? new Date(row.next_run_at) : null,
      errorMessage: row.error_message || null,
      retryCount: row.retry_count || 0,
      createdAt: new Date(row.created_at)
    };
  }

  /**
   * Map database row to ICronJobLog
   */
  private mapLogFromDB(row: any): ICronJobLog {
    return {
      id: row.id,
      executionId: row.execution_id,
      jobId: row.job_id,
      logType: row.log_type,
      logLevel: row.log_level,
      message: row.message,
      metadata: row.metadata ? (typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata) : undefined,
      createdAt: new Date(row.created_at)
    };
  }
}

