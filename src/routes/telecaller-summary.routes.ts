import { Router } from 'express';
import { TelecallerSummaryController } from '@/controllers/telecaller-summary.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { cacheMiddleware } from '@/middleware/cache';
import { TelecallerSummaryQueryDto } from '@/dto/telecaller-summary.dto';

const router = Router();
const telecallerSummaryController = new TelecallerSummaryController();

/**
 * @swagger
 * tags:
 *   name: Telecaller Summary
 *   description: CATI Database - Telecaller-wise summary list with comprehensive metrics
 */

/**
 * @swagger
 * /api/cati/telecaller-summary:
 *   get:
 *     summary: Get telecaller summary list
 *     description: |
 *       Retrieve per-telecaller performance summary with all call metrics and interview outcomes.
 *       
 *       **Data Sources:**
 *       - Main table: cati_survey_calling_interview
 *       - User data: teleform_user
 *       - Call reports: call_reports (for talk duration analysis)
 *       
 *       **Join Logic:**
 *       - cati_survey_calling_interview.phone = call_reports.customer_number
 *       
 *       **20 Metrics Per Telecaller:**
 *       - Basic info (ID, Name, Mobile)
 *       - Call metrics (dials, durations, statuses)
 *       - Interview outcomes (successful, terminated, incomplete)
 *       - Call reports analysis (talk duration < 180s, >= 180s)
 *     tags: [Telecaller Summary]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by Assembly Constituency code
 *         example: 105
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by specific telecaller ID
 *         example: 123
 *       - in: query
 *         name: telecalling_group_id
 *         schema:
 *           type: integer
 *         description: Filter by telecalling group ID
 *         example: 1
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *           enum: [0, 1, 2, 3, 4]
 *         description: |
 *           Filter by status (status=2 means < 2)
 *         example: 1
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD)
 *         example: "2025-10-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD)
 *         example: "2025-10-13"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 20
 *         description: Records per page
 *         example: 20
 *     responses:
 *       200:
 *         description: Telecaller summary list retrieved successfully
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
 *                       caller_id:
 *                         type: integer
 *                         description: Telecaller user ID
 *                         example: 123
 *                       caller_name:
 *                         type: string
 *                         description: Telecaller name
 *                         example: "Rajesh Kumar"
 *                       caller_mobile_no:
 *                         type: string
 *                         description: Telecaller mobile number
 *                         example: "9876543210"
 *                       telecalling_group_id:
 *                         type: integer
 *                         nullable: true
 *                         description: Telecalling group ID from teleform_user
 *                         example: 1
 *                       telecalling_group_name:
 *                         type: string
 *                         description: Telecalling group name from telecalling_group table
 *                         example: "Group 1"
 *                       number_of_dials:
 *                         type: integer
 *                         description: Total dials (status > 0)
 *                         example: 150
 *                       talk_duration:
 *                         type: string
 *                         description: Total talk duration (HH:MM:SS)
 *                         example: "05:15:30"
 *                       call_not_received_to_telecaller:
 *                         type: integer
 *                         description: number_status = 3
 *                         example: 25
 *                       ringing:
 *                         type: integer
 *                         description: number_status = 1
 *                         example: 85
 *                       not_ringing:
 *                         type: integer
 *                         description: number_status = 2
 *                         example: 40
 *                       switch_off:
 *                         type: integer
 *                         description: call_not_ring = 1
 *                         example: 15
 *                       number_not_reachable:
 *                         type: integer
 *                         description: call_not_ring = 2
 *                         example: 18
 *                       number_does_not_exist:
 *                         type: integer
 *                         description: call_not_ring = 3
 *                         example: 7
 *                       picked:
 *                         type: integer
 *                         description: call_ring_status = 1
 *                         example: 78
 *                       did_not_picked:
 *                         type: integer
 *                         description: call_ring_status = 2
 *                         example: 42
 *                       continue:
 *                         type: integer
 *                         description: q_call_status = 1
 *                         example: 65
 *                       refuse_to_respond:
 *                         type: integer
 *                         description: q_call_status = 3
 *                         example: 8
 *                       call_back_later:
 *                         type: integer
 *                         description: q_call_status = 4
 *                         example: 5
 *                       successful:
 *                         type: integer
 *                         description: resp_registered_voter=1 AND status=2
 *                         example: 58
 *                       terminated:
 *                         type: integer
 *                         description: (consent=2 OR resp_age<18 OR resp_registered_voter=2) AND status=2
 *                         example: 12
 *                       incompleted:
 *                         type: integer
 *                         description: status > 2
 *                         example: 25
 *                       less_than_180_sec:
 *                         type: integer
 *                         description: call_reports.talk_duration < 180
 *                         example: 15
 *                       greater_than_180_sec:
 *                         type: integer
 *                         description: call_reports.talk_duration >= 180
 *                         example: 43
 *                       pass:
 *                         type: integer
 *                         description: Count where qc_status = 1 and status = 2
 *                         example: 45
 *                       under_qc:
 *                         type: integer
 *                         description: Count where (qc_status = 3 or null) and status = 2
 *                         example: 12
 *                       qc_rejected:
 *                         type: integer
 *                         description: Count where qc_status = 2 and status = 2
 *                         example: 3
 *                       short_interview:
 *                         type: integer
 *                         description: |
 *                           Count where status = 2 and:
 *                           - If call_date < '2025-10-07': call_reports.talk_duration <= 180
 *                           - If call_date >= '2025-10-07': call_reports.talk_duration <= 60
 *                         example: 8
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 20
 *                     total:
 *                       type: integer
 *                       example: 45
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *                 message:
 *                   type: string
 *                   example: "Telecaller summary list retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  '/',
  requireAuthMiddleware,
  cacheMiddleware({ prefix: 'cati' }), // 15 minutes cache (from CACHE_TTL_SECONDS env variable)
  validateQuery(TelecallerSummaryQueryDto),
  telecallerSummaryController.getTelecallerSummary
);

export default router;

