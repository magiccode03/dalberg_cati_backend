import { Router } from 'express';
import { QcUserAssignmentController } from '@/controllers/qc-user-assignment.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { QcUserAssignmentQueryDto } from '@/dto/qc-user-assignment.dto';

const router = Router();
const qcUserAssignmentController = new QcUserAssignmentController();

/**
 * @swagger
 * /api/capi/qc-user-assignments:
 *   get:
 *     summary: Get QC user assignments with AC and interviewer details
 *     description: |
 *       Retrieves QC user assignments showing which interviewers are assigned to each QC user per AC.
 *       Data is grouped by QC user, then by AC code and interviewer ID.
 *       
 *       **Use Case:**
 *       - Display QC user assignments in a table with rowspan for QC users
 *       - Show AC-wise interviewer assignments for each QC user
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Tables: interview, qc_user, master_ac
 *       - Joins: interview.qc_id = qc_user.qc_id, interview.ac_code = master_ac.ac_code
 *       
 *       **No pagination - returns all assignments**
 *     tags: [CAPI - QC User Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: Filter by QC user ID
 *         example: 109
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 1
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: integer
 *         description: Filter by interviewer (teleform user) ID
 *         example: 101
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 2
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 20
 *         description: Number of QC users per page
 *         example: 20
 *     responses:
 *       200:
 *         description: QC user assignments retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     current_page:
 *                       type: number
 *                       example: 2
 *                     total_pages:
 *                       type: number
 *                       example: 5
 *                     total_count:
 *                       type: number
 *                       example: 100
 *                     page_size:
 *                       type: number
 *                       example: 20
 *                     has_next:
 *                       type: boolean
 *                       example: true
 *                     has_previous:
 *                       type: boolean
 *                       example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       qc_id:
 *                         type: number
 *                         description: QC user ID
 *                         example: 109
 *                       qc_user_name:
 *                         type: string
 *                         description: QC user name
 *                         example: "Kundan"
 *                       assignments:
 *                         type: array
 *                         description: List of AC and interviewer assignments
 *                         items:
 *                           type: object
 *                           properties:
 *                             ac_code:
 *                               type: number
 *                               description: Assembly Constituency code
 *                               example: 1
 *                             ac_name:
 *                               type: string
 *                               description: Assembly Constituency name
 *                               example: "Valmiki Nagar"
 *                             interviewer_id:
 *                               type: number
 *                               description: Interviewer (teleform user) ID
 *                               example: 101
 *                             qc_pending:
 *                               type: number
 *                               description: Number of pending QC interviews
 *                               example: 25
 *                             qc_completed:
 *                               type: number
 *                               description: Number of completed QC interviews
 *                               example: 75
 *                             qc_total:
 *                               type: number
 *                               description: Total number of interviews assigned to QC
 *                               example: 100
 *                 message:
 *                   type: string
 *                   example: "QC user assignments retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *             example:
 *               success: true
 *               data:
 *                 - qc_id: 109
 *                   qc_user_name: "Kundan"
 *                   assignments:
 *                     - ac_code: 1
 *                       ac_name: "Valmiki Nagar"
 *                       interviewer_id: 101
 *                       qc_pending: 25
 *                       qc_completed: 75
 *                       qc_total: 100
 *                     - ac_code: 1
 *                       ac_name: "Valmiki Nagar"
 *                       interviewer_id: 102
 *                       qc_pending: 30
 *                       qc_completed: 70
 *                       qc_total: 100
 *                     - ac_code: 1
 *                       ac_name: "Valmiki Nagar"
 *                       interviewer_id: 104
 *                       qc_pending: 20
 *                       qc_completed: 80
 *                       qc_total: 100
 *                 - qc_id: 120
 *                   qc_user_name: "Supriya"
 *                   assignments:
 *                     - ac_code: 132
 *                       ac_name: "Warisnagar"
 *                       interviewer_id: 1182
 *                       qc_pending: 15
 *                       qc_completed: 85
 *                       qc_total: 100
 *                     - ac_code: 132
 *                       ac_name: "Warisnagar"
 *                       interviewer_id: 4002
 *                       qc_pending: 10
 *                       qc_completed: 90
 *                       qc_total: 100
 *               message: "QC user assignments retrieved successfully"
 *               timestamp: "2025-10-17T08:00:00.000Z"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/qc-user-assignments',
  requireAuthMiddleware,
  validateQuery(QcUserAssignmentQueryDto),
  qcUserAssignmentController.getQcUserAssignments
);

export default router;

