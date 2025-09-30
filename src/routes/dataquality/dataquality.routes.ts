/**
 * Data Quality Routes
 * PRIMARY USED IN PMT DASHBOARD - Route definitions for data quality functionality
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { getDataQuality } from '@/controllers/dataquality/dataquality.controller';
import { DataQualityDto } from '@/dto/dataquality/dataquality.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Data Quality Analytics
 *   description: Data quality and fieldwork progress tracking APIs
 */

/**
 * GET /api/dataquality
 * Get data quality and fieldwork progress summary
 */
router.get(
  '/',
  requireAuthMiddleware,
  asyncHandler(getDataQuality)
);

export default router;
