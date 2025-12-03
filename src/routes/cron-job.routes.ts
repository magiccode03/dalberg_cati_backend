/**
 * CRON Job Routes
 * API routes for CRON job management
 */

import { Router } from 'express';
import { CronJobController } from '@/controllers/cron-job.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery, validateBody } from '@/middleware/validation';
import {
  CreateCronJobDto,
  UpdateCronJobDto,
  ToggleCronJobDto,
  ListCronJobsQueryDto,
  GetJobLogsQueryDto,
  GetExecutionHistoryQueryDto,
  GetNextRunsQueryDto
} from '@/dto/cron-job.dto';

const router = Router();
const cronJobController = new CronJobController();

/**
 * @swagger
 * tags:
 *   name: CRON Jobs
 *   description: CRON job management endpoints
 */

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
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in name/description
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [enabled, disabled, running, failed]
 *         description: Filter by status
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [script, api, queue, database, command]
 *         description: Filter by job type
 *     responses:
 *       200:
 *         description: Jobs retrieved successfully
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
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/CronJob'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/',
  requireAuthMiddleware,
  validateQuery(ListCronJobsQueryDto),
  cronJobController.listJobs
);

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
 *         description: Job ID
 *     responses:
 *       200:
 *         description: Job retrieved successfully
 *       404:
 *         description: Job not found
 */
router.get(
  '/:id',
  requireAuthMiddleware,
  cronJobController.getJobById
);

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
router.post(
  '/',
  requireAuthMiddleware,
  validateBody(CreateCronJobDto),
  cronJobController.createJob
);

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
router.put(
  '/:id',
  requireAuthMiddleware,
  validateBody(UpdateCronJobDto),
  cronJobController.updateJob
);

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
router.delete(
  '/:id',
  requireAuthMiddleware,
  cronJobController.deleteJob
);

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
router.patch(
  '/:id/toggle',
  requireAuthMiddleware,
  validateBody(ToggleCronJobDto),
  cronJobController.toggleJob
);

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
router.post(
  '/:id/run-now',
  requireAuthMiddleware,
  cronJobController.runJobNow
);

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
router.post(
  '/:id/pause',
  requireAuthMiddleware,
  cronJobController.pauseJob
);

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
router.post(
  '/:id/resume',
  requireAuthMiddleware,
  cronJobController.resumeJob
);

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
router.get(
  '/:id/logs',
  requireAuthMiddleware,
  validateQuery(GetJobLogsQueryDto),
  cronJobController.getJobLogs
);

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
router.get(
  '/:id/history',
  requireAuthMiddleware,
  validateQuery(GetExecutionHistoryQueryDto),
  cronJobController.getExecutionHistory
);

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
router.get(
  '/:id/next-runs',
  requireAuthMiddleware,
  validateQuery(GetNextRunsQueryDto),
  cronJobController.getNextRuns
);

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
 *         description: Execution logs retrieved successfully
 */
router.get(
  '/executions/:executionId/logs',
  requireAuthMiddleware,
  validateQuery(GetExecutionHistoryQueryDto),
  cronJobController.getExecutionLogs
);

export default router;

