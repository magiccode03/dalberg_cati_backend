import { Router } from 'express';
import { CatiDashboardController } from '@/controllers/cati-dashboard.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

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
 *     summary: Get today's CATI dashboard metrics
 *     description: |
 *       Retrieve comprehensive calling metrics for today, including:
 *       - Total unique callers working today
 *       - Number of dials (status > 1)
 *       - Total IVR and Talk durations from call_reports
 *       - Call status breakdowns (did not pick, picked, refused, etc.)
 *       - Calls with talk duration > 180 seconds (picked and continue)
 *     tags: [CATI Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *           enum: [today]
 *         description: Filter for today's data (default is today)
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
  catiDashboardController.getTodayMetrics
);

export default router;

