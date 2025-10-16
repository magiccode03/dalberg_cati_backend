import { Router } from 'express';
import { QcUserWiseDataController } from '@/controllers/qc-user-wise-data.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { QcUserWiseDataQueryDto } from '@/dto/qc-user-wise-data.dto';

const router = Router();
const qcUserWiseDataController = new QcUserWiseDataController();

/**
 * @swagger
 * /api/capi/interview/qc-user-wise-data:
 *   get:
 *     summary: Get QC user wise interview statistics
 *     description: |
 *       Retrieves interview statistics grouped by QC user.
 *       Joins qc_user and interview tables.
 *       
 *       **Metrics Provided:**
 *       - Caller Name (from qc_user)
 *       - QC ID
 *       - Audio QC Completed (audio_qc_status < 3)
 *       - Audio QC Pass (audio_qc_status = 1)
 *       - Audio QC Fail (audio_qc_status = 2)
 *       - Audio QC Pending (audio_qc_status = 3 or audio_qc = 0)
 *       - Assigned ACs (distinct ac_code and ac_name)
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Tables: interview (main), qc_user
 *       - Join: qc_user.qc_id = interview.qc_id
 *       
 *       **No pagination - returns all QC users**
 *     tags: [QC User Wise Data]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: qc_code
 *         schema:
 *           type: integer
 *         description: Filter by QC code
 *         example: 1
 *       - in: query
 *         name: ac_id
 *         schema:
 *           type: integer
 *         description: Filter by Assembly Constituency ID
 *         example: 1
 *       - in: query
 *         name: qc_user_status
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by QC user status (0=Inactive, 1=Active)
 *         example: 1
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD) for audio_qc_assigned_date filter (legacy)
 *         example: "2025-10-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD) for audio_qc_assigned_date filter (legacy)
 *         example: "2025-10-12"
 *       - in: query
 *         name: audio_qc_assigned_date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for audio_qc_assigned_date filter
 *         example: "2025-10-01"
 *       - in: query
 *         name: audio_qc_assigned_date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for audio_qc_assigned_date filter
 *         example: "2025-10-12"
 *       - in: query
 *         name: audio_qc_complete_date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for audio_qc_complete_date filter
 *         example: "2025-10-01"
 *       - in: query
 *         name: audio_qc_complete_date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for audio_qc_complete_date filter
 *         example: "2025-10-12"
 *     responses:
 *       200:
 *         description: QC user wise data retrieved successfully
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
 *                       caller_name:
 *                         type: string
 *                         example: "Tanishka"
 *                       qc_id:
 *                         type: number
 *                         example: 100
 *                       audio_qc_total:
 *                         type: number
 *                         description: Total count of interviews assigned to QC
 *                         example: 500
 *                       audio_qc_completed:
 *                         type: number
 *                         description: Count where audio_qc_status < 3
 *                         example: 300
 *                       audio_qc_pass:
 *                         type: number
 *                         description: Count where audio_qc_status = 1
 *                         example: 50
 *                       audio_qc_fail:
 *                         type: number
 *                         description: Count where audio_qc_status = 2
 *                         example: 50
 *                       audio_qc_pending:
 *                         type: number
 *                         description: Count where audio_qc_status = 3 or audio_qc = 0
 *                         example: 100
 *                       assigned_ac:
 *                         type: array
 *                         description: List of ACs assigned to this QC user with AC-wise statistics
 *                         items:
 *                           type: object
 *                           properties:
 *                             ac_code:
 *                               type: number
 *                               example: 1
 *                             ac_name:
 *                               type: string
 *                               example: "Chopra"
 *                             audio_qc_total:
 *                               type: number
 *                               example: 500
 *                             audio_qc_completed:
 *                               type: number
 *                               example: 300
 *                             audio_qc_pass:
 *                               type: number
 *                               example: 50
 *                             audio_qc_fail:
 *                               type: number
 *                               example: 50
 *                             audio_qc_pending:
 *                               type: number
 *                               example: 100
 *                 message:
 *                   type: string
 *                   example: "QC user wise data retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview/qc-user-wise-data',
  requireAuthMiddleware,
  validateQuery(QcUserWiseDataQueryDto),
  qcUserWiseDataController.getQcUserWiseData
);

export default router;

