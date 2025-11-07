import { Router } from 'express';
import { qcDataEntryListController } from '@/controllers/qc-data-entry-list.controller';
import { authenticateMiddleware } from '@/middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/cati/qc/data-entry-list:
 *   get:
 *     summary: Get QC data entry list for CATI interviews
 *     description: Retrieves a paginated list of CATI interviews with data_entry_status = 0 and data_entry_user matching teleform_user.teleform_user_id, grouped by data entry user
 *     tags: [Data Entry Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: data_entry_user
 *         schema:
 *           type: integer
 *         description: Filter by specific data entry user ID
 *         example: 998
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
 *         description: QC data entry list retrieved successfully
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
 *                           data_entry_user:
 *                             type: integer
 *                             example: 998
 *                           ac_code:
 *                             type: integer
 *                             example: 126
 *                           ac_name:
 *                             type: string
 *                             example: "Sample AC"
 *                           phone:
 *                             type: string
 *                             example: "9810715477"
 *                           data_entry_status:
 *                             type: integer
 *                             example: 0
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
 *                         by_data_entry_user:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               data_entry_user:
 *                                 type: integer
 *                                 example: 998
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
router.get('/data-entry-list', authenticateMiddleware, qcDataEntryListController.getQcDataEntryList);

export default router;
