/**
 * Data Quality Routes
 * PRIMARY USED IN PMT DASHBOARD - Route definitions for data quality functionality
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { getDataQuality } from '@/controllers/dataquality/dataquality.controller';
import { getQCTeamRegistration } from '@/controllers/dataquality/qc-team-registration.controller';
import { DataQualityDto } from '@/dto/dataquality/dataquality.dto';
import { QCTeamRegistrationDto } from '@/dto/dataquality/qc-team-registration.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Data Quality Analytics
 *   description: Data quality and fieldwork progress tracking APIs
 *   name: QC Team Registration
 *   description: QC team registration and agency management APIs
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

/**
 * GET /api/qc-team-registration
 * Get QC team registration and agency information
 */
router.get(
  '/qc-team-registration',
  requireAuthMiddleware,
  asyncHandler(getQCTeamRegistration)
);

export default router;
