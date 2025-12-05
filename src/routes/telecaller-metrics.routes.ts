import { Router } from 'express';
import { TelecallerMetricsController } from '@/controllers/telecaller-metrics.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { cacheMiddleware } from '@/middleware/cache';
import { TelecallerMetricsQueryDto } from '@/dto/telecaller-metrics.dto';

const router = Router();
const telecallerMetricsController = new TelecallerMetricsController();

/**
 * @swagger
 * tags:
 *   name: Telecaller Metrics
 *   description: CATI Database - Comprehensive telecaller performance metrics
 */

/**
 * @swagger
 * /api/cati/telecaller-metrics:
 *   get:
 *     summary: Get comprehensive telecaller performance metrics
 *     description: |
 *       Retrieve detailed performance metrics for telecallers including:
 *       - Number status (call received/ringing/not ringing)
 *       - Call not ring status (switch off/not reachable/doesn't exist)
 *       - Call ring status (picked/did not pick)
 *       - Call status (continue/refuse/callback)
 *       - Caller performance (total callers/dials/connected/talk duration)
 *       - Interview metrics (successful/terminated/incomplete)
 *       
 *       Database: wbtele_poll2024
 *       Table: cati_survey_calling_interview
 *     tags: [Telecaller Metrics]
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
 *           Filter by status:
 *           - 0: Not started
 *           - 1: Started
 *           - 2: status < 2 (0 or 1)
 *           - 3: Status 3
 *           - 4: Status 4
 *         example: 1
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD) - uses updated_at
 *         example: "2025-10-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD) - uses updated_at
 *         example: "2025-10-13"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number (for future pagination support)
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 20
 *         description: Limit per page (for future pagination support)
 *         example: 20
 *     responses:
 *       200:
 *         description: Telecaller metrics retrieved successfully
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
 *                     number_status:
 *                       type: object
 *                       properties:
 *                         call_not_received_to_telecaller:
 *                           type: integer
 *                           description: number_status = 3
 *                           example: 245
 *                         ringing:
 *                           type: integer
 *                           description: number_status = 1
 *                           example: 1256
 *                         not_ringing:
 *                           type: integer
 *                           description: number_status = 2
 *                           example: 1249
 *                     call_not_ring_status:
 *                       type: object
 *                       properties:
 *                         switch_off:
 *                           type: integer
 *                           description: call_not_ring = 1
 *                           example: 567
 *                         number_not_reachable:
 *                           type: integer
 *                           description: call_not_ring = 2
 *                           example: 423
 *                         number_does_not_exist:
 *                           type: integer
 *                           description: call_not_ring = 3
 *                           example: 198
 *                     call_ring_status:
 *                       type: object
 *                       properties:
 *                         picked:
 *                           type: integer
 *                           description: call_ring_status = 1
 *                           example: 892
 *                         did_not_picked:
 *                           type: integer
 *                           description: call_ring_status = 2
 *                           example: 364
 *                     call_status:
 *                       type: object
 *                       properties:
 *                         continue:
 *                           type: integer
 *                           description: q_call_status = 1
 *                           example: 567
 *                         refuse_to_respond:
 *                           type: integer
 *                           description: q_call_status = 3
 *                           example: 145
 *                         call_back_later:
 *                           type: integer
 *                           description: q_call_status = 4
 *                           example: 89
 *                     caller_performance:
 *                       type: object
 *                       properties:
 *                         total_callers:
 *                           type: integer
 *                           description: COUNT(DISTINCT teleform_user_id) WHERE status > 0
 *                           example: 15
 *                         number_of_dials_attempted:
 *                           type: integer
 *                           description: COUNT(*) WHERE status > 0
 *                           example: 2847
 *                         number_of_calls_connected:
 *                           type: integer
 *                           description: COUNT(*) WHERE call_ring_status = 1
 *                           example: 892
 *                         total_talk_duration:
 *                           type: string
 *                           description: SUM(form_duration_seco) formatted as HH:MM:SS
 *                           example: "08:42:15"
 *                     interview_metrics:
 *                       type: object
 *                       properties:
 *                         successful:
 *                           type: integer
 *                           description: resp_registered_voter=1 AND status=2
 *                           example: 445
 *                         terminated:
 *                           type: integer
 *                           description: (consent=2 OR resp_age<18 OR resp_registered_voter=2) AND status=2
 *                           example: 78
 *                         incompleted:
 *                           type: integer
 *                           description: status > 2
 *                           example: 122
 *                     final_status:
 *                       type: object
 *                       properties:
 *                         pass:
 *                           type: integer
 *                           description: Count where qc_status = 1 and status = 2
 *                           example: 350
 *                         under_qc:
 *                           type: integer
 *                           description: Count where (qc_status = 3 or null) and status = 2
 *                           example: 120
 *                         qc_rejected:
 *                           type: integer
 *                           description: Count where qc_status = 2 and status = 2
 *                           example: 25
 *                         short_interview:
 *                           type: integer
 *                           description: |
 *                             Count where status = 2 and:
 *                             - If call_date < '2025-10-07': call_reports.talk_duration <= 180
 *                             - If call_date >= '2025-10-07': call_reports.talk_duration <= 60
 *                           example: 30
 *                 message:
 *                   type: string
 *                   example: "Telecaller metrics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "date_from cannot be greater than date_to"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Authentication required"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Failed to retrieve telecaller metrics"
 */
router.get(
  '/',
  requireAuthMiddleware,
  cacheMiddleware({ prefix: 'cati' }), // 15 minutes cache (from CACHE_TTL_SECONDS env variable)
  validateQuery(TelecallerMetricsQueryDto),
  telecallerMetricsController.getTelecallerMetrics
);

export default router;

