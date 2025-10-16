import { Router } from 'express';
import { qcPendingInterviewsController } from '@/controllers/qc-pending-interviews.controller';
import { authenticateMiddleware } from '@/middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/cati/qc/pending-interviews:
 *   get:
 *     summary: Get QC teleform user-wise CATI interviews list pending for QC
 *     description: Retrieves a paginated list of CATI interviews that are pending for QC (qc_status = 3), grouped by QC teleform user ID
 *     tags: [CATI QC Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: qc_teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by specific QC teleform user ID
 *         example: 1024
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 126
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter interviews from this date (YYYY-MM-DD)
 *         example: "2025-01-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter interviews until this date (YYYY-MM-DD)
 *         example: "2025-01-31"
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
 *         description: Number of interviews per page
 *         example: 20
 *     responses:
 *       200:
 *         description: QC pending interviews retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Data fetched successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     interviews:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 421
 *                           qc_teleform_user_id:
 *                             type: integer
 *                             example: 1024
 *                           ac_code:
 *                             type: integer
 *                             example: 126
 *                           ac_name:
 *                             type: string
 *                             example: "Sample AC"
 *                           phone:
 *                             type: string
 *                             example: "9810715477"
 *                           status:
 *                             type: integer
 *                             example: 2
 *                           qc_status:
 *                             type: integer
 *                             example: 3
 *                           qc_assign_date:
 *                             type: string
 *                             example: "2025-01-15"
 *                           updated_at:
 *                             type: integer
 *                             example: 1736784000
 *                           # ... other CATI interview fields
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         current_page:
 *                           type: integer
 *                           example: 1
 *                         total_pages:
 *                           type: integer
 *                           example: 5
 *                         total_count:
 *                           type: integer
 *                           example: 100
 *                         limit:
 *                           type: integer
 *                           example: 20
 *                         has_next:
 *                           type: boolean
 *                           example: true
 *                         has_previous:
 *                           type: boolean
 *                           example: false
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_pending:
 *                           type: integer
 *                           example: 150
 *                         by_qc_user:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               qc_teleform_user_id:
 *                                 type: integer
 *                                 example: 1024
 *                               count:
 *                                 type: integer
 *                                 example: 75
 *                         by_ac:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               ac_code:
 *                                 type: integer
 *                                 example: 126
 *                               ac_name:
 *                                 type: string
 *                                 example: "Sample AC"
 *                               count:
 *                                 type: integer
 *                                 example: 50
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
 *                 message:
 *                   type: string
 *                   example: "Validation failed"
 *                 error:
 *                   type: string
 *                   example: "Invalid date format"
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
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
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
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
router.get('/pending-interviews', authenticateMiddleware, qcPendingInterviewsController.getQcPendingInterviews);

export default router;
