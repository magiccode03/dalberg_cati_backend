import { Router } from 'express';
import { UnifiedUserStatisticsController } from '@/controllers/unified-user-statistics.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { UnifiedUserStatisticsQueryDto } from '@/dto/unified-user-statistics.dto';

const router = Router();
const unifiedUserStatisticsController = new UnifiedUserStatisticsController();

/**
 * @swagger
 * /api/cati/unified-user-statistics:
 *   get:
 *     summary: Get unified user statistics (telecallers and QC users combined)
 *     description: |
 *       Retrieves comprehensive statistics for both telecallers and QC users with AC-wise breakdown.
 *       Combines data from multiple APIs into a single unified response.
 *       
 *       **Filter Logic:**
 *       - If fill_form is provided: Returns telecallers with fill_form=0 or 1
 *       - If qc is provided: Returns QC users with qc=0 or 1
 *       - If both provided: Returns both telecallers and QC users
 *       - If neither provided: Returns all users (telecallers + QC users)
 *       
 *       **Telecaller Metrics:**
 *       - total_assigned: Total interviews assigned
 *       - total_call_attempted: Calls with status > 0
 *       - total_call_pending: Calls with status = 0
 *       - AC-wise breakdown with same metrics
 *       
 *       **QC User Metrics:**
 *       - total_assigned: Total QC assignments
 *       - total_qc_pass: QC status = 1 (Pass)
 *       - total_qc_fail: QC status = 2 (Fail)
 *       - total_qc_pending: QC status = 3 (Pending)
 *       - AC-wise breakdown with same metrics
 *       
 *       **Database:**
 *       - Database: cati_survey (teleform_user table)
 *       - Database: bh202504 (agency table for names)
 *       - Table: cati_survey_calling_interview (for statistics)
 *       - Table: survey_master_ac (for AC names)
 *       
 *       **Pagination available**
 *     tags: [CATI - Unified User Statistics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fill_form
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: "Filter telecallers by fill_form status (1=active telecaller, 0=inactive)"
 *         example: 1
 *       - in: query
 *         name: qc
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: "Filter QC users by qc status (1=active QC user, 0=inactive)"
 *         example: 1
 *       - in: query
 *         name: data_entry
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: "Filter Data Entry users by data entry status (1=active data entry user, 0=inactive)"
 *         example: 1
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *         example: 1
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter statistics by specific AC code
 *         example: 1
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by specific teleform user ID
 *         example: 1003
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
 *           enum: [0, 1]
 *         description: "Filter by user status (1=active, 0=inactive)"
 *         example: 1
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or mobile number
 *         example: "John"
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
 *           default: 20
 *         description: "Number of users per page"
 *         example: 20
 *       - in: query
 *         name: page_size
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 20
 *         description: "Number of users per page (alternative to limit)"
 *         example: 20
 *     responses:
 *       200:
 *         description: Unified user statistics retrieved successfully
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
 *                       example: 1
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
 *                       example: false
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       user_id:
 *                         type: number
 *                         description: User ID (teleform_user_id)
 *                         example: 131
 *                       user_name:
 *                         type: string
 *                         description: User name
 *                         example: "John Doe"
 *                       mobile_number:
 *                         type: string
 *                         description: Mobile number
 *                         example: "9876543210"
 *                       user_type:
 *                         type: string
 *                         enum: [telecaller, qc_user]
 *                         description: "Type of user (automatically determined based on data)"
 *                         example: "telecaller"
 *                       agency_id:
 *                         type: number
 *                         nullable: true
 *                         description: Agency ID
 *                         example: 1
 *                       agency_name:
 *                         type: string
 *                         nullable: true
 *                         description: Agency name
 *                         example: "Parbhat"
 *                       status:
 *                         type: number
 *                         description: "User status (1=active, 0=inactive)"
 *                         example: 1
 *                       total_assigned:
 *                         type: number
 *                         description: Total interviews/QC assignments
 *                         example: 450
 *                       total_call_attempted:
 *                         type: number
 *                         description: "Total calls attempted (telecaller only)"
 *                         example: 350
 *                       total_call_pending:
 *                         type: number
 *                         description: "Total calls pending (telecaller only)"
 *                         example: 100
 *                       total_qc_pass:
 *                         type: number
 *                         description: "Total QC pass (QC user only)"
 *                         example: 120
 *                       total_qc_fail:
 *                         type: number
 *                         description: "Total QC fail (QC user only)"
 *                         example: 30
 *                       total_qc_pending:
 *                         type: number
 *                         description: "Total QC pending (QC user only)"
 *                         example: 50
 *                       ac_wise_statistics:
 *                         type: array
 *                         description: AC-wise breakdown
 *                         items:
 *                           type: object
 *                           properties:
 *                             ac_code:
 *                               type: number
 *                               example: 1
 *                             ac_name:
 *                               type: string
 *                               example: "Valmiki Nagar"
 *                             total_assigned:
 *                               type: number
 *                               example: 150
 *                             call_attempted:
 *                               type: number
 *                               description: "For telecallers"
 *                               example: 120
 *                             call_pending:
 *                               type: number
 *                               description: "For telecallers"
 *                               example: 30
 *                             qc_pass:
 *                               type: number
 *                               description: "For QC users"
 *                               example: 100
 *                             qc_fail:
 *                               type: number
 *                               description: "For QC users"
 *                               example: 25
 *                             qc_pending:
 *                               type: number
 *                               description: "For QC users"
 *                               example: 25
 *                 message:
 *                   type: string
 *                   example: "Unified user statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *             example:
 *               success: true
 *               data:
 *                 - user_id: 131
 *                   user_name: "John Doe"
 *                   mobile_number: "9876543210"
 *                   user_type: "telecaller"
 *                   agency_id: 1
 *                   agency_name: "Parbhat"
 *                   status: 1
 *                   total_assigned: 450
 *                   total_call_attempted: 350
 *                   total_call_pending: 100
 *                   ac_wise_statistics:
 *                     - ac_code: 1
 *                       ac_name: "Valmiki Nagar"
 *                       total_assigned: 150
 *                       call_attempted: 120
 *                       call_pending: 30
 *                     - ac_code: 2
 *                       ac_name: "Ramnagar"
 *                       total_assigned: 300
 *                       call_attempted: 230
 *                       call_pending: 70
 *                 - user_id: 1003
 *                   user_name: "Jane Smith"
 *                   mobile_number: "9876543211"
 *                   user_type: "qc_user"
 *                   agency_id: 1
 *                   agency_name: "Parbhat"
 *                   status: 1
 *                   total_assigned: 200
 *                   total_qc_pass: 150
 *                   total_qc_fail: 30
 *                   total_qc_pending: 20
 *                   ac_wise_statistics:
 *                     - ac_code: 1
 *                       ac_name: "Valmiki Nagar"
 *                       total_assigned: 100
 *                       qc_pass: 75
 *                       qc_fail: 15
 *                       qc_pending: 10
 *               pagination:
 *                 current_page: 1
 *                 total_pages: 5
 *                 total_count: 100
 *                 page_size: 20
 *                 has_next: true
 *                 has_previous: false
 *               message: "Unified user statistics retrieved successfully"
 *               timestamp: "2025-10-17T10:00:00.000Z"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/unified-user-statistics',
  requireAuthMiddleware,
  validateQuery(UnifiedUserStatisticsQueryDto),
  unifiedUserStatisticsController.getUnifiedUserStatistics
);

export default router;

