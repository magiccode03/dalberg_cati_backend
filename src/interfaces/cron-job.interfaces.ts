/**
 * CRON Job Manager Interfaces
 * Defines contracts for CRON job management services
 */

export type JobType = 'script' | 'api' | 'queue' | 'database' | 'command';
export type ExecutionStatus = 'pending' | 'running' | 'success' | 'failed' | 'skipped' | 'timeout';
export type TriggeredBy = 'scheduled' | 'manual' | 'retry';
export type LogType = 'stdout' | 'stderr' | 'api_response' | 'sql_result' | 'error';
export type LogLevel = 'info' | 'warning' | 'error' | 'debug';
export type AuditAction = 'create' | 'update' | 'delete' | 'enable' | 'disable' | 'run_now' | 'pause' | 'resume' | 'clone';

// Job Configuration Interfaces
export interface IScriptJobConfig {
  scriptPath: string;
  workingDirectory?: string;
  environment?: Record<string, string>;
  timeout?: number;
}

export interface IAPIJobConfig {
  apiUrl: string;
  apiMethod: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  apiHeaders?: Record<string, string>;
  apiBody?: any;
  timeout?: number;
}

export interface IQueueJobConfig {
  queueName: string;
  queueType: 'rabbitmq' | 'redis' | 'sqs';
  message: any;
  priority?: number;
}

export interface IDatabaseJobConfig {
  sqlQuery: string;
  database: 'main' | 'analytics' | 'cati';
  timeout?: number;
}

export interface ICommandJobConfig {
  command: string;
  workingDirectory?: string;
  environment?: Record<string, string>;
  timeout?: number;
}

export type IJobConfig = IScriptJobConfig | IAPIJobConfig | IQueueJobConfig | IDatabaseJobConfig | ICommandJobConfig;

export interface IRetryConfig {
  enabled: boolean;
  maxRetries?: number;
  retryInterval?: number;
  retryOnFailure?: boolean;
  retryOnTimeout?: boolean;
}

export interface INotificationChannel {
  enabled: boolean;
  channels?: string[];
  recipients?: string[];
}

export interface INotificationConfig {
  onFailure?: INotificationChannel;
  onSuccess?: INotificationChannel;
  onTimeout?: INotificationChannel;
  email?: {
    smtp?: any;
    from?: string;
  };
  slack?: {
    webhookUrl?: string;
    channel?: string;
  };
  webhook?: {
    url?: string;
    method?: string;
    headers?: Record<string, string>;
  };
}

// Main Job Interface
export interface ICronJob {
  id: string;
  name: string;
  description?: string;
  jobType: JobType;
  cronExpression: string;
  timezone: string;
  enabled: boolean;
  startDate?: Date | null;
  endDate?: Date | null;
  config: IJobConfig;
  retryConfig?: IRetryConfig;
  notificationConfig?: INotificationConfig;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
  // Computed fields
  nextRun?: Date | null;
  lastRun?: Date | null;
  lastRunStatus?: ExecutionStatus | null;
  executionCount?: number;
  failureCount?: number;
  averageDuration?: number;
}

// Execution Interface
export interface ICronJobExecution {
  id: string;
  jobId: string;
  executionId: string;
  triggeredBy: TriggeredBy;
  status: ExecutionStatus;
  startTime: Date;
  endTime?: Date | null;
  durationMs?: number | null;
  nextRunAt?: Date | null;
  errorMessage?: string | null;
  retryCount: number;
  createdAt: Date;
}

// Log Interface
export interface ICronJobLog {
  id: string;
  executionId: string;
  jobId: string;
  logType: LogType;
  logLevel: LogLevel;
  message: string;
  metadata?: any;
  createdAt: Date;
}

// Schedule Interface
export interface ICronJobSchedule {
  id: string;
  jobId: string;
  nextRunAt: Date;
  lastCalculatedAt: Date;
  calculatedRuns?: Date[] | null;
}

// Audit Log Interface
export interface ICronJobAuditLog {
  id: string;
  jobId: string;
  action: AuditAction;
  performedBy: string;
  changes?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

// Filter and Pagination Interfaces
export interface ICronJobFilters {
  search?: string;
  status?: 'enabled' | 'disabled' | 'running' | 'failed';
  type?: JobType;
}

export interface IPaginationParams {
  page: number;
  limit: number;
}

export interface IPaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Repository Interface
export interface ICronJobRepository {
  findAll(filters: ICronJobFilters, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJob>>;
  findById(id: string): Promise<ICronJob | null>;
  create(job: Omit<ICronJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<ICronJob>;
  update(id: string, updates: Partial<ICronJob>): Promise<ICronJob>;
  delete(id: string): Promise<void>;
  toggleEnabled(id: string, enabled: boolean): Promise<ICronJob>;
  
  // Execution methods
  createExecution(execution: Omit<ICronJobExecution, 'id' | 'createdAt'>): Promise<ICronJobExecution>;
  updateExecution(executionId: string, updates: Partial<ICronJobExecution>): Promise<ICronJobExecution>;
  getExecutions(jobId: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobExecution>>;
  getExecutionById(executionId: string): Promise<ICronJobExecution | null>;
  
  // Log methods
  createLog(log: Omit<ICronJobLog, 'id' | 'createdAt'>): Promise<ICronJobLog>;
  getLogs(executionId: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobLog>>;
  
  // Schedule methods
  updateSchedule(jobId: string, nextRunAt: Date, calculatedRuns?: Date[]): Promise<void>;
  getDueJobs(): Promise<ICronJob[]>;
  
  // Audit methods
  createAuditLog(audit: Omit<ICronJobAuditLog, 'id' | 'createdAt'>): Promise<void>;
  
  // Statistics
  getJobStatistics(jobId: string): Promise<{
    executionCount: number;
    failureCount: number;
    averageDuration: number;
    lastRun?: Date | null;
    lastRunStatus?: ExecutionStatus | null;
  }>;
}

// Service Interface
export interface ICronJobService {
  listJobs(filters: ICronJobFilters, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJob>>;
  getJobById(id: string): Promise<ICronJob>;
  createJob(jobData: Omit<ICronJob, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<ICronJob>;
  updateJob(id: string, updates: Partial<ICronJob>, userId: string): Promise<ICronJob>;
  deleteJob(id: string, userId: string): Promise<void>;
  toggleJob(id: string, enabled: boolean, userId: string): Promise<ICronJob>;
  runJobNow(id: string, userId: string): Promise<{ executionId: string; status: ExecutionStatus }>;
  pauseJob(id: string, userId: string): Promise<void>;
  resumeJob(id: string, userId: string): Promise<void>;
  getJobLogs(id: string, pagination: IPaginationParams, filters?: { status?: ExecutionStatus; dateFrom?: Date; dateTo?: Date }): Promise<IPaginatedResponse<ICronJobExecution>>;
  getExecutionHistory(id: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobExecution>>;
  getExecutionLogs(executionId: string, pagination: IPaginationParams): Promise<IPaginatedResponse<ICronJobLog>>;
  getNextRuns(id: string, count?: number): Promise<{ scheduledAt: Date; timezone: string }[]>;
}

