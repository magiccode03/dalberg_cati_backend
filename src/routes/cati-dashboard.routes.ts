import { Router } from 'express';
import { CatiDashboardController } from '@/controllers/cati-dashboard.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { cacheMiddleware } from '@/middleware/cache';

const router = Router();
const catiDashboardController = new CatiDashboardController();

/**
 * @swagger
 * tags:
 *   name: CATI Dashboard
 *   description: CATI calling dashboard metrics
 */

/**
 * @swagger
 * /api/cati/dashboard:
 *   get:
 *     summary: Get CATI dashboard metrics with filtering
 *     description: |
 *       Retrieve comprehensive calling metrics with flexible filtering:
 *       - Total unique callers
 *       - Number of dials (status > 1)
 *       - Total IVR and Talk durations from call_reports
 *       - Call status breakdowns (did not pick, picked, refused, etc.)
 *       - Calls with talk duration > 180 seconds (picked and continue)
 *       Default: Today's data if no date filter provided
 *     tags: [CATI Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by specific telecaller ID
 *         example: 150
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by Assembly Constituency code
 *         example: 121
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD)
 *         example: "2025-10-08"
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD)
 *         example: "2025-10-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD)
 *         example: "2025-10-08"
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *           enum: [today]
 *         description: Quick filter (default is today if no date provided)
 *         example: today
 *     responses:
 *       200:
 *         description: Today's dashboard metrics retrieved successfully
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
 *                     total_callers:
 *                       type: integer
 *                       description: Total unique callers working today
 *                       example: 25
 *                     days_till_now:
 *                       type: integer
 *                       description: Days from first call till now
 *                       example: 7
 *                     number_of_dials:
 *                       type: integer
 *                       description: Number of dials (status > 1) today
 *                       example: 150
 *                     total_ivr_duration:
 *                       type: string
 *                       description: Total IVR duration (HH:MM:SS)
 *                       example: "02:30:45"
 *                     caller_did_not_pick:
 *                       type: integer
 *                       description: Caller did not pick (call_ring_status = 2)
 *                       example: 45
 *                     total_talk_duration:
 *                       type: string
 *                       description: Total talk duration (HH:MM:SS)
 *                       example: "05:15:30"
 *                     number_does_not_exist:
 *                       type: integer
 *                       description: Number does not exist (call_not_ring = 3)
 *                       example: 12
 *                     respondent_did_not_pick:
 *                       type: integer
 *                       description: Respondent did not pick (call_ring_status = 2)
 *                       example: 45
 *                     respondent_picked_call:
 *                       type: integer
 *                       description: Respondent picked the call (call_ring_status = 1)
 *                       example: 85
 *                     picked_and_refused:
 *                       type: integer
 *                       description: Picked and refused (q_call_status = 5)
 *                       example: 8
 *                     total_number_exhausted:
 *                       type: integer
 *                       description: Total number exhausted (status > 1)
 *                       example: 150
 *                     picked_and_call_continue:
 *                       type: integer
 *                       description: Picked and call continue (talk_duration > 180 from call_reports today)
 *                       example: 65
 *                     pass:
 *                       type: integer
 *                       description: Count where qc_status = 1 and status = 2
 *                       example: 350
 *                     under_qc:
 *                       type: integer
 *                       description: Count where (qc_status = 3 or qc_status IS NULL) and status = 2
 *                       example: 50
 *                     qc_rejected:
 *                       type: integer
 *                       description: Count where qc_status = 2 and status = 2
 *                       example: 20
 *                     short_interview:
 *                       type: integer
 *                       description: Count where call_reports.talk_duration <= 180 and status = 2
 *                       example: 30
 *                     total_caller_data:
 *                       type: integer
 *                       description: Count of distinct phone numbers from caller_master_data where status IN (0, 1)
 *                       example: 5000
 *                     total_caller_available:
 *                       type: integer
 *                       description: Count of distinct phone numbers from caller_master_data where status = 1
 *                       example: 3000
 *                 message:
 *                   type: string
 *                   example: "Today's dashboard metrics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Server error
 */
router.get('/',
  requireAuthMiddleware,
  cacheMiddleware({ prefix: 'cati' }), // 15 minutes cache (from CACHE_TTL_SECONDS env variable)
  catiDashboardController.getTodayMetrics
);

export default router;

