import { Router } from 'express';
import { CatiAcQcStatisticsController } from '@/controllers/cati-ac-qc-statistics.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { CatiAcQcStatisticsQueryDto } from '@/dto/cati-ac-qc-statistics.dto';

const router = Router();
const catiAcQcStatisticsController = new CatiAcQcStatisticsController();

/**
 * @swagger
 * /api/cati/ac-qc-statistics:
 *   get:
 *     summary: Get CATI AC QC statistics
 *     description: |
 *       Get AC-wise QC statistics for CATI surveys including:
 *       - Sample size per AC
 *       - QC assignments and completion status
 *       - QC pass/fail/pending counts
 *       - Checker IDs for pending QC work
 *       
 *       **Pagination available**
 *     tags: [CATI - AC QC Statistics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by specific AC code
 *         example: 1
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *         example: 1
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: Filter by QC user ID
 *         example: 114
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
 *           maximum: 300
 *         description: Number of items per page (takes precedence over page_size)
 *         example: 20
 *       - in: query
 *         name: page_size
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page (used if limit not provided)
 *         example: 20
 *     responses:
 *       200:
 *         description: AC QC statistics retrieved successfully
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
 *                         description: AC code
 *                         example: 1
 *                       ac_name:
 *                         type: string
 *                         description: AC name
 *                         example: "Mekliganj"
 *                       agency_name:
 *                         type: string
 *                         nullable: true
 *                         description: Agency name
 *                         example: "Ajit Barman"
 *                       sample:
 *                         type: number
 *                         description: Total sample size for this AC
 *                         example: 240
 *                       checker_ids:
 *                         type: string
 *                         description: "Comma-separated list of QC user IDs with pending QC work for this AC"
 *                         example: "114"
 *                       allotted:
 *                         type: number
 *                         description: Total QC assignments for this AC
 *                         example: 142
 *                       completed:
 *                         type: number
 *                         description: Total QC completed (accepted + rejected)
 *                         example: 140
 *                       accepted:
 *                         type: number
 *                         description: Total QC accepted
 *                         example: 65
 *                       rejected:
 *                         type: number
 *                         description: Total QC rejected
 *                         example: 75
 *                       under_qc:
 *                         type: number
 *                         description: Total QC pending
 *                         example: 2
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
 *                 message:
 *                   type: string
 *                   example: "CATI AC QC statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *             example:
 *               success: true
 *               data:
 *                 - ac_code: 1
 *                   ac_name: "Mekliganj"
 *                   agency_name: "Ajit Barman"
 *                   sample: 240
 *                   checker_ids: "114"
 *                   allotted: 142
 *                   completed: 140
 *                   accepted: 65
 *                   rejected: 75
 *                   under_qc: 2
 *               pagination:
 *                 current_page: 1
 *                 total_pages: 5
 *                 total_count: 100
 *                 page_size: 20
 *                 has_next: true
 *                 has_previous: false
 *               message: "CATI AC QC statistics retrieved successfully"
 *               timestamp: "2025-10-17T10:00:00.000Z"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/ac-qc-statistics',
  requireAuthMiddleware,
  validateQuery(CatiAcQcStatisticsQueryDto),
  catiAcQcStatisticsController.getCatiAcQcStatistics
);

export default router;
