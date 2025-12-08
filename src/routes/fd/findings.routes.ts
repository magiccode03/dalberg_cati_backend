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
import { FindingsDto, ChartDataDto, VoteShareEstimatesDto ,BarChartDataDto} from '@/dto/fd/findings.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: "Findings Dashboard"
 *     description: "Comprehensive survey findings and analysis data for Bihar Poll 2025"
 */


/**
 * GET /api/dashboard/findings/vote-share-estimates
 * Get vote share estimates
 * PRIMARY USED IN FINDINGS DASHBOARD - Vote share analysis
 */
router.get('/vote-share-estimates',
  requireAuthMiddleware,
  validateQuery(VoteShareEstimatesDto),
  asyncHandler(findingsController.getVoteShareEstimates)
);

/**
 * GET /api/dashboard/findings/gain-and-losses
 * Get gain and losses analysis
 * PRIMARY USED IN FINDINGS DASHBOARD - Vote migration analysis
 */
router.get('/gain-and-losses',
  requireAuthMiddleware,
  asyncHandler(findingsController.getGainAndLosses)
);

/**
 * GET /api/dashboard/findings/second-choice
 * Get second choice preferences
 * PRIMARY USED IN FINDINGS DASHBOARD - Strategic voting analysis
 */
router.get('/second-choice',
  requireAuthMiddleware,
  asyncHandler(findingsController.getSecondChoice)
);

/**
 * GET /api/dashboard/findings/approval-ratings
 * Get approval ratings
 * PRIMARY USED IN FINDINGS DASHBOARD - Government satisfaction analysis
 */
router.get('/approval-ratings',
  requireAuthMiddleware,
  asyncHandler(findingsController.getApprovalRatings)
);

/**
 * GET /api/dashboard/findings/approval-ratings-pc-wise
 * Get approval ratings pc wise
 * PRIMARY USED IN FINDINGS DASHBOARD - Government satisfaction analysis
 */
router.get('/approval-ratings-pc-wise',
  requireAuthMiddleware,
  asyncHandler(findingsController.getApprovalRatingsPcWise)
);

/**
 * GET /api/dashboard/findings/wisdom-of-crowds
 * Get wisdom of crowds data
 * PRIMARY USED IN FINDINGS DASHBOARD - Public perception analysis
 */
router.get('/wisdom-of-crowds',
  requireAuthMiddleware,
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

/**
 * GET /api/dashboard/findings/preferred-cm
 * Get preferred chief minister data
 * PRIMARY USED IN FINDINGS DASHBOARD - Leadership preference analysis
 */
router.get('/preferred-cm',
  requireAuthMiddleware,
  asyncHandler(findingsController.getPreferredCM)
);

/**
 * GET /api/dashboard/findings/top_reasons_for_choosing_party
 * Get Top reasons for choosing – party
 * PRIMARY USED IN FINDINGS DASHBOARD - Leadership preference analysis
 */
router.get('/party/top-reasons-for-choosing-party',
  requireAuthMiddleware,
  validateQuery(BarChartDataDto),
  asyncHandler(findingsController.getBarChartData)
);


export default router;
