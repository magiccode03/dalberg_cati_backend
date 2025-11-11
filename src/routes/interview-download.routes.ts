/**
 * Interview Download Routes
 * API routes for downloading interview table data
 */

import { Router } from 'express';
import { InterviewDownloadController } from '@/controllers/interview-download.controller';
import { InterviewDownloadCronService } from '@/services/interview-download-cron.service';
import { validateBody } from '@/middleware/validation';
import { SetCronScheduleDto } from '@/dto/interview-download-cron.dto';

const router = Router();

// Create cron service instance (will be initialized in index.ts)
let cronServiceInstance: InterviewDownloadCronService | null = null;

export const setCronServiceInstance = (instance: InterviewDownloadCronService): void => {
  cronServiceInstance = instance;
};

const getController = (): InterviewDownloadController => {
  if (!cronServiceInstance) {
    throw new Error('Cron service instance not initialized');
  }
  return new InterviewDownloadController(cronServiceInstance);
};

/**
 * @swagger
 * /api/interview/download:
 *   get:
 *     summary: Download interview table as CSV
 *     description: Downloads all interview records from the interview table as a CSV file. The file is generated on-demand and includes all columns from the interview table.
 *     tags:
 *       - Interview Download
 *     responses:
 *       200:
 *         description: CSV file download
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             description: Attachment filename
 *             schema:
 *               type: string
 *               example: attachment; filename="interview_table_2025-11-10_12-30-45.csv"
 *       404:
 *         description: No interview records found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: No interview records found
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Failed to download interview table
 */
/**
 * @swagger
 * /api/interview/download:
 *   get:
 *     summary: Download interview table as CSV
 *     description: Downloads all interview records from the interview table as a CSV file. The file is generated on-demand and includes all columns from the interview table.
 *     tags:
 *       - Interview Download
 *     responses:
 *       200:
 *         description: CSV file download
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             description: Attachment filename
 *             schema:
 *               type: string
 *               example: attachment; filename="interview_table_2025-11-10_12-30-45.csv"
 *       404:
 *         description: No interview records found
 *       500:
 *         description: Server error
 */
router.get('/download', (req, res, next) => getController().downloadInterviewTable(req, res, next));

/**
 * @swagger
 * /api/interview/download/cron/status:
 *   get:
 *     summary: Get cron job status
 *     description: Returns the current status of the interview download cron job including running state, schedule, and execution times.
 *     tags:
 *       - Interview Download Cron
 *     responses:
 *       200:
 *         description: Cron job status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     running:
 *                       type: boolean
 *                       example: true
 *                     schedule:
 *                       type: string
 *                       example: "Every 5 minutes"
 *                     description:
 *                       type: string
 *                       example: "Every 5 minutes"
 *                     lastExecutionTime:
 *                       type: string
 *                       nullable: true
 *                       example: "2025-11-10T12:30:00.000Z"
 *                     nextExecutionTime:
 *                       type: string
 *                       nullable: true
 *                       example: "2025-11-10T12:35:00.000Z"
 */
router.get('/download/cron/status', (req, res, next) => getController().getCronStatus(req, res, next));

/**
 * @swagger
 * /api/interview/download/cron/start:
 *   post:
 *     summary: Start cron job
 *     description: Starts the interview download cron job if it's not already running.
 *     tags:
 *       - Interview Download Cron
 *     responses:
 *       200:
 *         description: Cron job started successfully
 */
router.post('/download/cron/start', (req, res, next) => getController().startCron(req, res, next));

/**
 * @swagger
 * /api/interview/download/cron/stop:
 *   post:
 *     summary: Stop cron job
 *     description: Stops the interview download cron job if it's running.
 *     tags:
 *       - Interview Download Cron
 *     responses:
 *       200:
 *         description: Cron job stopped successfully
 */
router.post('/download/cron/stop', (req, res, next) => getController().stopCron(req, res, next));

/**
 * @swagger
 * /api/interview/download/cron/schedule:
 *   post:
 *     summary: Set cron job schedule
 *     description: |
 *       Sets the schedule for the interview download cron job. Supports three types:
 *       - interval: Run every X minutes (requires intervalMinutes)
 *       - daily: Run daily at a specific time (requires time in HH:mm format)
 *       - once: Run once at a specific date and time (requires time and optional date)
 *     tags:
 *       - Interview Download Cron
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cronType
 *             properties:
 *               cronType:
 *                 type: string
 *                 enum: [interval, daily, once]
 *                 description: Type of cron schedule
 *                 example: interval
 *               intervalMinutes:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 1440
 *                 description: Minutes between executions (required for interval type)
 *                 example: 5
 *               time:
 *                 type: string
 *                 pattern: '^([0-1][0-9]|2[0-3]):[0-5][0-9]$'
 *                 description: Time in HH:mm format (required for daily and once types)
 *                 example: "14:30"
 *               date:
 *                 type: string
 *                 pattern: '^\d{4}-\d{2}-\d{2}$'
 *                 description: Date in YYYY-MM-DD format (optional for once type, defaults to today)
 *                 example: "2025-11-10"
 *           examples:
 *             interval:
 *               summary: Every 5 minutes
 *               value:
 *                 cronType: interval
 *                 intervalMinutes: 5
 *             daily:
 *               summary: Daily at 2:30 PM
 *               value:
 *                 cronType: daily
 *                 time: "14:30"
 *             once:
 *               summary: Once on specific date at 10:00 AM
 *               value:
 *                 cronType: once
 *                 time: "10:00"
 *                 date: "2025-11-15"
 *     responses:
 *       200:
 *         description: Cron schedule updated successfully
 *       400:
 *         description: Validation error
 */
router.post('/download/cron/schedule', validateBody(SetCronScheduleDto), (req, res, next) => getController().setCronSchedule(req, res, next));

/**
 * @swagger
 * /api/interview/download/cron/logs:
 *   get:
 *     summary: Get cron job logs
 *     description: Returns logs from the cron job execution. Can filter by type and limit results.
 *     tags:
 *       - Interview Download Cron
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Maximum number of logs to return
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [success, error, info]
 *         description: Filter logs by type
 *     responses:
 *       200:
 *         description: Cron job logs
 */
router.get('/download/cron/logs', (req, res, next) => getController().getCronLogs(req, res, next));

/**
 * @swagger
 * /api/interview/download/cron/errors:
 *   get:
 *     summary: Get error logs only
 *     description: Returns only error logs from the cron job execution.
 *     tags:
 *       - Interview Download Cron
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Maximum number of error logs to return
 *     responses:
 *       200:
 *         description: Error logs
 */
router.get('/download/cron/errors', (req, res, next) => getController().getCronErrors(req, res, next));

/**
 * @swagger
 * /api/interview/download/cron/logs:
 *   delete:
 *     summary: Clear cron job logs
 *     description: Clears all stored cron job logs.
 *     tags:
 *       - Interview Download Cron
 *     responses:
 *       200:
 *         description: Logs cleared successfully
 */
router.delete('/download/cron/logs', (req, res, next) => getController().clearCronLogs(req, res, next));

/**
 * @swagger
 * /api/interview/download/files:
 *   get:
 *     summary: List downloaded files
 *     description: Returns a list of all downloaded interview table CSV files with metadata.
 *     tags:
 *       - Interview Download
 *     responses:
 *       200:
 *         description: List of downloaded files
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     files:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           fileName:
 *                             type: string
 *                           filePath:
 *                             type: string
 *                           size:
 *                             type: integer
 *                           sizeFormatted:
 *                             type: string
 *                           createdAt:
 *                             type: string
 *                           modifiedAt:
 *                             type: string
 *                     count:
 *                       type: integer
 */
router.get('/download/files', (req, res, next) => getController().listDownloadedFiles(req, res, next));

export default router;

