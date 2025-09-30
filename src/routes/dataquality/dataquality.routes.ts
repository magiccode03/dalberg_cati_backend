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
import { getQCUserRegistration } from '@/controllers/dataquality/qc-user-registration.controller';
import { getQCUserProgress } from '@/controllers/dataquality/qc-user-progress.controller';
import { DataQualityDto } from '@/dto/dataquality/dataquality.dto';
import { QCTeamRegistrationDto } from '@/dto/dataquality/qc-team-registration.dto';
import { QCUserRegistrationQueryDto } from '@/dto/dataquality/qc-user-registration.dto';
import { QCUserProgressQueryDto } from '@/dto/dataquality/qc-user-progress.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Data Quality Analytics
 *   description: Data quality and fieldwork progress tracking APIs
 *   name: QC Team Registration
 *   description: QC team registration and agency management APIs
 *   name: QC User Registration
 *   description: QC user registration and management APIs
 *   name: QC User Progress
 *   description: QC user progress and performance tracking APIs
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

/**
 * GET /api/qc-user-registration
 * Get QC user registration and management information
 */
router.get(
  '/qc-user-registration',
  requireAuthMiddleware,
  validateQuery(QCUserRegistrationQueryDto),
  asyncHandler(getQCUserRegistration)
);

/**
 * GET /api/progress/qc-user-progress
 * Get QC user progress and performance tracking data
 */
router.get(
  '/progress/qc-user-progress',
  requireAuthMiddleware,
  validateQuery(QCUserProgressQueryDto),
  asyncHandler(getQCUserProgress)
);

export default router;
