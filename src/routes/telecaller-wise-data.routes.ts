import { Router } from 'express';
import { TelecallerWiseDataController } from '@/controllers/telecaller-wise-data.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { TelecallerWiseDataQueryDto } from '@/dto/cati.dto';

const router = Router();
const telecallerWiseDataController = new TelecallerWiseDataController();

/**
 * @swagger
 * tags:
 *   name: Telecaller Wise Data
 *   description: CATI Database - Telecaller performance data with call reports integration
 */

/**
 * @swagger
 * /api/cati/telecaller-wise-data:
 *   get:
 *     summary: Get telecaller-wise performance data
 *     description: |
 *       Retrieve comprehensive performance metrics for each telecaller with call reports data.
 *       
 *       **Data Sources:**
 *       - Main table: cati_survey_calling_interview
 *       - User data: teleform_user
 *       - Call reports: call_reports (joined on phone/customer_number)
 *       
 *       **Phone Number Join Logic:**
 *       - 10-digit numbers: Direct match
 *       - 12-digit numbers: Remove "91" prefix before matching
 *       
 *       **Metrics Included:**
 *       - Number of dials (status > 0)
 *       - IVR & Talk durations from call_reports
 *       - Call status breakdowns
 *       - Interview outcomes (successful/rejected/incomplete)
 *     tags: [Telecaller Wise Data]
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
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD)
 *         example: "2025-10-10"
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
 *         example: "2025-10-10"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 20
 *         description: Number of results per page
 *         example: 20
 *     responses:
 *       200:
 *         description: Telecaller-wise data retrieved successfully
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
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           telecaller_id:
 *                             type: integer
 *                             description: Telecaller user ID
 *                             example: 123
 *                           caller_name:
 *                             type: string
 *                             description: Telecaller name
 *                             example: "John Doe"
 *                           number_of_dials:
 *                             type: integer
 *                             description: Total number of dial attempts (status > 0)
 *                             example: 150
 *                           ivr_duration:
 *                             type: string
 *                             description: Total IVR duration in HH:MM:SS format
 *                             example: "02:30:45"
 *                           talk_duration:
 *                             type: string
 *                             description: Total talk duration in HH:MM:SS format
 *                             example: "05:15:30"
 *                           caller_did_not_pick:
 *                             type: integer
 *                             description: Count where call_ring_status = 2
 *                             example: 45
 *                           number_does_not_exist:
 *                             type: integer
 *                             description: Count where call_not_ring = 3
 *                             example: 12
 *                           respondent_picked_call:
 *                             type: integer
 *                             description: Count where call_not_status = 1
 *                             example: 78
 *                           picked_and_refused:
 *                             type: integer
 *                             description: Count where call_not_status = 1
 *                             example: 78
 *                           number_exhausted:
 *                             type: integer
 *                             description: Count where status > 0
 *                             example: 150
 *                           successful_interviews:
 *                             type: integer
 *                             description: Count where final_submit = 1
 *                             example: 65
 *                           rejected_interviews:
 *                             type: integer
 *                             description: Count where talk_duration < 180 seconds
 *                             example: 20
 *                           incomplete_interviews:
 *                             type: integer
 *                             description: Count where final_submit > 2
 *                             example: 15
 *                           number_picked_the_call:
 *                             type: integer
 *                             description: Count where call_ring_status = 1
 *                             example: 95
 *                           number_does_not_working:
 *                             type: integer
 *                             description: Count where number_status = 2
 *                             example: 8
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 20
 *                         total:
 *                           type: integer
 *                           example: 45
 *                         totalPages:
 *                           type: integer
 *                           example: 3
 *                 message:
 *                   type: string
 *                   example: "Telecaller-wise data retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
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
 *                   example: "Failed to retrieve telecaller-wise data"
 */
router.get(
  '/',
  requireAuthMiddleware,
  validateQuery(TelecallerWiseDataQueryDto),
  telecallerWiseDataController.getTelecallerWiseData
);

export default router;

