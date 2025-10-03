/**
 * Findings Routes
 * Based on finding_api.md documentation
 * Defines all findings API endpoints
 */

import { Router } from 'express';
import { asyncHandler } from '@/utils/error-handler';
import { validateQuery } from '@/middleware/validation';
import { requireAuthMiddleware } from '@/middleware/auth';
import { findingsController } from '@/controllers/fd/findings.controller';
import { FindingsDto, ChartDataDto } from '@/dto/fd/findings.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: "Findings Dashboard"
 *     description: "Comprehensive survey findings and analysis data for Bihar Poll 2025"
 */

/**
 * GET /api/dashboard/findings
 * Get findings dashboard data
 * PRIMARY USED IN FINDINGS DASHBOARD - Main findings interface
 */
router.get('/',
  requireAuthMiddleware,
  validateQuery(FindingsDto),
  asyncHandler(findingsController.getFindings)
);

/**
 * GET /api/dashboard/findings/vote-share-estimates
 * Get vote share estimates
 * PRIMARY USED IN FINDINGS DASHBOARD - Vote share analysis
 */
router.get('/vote-share-estimates',
  requireAuthMiddleware,
  validateQuery(FindingsDto),
  asyncHandler(findingsController.getVoteShareEstimates)
);

/**
 * GET /api/dashboard/findings/gain-and-losses
 * Get gain and losses analysis
 * PRIMARY USED IN FINDINGS DASHBOARD - Vote migration analysis
 */
router.get('/gain-and-losses',
  requireAuthMiddleware,
  validateQuery(FindingsDto),
  asyncHandler(findingsController.getGainAndLosses)
);

/**
 * GET /api/dashboard/findings/second-choice
 * Get second choice preferences
 * PRIMARY USED IN FINDINGS DASHBOARD - Strategic voting analysis
 */
router.get('/second-choice',
  requireAuthMiddleware,
  validateQuery(FindingsDto),
  asyncHandler(findingsController.getSecondChoice)
);

/**
 * GET /api/dashboard/findings/approval-ratings
 * Get approval ratings
 * PRIMARY USED IN FINDINGS DASHBOARD - Government satisfaction analysis
 */
router.get('/approval-ratings',
  requireAuthMiddleware,
  validateQuery(FindingsDto),
  asyncHandler(findingsController.getApprovalRatings)
);

/**
 * GET /api/dashboard/findings/wisdom-of-crowds
 * Get wisdom of crowds data
 * PRIMARY USED IN FINDINGS DASHBOARD - Public perception analysis
 */
router.get('/wisdom-of-crowds',
  requireAuthMiddleware,
  validateQuery(FindingsDto),
  asyncHandler(findingsController.getWisdomOfCrowds)
);

/**
 * GET /api/dashboard/findings/chart-data
 * Get chart data for specific question and chart
 * PRIMARY USED IN FINDINGS DASHBOARD - Dynamic chart generation
 */
router.get('/chart-data',
  requireAuthMiddleware,
  validateQuery(ChartDataDto),
  asyncHandler(findingsController.getChartData)
);

/**
 * GET /api/dashboard/findings/filter-options
 * Get available filter options
 * PRIMARY USED IN FINDINGS DASHBOARD - Filter configuration
 */
router.get('/filter-options',
  requireAuthMiddleware,
  asyncHandler(findingsController.getFilterOptions)
);

export default router;
