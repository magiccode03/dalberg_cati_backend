import { Router } from 'express';
import { AcDetailsController } from '@/controllers/ac-details.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

const router = Router();
const acDetailsController = new AcDetailsController();

/**
 * @swagger
 * tags:
 *   name: AC Details
 *   description: Assembly Constituency details with QC statistics
 */

/**
 * @swagger
 * /api/capi/interviews/ac-details/{qc_type}:
 *   get:
 *     summary: Get AC list with QC statistics
 *     description: |
 *       Retrieves Assembly Constituency (AC) list with interview and QC statistics.
 *       
 *       **Data Sources:**
 *       - master_ac table: AC codes and names
 *       - interview table: Interview statistics
 *       
 *       **QC Types:**
 *       - **audio**: Audio QC statistics (audio_qc_status)
 *       - **gps**: GPS QC statistics (gps_qc_status)
 *       
 *       **Statistics Include:**
 *       - Total interviews per AC
 *       - Assigned vs Not assigned interviews
 *       - Pass/Fail/Pending counts based on QC status
 *       
 *       **QC Status Values:**
 *       - 1 = Pass
 *       - 2 = Fail
 *       - 3 = Pending
 *     tags: [AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: qc_type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [audio, gps]
 *         description: Type of QC (audio or gps)
 *         example: audio
 *     responses:
 *       200:
 *         description: AC details retrieved successfully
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
 *                       ac_code:
 *                         type: number
 *                         example: 103
 *                       ac_name:
 *                         type: string
 *                         example: "AC Name"
 *                       total_interviews:
 *                         type: number
 *                         description: Total interviews for this AC
 *                         example: 500
 *                       total_assigned:
 *                         type: number
 *                         description: Interviews with qc_id assigned
 *                         example: 300
 *                       total_not_assigned:
 *                         type: number
 *                         description: Interviews with qc_id = null
 *                         example: 200
 *                       total_pass:
 *                         type: number
 *                         description: Interviews with QC status = 1 (Pass)
 *                         example: 250
 *                       total_fail:
 *                         type: number
 *                         description: Interviews with QC status = 2 (Fail)
 *                         example: 30
 *                       total_pending:
 *                         type: number
 *                         description: Interviews with QC status = 3 (Pending)
 *                         example: 20
 *                 message:
 *                   type: string
 *                   example: "AC details for audio QC retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid QC type
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Server error
 */
router.get('/interviews/ac-details/:qc_type',
  requireAuthMiddleware,
  acDetailsController.getAcDetails
);

/**
 * @swagger
 * /api/capi/interviews/ac-details/{qc_type}/{ac_code}:
 *   get:
 *     summary: Get specific AC details by AC code
 *     description: Retrieves detailed statistics for a specific Assembly Constituency
 *     tags: [AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: qc_type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [audio, gps]
 *         description: Type of QC (audio or gps)
 *         example: audio
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *         example: 103
 *     responses:
 *       200:
 *         description: AC details retrieved successfully
 *       400:
 *         description: Bad request - Invalid parameters
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: AC not found
 *       500:
 *         description: Server error
 */
router.get('/interviews/ac-details/:qc_type/:ac_code',
  requireAuthMiddleware,
  acDetailsController.getAcDetailsByCode
);

export default router;

