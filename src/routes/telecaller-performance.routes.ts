import { Router } from 'express';
import { TelecallerPerformanceController } from '@/controllers/telecaller-performance.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { 
  TelecallerPerformanceQueryDto, 
  TelecallerPerformanceDaywiseQueryDto 
} from '@/dto/telecaller-performance.dto';

const router = Router();
const telecallerPerformanceController = new TelecallerPerformanceController();

/**
 * @swagger
 * tags:
 *   name: Telecaller Performance
 *   description: CATI Database - Telecaller Performance Metrics and Analytics
 */

/**
 * @swagger
 * /api/cati/telecaller-performance:
 *   get:
 *     summary: Get overall telecaller performance metrics
 *     description: |
 *       Retrieve comprehensive performance metrics for telecallers with optional filtering.
 *       Date filters use cati_survey_calling_interview.updated_at for records with status > 1.
 *       Supports quick filters (today/week), specific date, or custom date range.
 *     tags: [Telecaller Performance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by specific telecaller ID
 *         example: 123
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by specific Assembly Constituency code
 *         example: 105
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *           enum: [today, week]
 *         description: Quick date filter (today or last 7 days) - filters status > 1 records by updated_at
 *         example: today
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD) - filters status > 1 records by updated_at
 *         example: "2025-10-08"
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD) - filters status > 1 records by updated_at
 *         example: "2025-10-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD) - filters status > 1 records by updated_at
 *         example: "2025-10-08"
 *     responses:
 *       200:
 *         description: Performance metrics retrieved successfully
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
 *                       description: Total number of unique telecallers
 *                       example: 15
 *                     number_of_dials:
 *                       type: integer
 *                       description: Total number of dial attempts
 *                       example: 2847
 *                     caller_did_not_pick:
 *                       type: integer
 *                       description: Number of calls where caller did not pick
 *                       example: 1245
 *                     days_till_now:
 *                       type: integer
 *                       description: Number of days from first call to now
 *                       example: 7
 *                     total_ivr_duration:
 *                       type: string
 *                       description: Total IVR duration (HH:MM:SS)
 *                       example: "02:15:30"
 *                     total_talk_duration:
 *                       type: string
 *                       description: Total talk duration (HH:MM:SS)
 *                       example: "08:42:15"
 *                     call_not_received:
 *                       type: integer
 *                       description: Calls not received
 *                       example: 342
 *                     ringing:
 *                       type: integer
 *                       description: Calls where phone was ringing
 *                       example: 1256
 *                     not_ringing:
 *                       type: integer
 *                       description: Calls where phone was not ringing
 *                       example: 1249
 *                     no_response:
 *                       type: integer
 *                       description: Calls with no response
 *                       example: 0
 *                     switch_off:
 *                       type: integer
 *                       description: Phone switched off
 *                       example: 567
 *                     number_not_reachable:
 *                       type: integer
 *                       description: Number not reachable
 *                       example: 423
 *                     number_does_not_exist:
 *                       type: integer
 *                       description: Number does not exist
 *                       example: 198
 *                     not_ringing_no_response:
 *                       type: integer
 *                       description: Not ringing with no response
 *                       example: 61
 *                     picked:
 *                       type: integer
 *                       description: Calls picked
 *                       example: 892
 *                     did_not_picked:
 *                       type: integer
 *                       description: Did not pick
 *                       example: 364
 *                     ringing_no_response:
 *                       type: integer
 *                       description: Ringing but no response
 *                       example: 0
 *                     call_continue:
 *                       type: integer
 *                       description: Calls continued/completed
 *                       example: 567
 *                     wrong_number:
 *                       type: integer
 *                       description: Wrong number
 *                       example: 123
 *                     reschedule_call:
 *                       type: integer
 *                       description: Calls rescheduled
 *                       example: 89
 *                     picked_no_response:
 *                       type: integer
 *                       description: Picked but no response
 *                       example: 113
 *                     number_exhausted:
 *                       type: integer
 *                       description: Number exhausted
 *                       example: 0
 *                     successful_interview:
 *                       type: integer
 *                       description: Successfully completed interviews
 *                       example: 445
 *                     incomplete_interview:
 *                       type: integer
 *                       description: Incomplete interviews
 *                       example: 122
 *                     reject_interview:
 *                       type: integer
 *                       description: Rejected interviews
 *                       example: 78
 *                 message:
 *                   type: string
 *                   example: "Performance metrics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/',
  requireAuthMiddleware,
  validateQuery(TelecallerPerformanceQueryDto),
  telecallerPerformanceController.getOverallPerformance
);

/**
 * @swagger
 * /api/cati/telecaller-performance/daywise:
 *   get:
 *     summary: Get day-wise telecaller performance metrics
 *     description: Retrieve day-wise performance metrics for telecallers with optional filtering
 *     tags: [Telecaller Performance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by specific telecaller ID
 *         example: 123
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by specific Assembly Constituency code
 *         example: 105
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 7
 *         description: Number of days to retrieve (default 7)
 *         example: 7
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *         example: "2025-01-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *         example: "2025-01-15"
 *     responses:
 *       200:
 *         description: Day-wise performance metrics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                         example: "2025-01-15"
 *                       metrics:
 *                         type: object
 *                         description: Same structure as overall performance metrics
 *                 message:
 *                   type: string
 *                   example: "Day-wise performance metrics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/daywise',
  requireAuthMiddleware,
  validateQuery(TelecallerPerformanceDaywiseQueryDto),
  telecallerPerformanceController.getDaywisePerformance
);

export default router;

