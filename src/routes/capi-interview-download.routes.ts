/**
 * CAPI Interview Download Routes
 * API routes for downloading CAPI interview data as CSV
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { CapiInterviewDownloadController } from '@/controllers/capi-interview-download.controller';

const router = Router();
const capiInterviewDownloadController = new CapiInterviewDownloadController();

/**
 * @swagger
 * tags:
 *   name: CAPI Interview
 *   description: CAPI interview data download APIs
 */

/**
 * GET /api/capi/interview/download
 * Download CAPI interview data as CSV
 */
router.get(
  '/download',
  requireAuthMiddleware,
  capiInterviewDownloadController.downloadCapiInterviewTable
);

export default router;

