/**
 * CATI Interview Download Routes
 * API routes for downloading CATI interview data as CSV
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { CatiInterviewDownloadController } from '@/controllers/cati-interview-download.controller';

const router = Router();
const catiInterviewDownloadController = new CatiInterviewDownloadController();

/**
 * @swagger
 * tags:
 *   name: CATI Interview
 *   description: CATI interview data download APIs
 */

/**
 * GET /api/cati/interview/download
 * Download CATI interview data as CSV
 */
router.get(
  '/download',
  requireAuthMiddleware,
  catiInterviewDownloadController.downloadCatiInterviewTable
);

export default router;

