import { Router } from 'express';
import { authenticateMiddleware } from '@/middleware/auth';
import { getCatiQcAcList } from '@/controllers/cati-qc-ac-list.controller';
import { assignAcToQc } from '@/controllers/cati-qc-assign-ac.controller';
import { getQcUserStatistics } from '@/controllers/cati-qc-user-statistics.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: CATI QC Management
 *   description: CATI Quality Control management endpoints
 */

/**
 * GET /api/cati/qc/ac-list
 * Get CATI QC AC list with statistics
 */
router.get('/ac-list', authenticateMiddleware, getCatiQcAcList);

/**
 * POST /api/cati/qc/assign-ac
 * Assign interviews to QC user
 */
router.post('/assign-ac', authenticateMiddleware, assignAcToQc);

/**
 * GET /api/cati/qc/teleform-user/:teleformUserId/statistics
 * Get QC user statistics with AC-wise breakdown
 */
router.get('/teleform-user/:teleformUserId/statistics', authenticateMiddleware, getQcUserStatistics);

export default router;

