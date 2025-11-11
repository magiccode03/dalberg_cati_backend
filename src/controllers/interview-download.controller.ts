/**
 * Interview Download Controller
 * Handles HTTP requests for downloading interview table data
 */

import { Request, Response, NextFunction } from 'express';
import { InterviewDownloadService } from '@/services/interview-download.service';
import { InterviewDownloadCronService, CronScheduleConfig, CronType } from '@/services/interview-download-cron.service';
import { SetCronScheduleDto } from '@/dto/interview-download-cron.dto';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';
import * as fs from 'fs';
import * as path from 'path';

export class InterviewDownloadController {
  private service: InterviewDownloadService;
  private cronService: InterviewDownloadCronService;

  constructor(cronService: InterviewDownloadCronService) {
    this.service = new InterviewDownloadService();
    this.cronService = cronService;
  }

  /**
   * Download interview table as CSV
   * GET /api/interview/download
   */
  public downloadInterviewTable = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('InterviewDownloadController: Download interview table request received');

      const { csvContent, recordCount } = await this.service.getInterviewTableCSV();

      if (recordCount === 0) {
        return ResponseHelper.error(res, 'No interview records found', 404);
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                       new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].split('.')[0];
      const fileName = `interview_table_${timestamp}.csv`;

      // Set response headers for CSV download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Cache-Control', 'no-cache');

      res.send(csvContent);

      logger.info('InterviewDownloadController: Interview table downloaded successfully', {
        recordCount,
        fileName
      });
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error downloading interview table', { error });
      return ResponseHelper.error(res, error.message || 'Failed to download interview table', 500);
    }
  };

  /**
   * Get cron job status
   * GET /api/interview/download/cron/status
   */
  public getCronStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const status = this.cronService.getStatus();
      return ResponseHelper.success(res, status, 'Cron job status retrieved successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error getting cron status', { error });
      return ResponseHelper.error(res, error.message || 'Failed to get cron status', 500);
    }
  };

  /**
   * Start cron job
   * POST /api/interview/download/cron/start
   */
  public startCron = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const scheduleConfig: CronScheduleConfig | undefined = req.body.cronType 
        ? {
            cronType: req.body.cronType as CronType,
            intervalMinutes: req.body.intervalMinutes,
            time: req.body.time,
            date: req.body.date
          }
        : undefined;

      this.cronService.start(scheduleConfig);
      const status = this.cronService.getStatus();
      return ResponseHelper.success(res, status, 'Cron job started successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error starting cron', { error });
      return ResponseHelper.error(res, error.message || 'Failed to start cron job', 500);
    }
  };

  /**
   * Set cron job schedule
   * POST /api/interview/download/cron/schedule
   */
  public setCronSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: SetCronScheduleDto = req.body;
      const autoStart = req.query.autoStart === 'true' || req.body.autoStart === true;
      
      // Validate required fields based on cron type
      if (dto.cronType === CronType.INTERVAL && !dto.intervalMinutes) {
        return ResponseHelper.error(res, 'intervalMinutes is required for interval type', 400);
      }
      if ((dto.cronType === CronType.DAILY || dto.cronType === CronType.ONCE) && !dto.time) {
        return ResponseHelper.error(res, 'time is required for daily and once types', 400);
      }

      const scheduleConfig: CronScheduleConfig = {
        cronType: dto.cronType,
        intervalMinutes: dto.intervalMinutes,
        time: dto.time,
        date: dto.date
      };

      const result = this.cronService.setSchedule(scheduleConfig, autoStart);
      
      if (!result.valid) {
        return ResponseHelper.error(res, result.error || 'Invalid schedule configuration', 400);
      }

      const status = this.cronService.getStatus();
      return ResponseHelper.success(res, status, 'Cron schedule updated successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error setting cron schedule', { error });
      return ResponseHelper.error(res, error.message || 'Failed to set cron schedule', 500);
    }
  };

  /**
   * Stop cron job
   * POST /api/interview/download/cron/stop
   */
  public stopCron = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      this.cronService.stop();
      const status = this.cronService.getStatus();
      return ResponseHelper.success(res, status, 'Cron job stopped successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error stopping cron', { error });
      return ResponseHelper.error(res, error.message || 'Failed to stop cron job', 500);
    }
  };

  /**
   * Get cron job logs
   * GET /api/interview/download/cron/logs
   */
  public getCronLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, type } = req.query;
      const limitNum = limit ? parseInt(limit as string, 10) : undefined;
      const logType = type as 'success' | 'error' | 'info' | undefined;
      
      const logs = this.cronService.getLogs(limitNum, logType);
      return ResponseHelper.success(res, { logs, count: logs.length }, 'Cron job logs retrieved successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error getting cron logs', { error });
      return ResponseHelper.error(res, error.message || 'Failed to get cron logs', 500);
    }
  };

  /**
   * Get error logs only
   * GET /api/interview/download/cron/errors
   */
  public getCronErrors = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit } = req.query;
      const limitNum = limit ? parseInt(limit as string, 10) : undefined;
      
      const errors = this.cronService.getErrorLogs(limitNum);
      return ResponseHelper.success(res, { errors, count: errors.length }, 'Error logs retrieved successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error getting error logs', { error });
      return ResponseHelper.error(res, error.message || 'Failed to get error logs', 500);
    }
  };

  /**
   * Clear cron job logs
   * DELETE /api/interview/download/cron/logs
   */
  public clearCronLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      this.cronService.clearLogs();
      return ResponseHelper.success(res, null, 'Cron job logs cleared successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error clearing cron logs', { error });
      return ResponseHelper.error(res, error.message || 'Failed to clear cron logs', 500);
    }
  };

  /**
   * List downloaded files
   * GET /api/interview/download/files
   */
  public listDownloadedFiles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const downloadsDir = path.join(process.cwd(), 'downloads');
      
      if (!fs.existsSync(downloadsDir)) {
        return ResponseHelper.success(res, { files: [], count: 0 }, 'No downloads directory found');
      }

      const files = fs.readdirSync(downloadsDir)
        .filter(file => file.startsWith('interview_table_') && file.endsWith('.csv'))
        .map(file => {
          const filePath = path.join(downloadsDir, file);
          const stats = fs.statSync(filePath);
          return {
            fileName: file,
            filePath: filePath,
            size: stats.size,
            sizeFormatted: this.formatFileSize(stats.size),
            createdAt: stats.birthtime.toISOString(),
            modifiedAt: stats.mtime.toISOString()
          };
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Sort by newest first

      return ResponseHelper.success(res, { files, count: files.length }, 'Downloaded files retrieved successfully');
    } catch (error: any) {
      logger.error('InterviewDownloadController: Error listing downloaded files', { error });
      return ResponseHelper.error(res, error.message || 'Failed to list downloaded files', 500);
    }
  };

  /**
   * Format file size
   */
  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

