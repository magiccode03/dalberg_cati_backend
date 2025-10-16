import { Router } from 'express';
import { catiQcTeleformUserReportController } from '@/controllers/cati-qc-teleform-user-report.controller';
import { authenticateMiddleware } from '@/middleware/auth';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: CATI QC Teleform User Report
 *   description: API for detailed QC reports for CATI teleform users
 */

/**
 * @swagger
 * /api/cati/qc/teleform-user-reports:
 *   get:
 *     summary: Get detailed QC reports for CATI teleform users (AC-wise breakdown)
 *     description: Retrieve comprehensive QC statistics and performance metrics for teleform users with AC-wise breakdown. Each telecaller will show separate rows for each AC they are assigned to.
 *     tags: [CATI QC Teleform User Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 126
 *       - in: query
 *         name: qc_status
 *         schema:
 *           type: integer
 *           enum: [0, 1, 2, 3]
 *         description: Filter by QC status (0=not assigned, 1=pass, 2=fail, 3=pending)
 *         example: 3
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter reports from this date (YYYY-MM-DD)
 *         example: "2025-10-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter reports until this date (YYYY-MM-DD)
 *         example: "2025-10-31"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: "Page number for pagination (default: 1)"
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *         description: "Number of items per page (default: 20, max: 1000)"
 *         example: 20
 *     responses:
 *       200:
 *         description: QC teleform user reports retrieved successfully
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
 *                   example: "QC teleform user reports retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     reports:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           teleform_user_id:
 *                             type: integer
 *                             example: 1024
 *                           caller_name:
 *                             type: string
 *                             example: "John Doe"
 *                           ac_code:
 *                             type: integer
 *                             example: 126
 *                           ac_name:
 *                             type: string
 *                             example: "Alipurduars"
 *                           total_assigned:
 *                             type: integer
 *                             example: 150
 *                           qc_assign_date:
 *                             type: string
 *                             format: date
 *                             example: "2025-10-01"
 *                           qc_pending:
 *                             type: integer
 *                             example: 45
 *                           qc_pass:
 *                             type: integer
 *                             example: 85
 *                           qc_fail:
 *                             type: integer
 *                             example: 20
 *                           qc_not_assigned:
 *                             type: integer
 *                             example: 0
 *                           qc_completed:
 *                             type: integer
 *                             example: 105
 *                           qc_complete_date:
 *                             type: string
 *                             format: date-time
 *                             example: "2025-10-15T10:30:00.000Z"
 *                           qc_rejection_level:
 *                             type: integer
 *                             nullable: true
 *                             example: 2
 *                           avg_qc_score:
 *                             type: number
 *                             nullable: true
 *                             example: 4.2
 *                           re_qc_assigned:
 *                             type: integer
 *                             example: 10
 *                           re_qc_completed:
 *                             type: integer
 *                             example: 8
 *                           re_qc_pass:
 *                             type: integer
 *                             example: 6
 *                           re_qc_fail:
 *                             type: integer
 *                             example: 2
 *                           avg_qc_time_days:
 *                             type: number
 *                             nullable: true
 *                             example: 2.5
 *                           fastest_qc_days:
 *                             type: number
 *                             nullable: true
 *                             example: 1
 *                           slowest_qc_days:
 *                             type: number
 *                             nullable: true
 *                             example: 5
 *                           last_qc_activity:
 *                             type: string
 *                             format: date-time
 *                             nullable: true
 *                             example: "2025-10-15T10:30:00.000Z"
 *                           active_qc_count:
 *                             type: integer
 *                             example: 45
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_teleform_users:
 *                           type: integer
 *                           example: 25
 *                         total_qc_assigned:
 *                           type: integer
 *                           example: 3750
 *                         total_qc_completed:
 *                           type: integer
 *                           example: 2625
 *                         total_qc_pending:
 *                           type: integer
 *                           example: 1125
 *                         total_qc_pass:
 *                           type: integer
 *                           example: 2125
 *                         total_qc_fail:
 *                           type: integer
 *                           example: 500
 *                         avg_qc_completion_rate:
 *                           type: number
 *                           example: 70.0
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
 *                                 example: "Alipurduars"
 *                               teleform_users:
 *                                 type: integer
 *                                 example: 15
 *                               total_assigned:
 *                                 type: integer
 *                                 example: 2250
 *                               qc_completion_rate:
 *                                 type: number
 *                                 example: 75.5
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/cati/qc/teleform-user-reports/aggregated:
 *   get:
 *     summary: Get aggregated QC reports for CATI teleform users (Overall totals)
 *     description: Retrieve aggregated QC statistics for teleform users across all ACs. Each telecaller shows one row with combined totals from all their assigned ACs.
 *     tags: [CATI QC Teleform User Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: qc_status
 *         schema:
 *           type: integer
 *           enum: [0, 1, 2, 3]
 *         description: Filter by QC status (0=not assigned, 1=pass, 2=fail, 3=pending)
 *         example: 3
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter reports from this date (YYYY-MM-DD)
 *         example: "2025-10-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter reports until this date (YYYY-MM-DD)
 *         example: "2025-10-31"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: "Page number for pagination (default: 1)"
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *         description: "Number of items per page (default: 20, max: 1000)"
 *         example: 20
 *     responses:
 *       200:
 *         description: Aggregated QC teleform user reports retrieved successfully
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
 *                   example: "Aggregated QC teleform user reports retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     reports:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           teleform_user_id:
 *                             type: integer
 *                             example: 1024
 *                           caller_name:
 *                             type: string
 *                             example: "John Doe"
 *                           assigned_acs:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 ac_code:
 *                                   type: integer
 *                                   example: 126
 *                                 ac_name:
 *                                   type: string
 *                                   example: "Alipurduars"
 *                           total_assigned:
 *                             type: integer
 *                             example: 600
 *                           qc_pending:
 *                             type: integer
 *                             example: 90
 *                           qc_pass:
 *                             type: integer
 *                             example: 170
 *                           qc_fail:
 *                             type: integer
 *                             example: 40
 *                           qc_completed:
 *                             type: integer
 *                             example: 210
 *                           avg_qc_score:
 *                             type: number
 *                             nullable: true
 *                             example: 4.2
 *                           avg_qc_time_days:
 *                             type: number
 *                             nullable: true
 *                             example: 2.5
 *                           last_qc_activity:
 *                             type: string
 *                             format: date-time
 *                             nullable: true
 *                             example: "2025-10-15T10:30:00.000Z"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get(
  '/teleform-user-reports',
  authenticateMiddleware,
  catiQcTeleformUserReportController.getQcTeleformUserReports
);

router.get(
  '/teleform-user-reports/aggregated',
  authenticateMiddleware,
  catiQcTeleformUserReportController.getAggregatedQcTeleformUserReports
);

export default router;