import { Router } from 'express';
import { AcQcStatisticsController } from '@/controllers/ac-qc-statistics.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { AcQcStatisticsQueryDto } from '@/dto/ac-qc-statistics.dto';

const router = Router();
const acQcStatisticsController = new AcQcStatisticsController();

/**
 * @swagger
 * /api/capi/ac-qc-statistics:
 *   get:
 *     summary: Get AC-wise QC statistics
 *     description: |
 *       Retrieves QC statistics for each Assembly Constituency (AC).
 *       Shows sample target, assigned QC checkers, allotted interviews, completed, accepted, rejected, and under QC counts.
 *       
 *       **Columns:**
 *       - S.No: Serial number
 *       - AC Code: Assembly Constituency code
 *       - Name: AC name
 *       - Agency Name: Name of the agency assigned to the AC
 *       - Sample: Sample target for the AC
 *       - Checker: Comma-separated list of QC user IDs with pending QC work for this AC
 *       - Allotted: Total interviews assigned to QC
 *       - Completed: Interviews where QC is completed (audio_qc > 0 and audio_qc_status < 3)
 *       - Accepted: Interviews where QC status = 1 (Pass)
 *       - Rejected: Interviews where QC status = 2 (Fail)
 *       - Under QC: Interviews where QC status = 3 (Pending)
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Tables: master_ac, agency, interview
 *       - Joins: master_ac.agency_id = agency.id, master_ac.ac_code = interview.ac_code
 *       
 *       **Pagination available**
 *     tags: [CAPI - AC QC Statistics]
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
 *         description: Filter by QC user ID (shows only ACs where this QC user has assignments)
 *         example: 109
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: page_size
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 300
 *           default: 20
 *         description: Number of ACs per page (alternative to limit, max 300)
 *         example: 20
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 300
 *           default: 20
 *         description: "Number of ACs per page (alternative to page_size, takes precedence, max 300)"
 *         example: 300
 *     responses:
 *       200:
 *         description: AC-wise QC statistics retrieved successfully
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
 *                       example: 15
 *                     total_count:
 *                       type: number
 *                       example: 294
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
 *                       ac_code:
 *                         type: number
 *                         description: AC code
 *                         example: 1
 *                       ac_name:
 *                         type: string
 *                         description: AC name
 *                         example: "Valmiki Nagar"
 *                       agency_name:
 *                         type: string
 *                         nullable: true
 *                         description: Agency name
 *                         example: "Parbhat"
 *                       sample:
 *                         type: number
 *                         description: Sample target
 *                         example: 300
 *                       checker_ids:
 *                         type: string
 *                         description: "Comma-separated QC user IDs with pending QC work"
 *                         example: "122, 116"
 *                       allotted:
 *                         type: number
 *                         description: Total interviews allotted to QC
 *                         example: 330
 *                       completed:
 *                         type: number
 *                         description: QC completed interviews
 *                         example: 319
 *                       accepted:
 *                         type: number
 *                         description: QC accepted/pass interviews
 *                         example: 310
 *                       rejected:
 *                         type: number
 *                         description: QC rejected/fail interviews
 *                         example: 9
 *                       under_qc:
 *                         type: number
 *                         description: Interviews under QC (pending)
 *                         example: 11
 *                 message:
 *                   type: string
 *                   example: "AC-wise QC statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *             example:
 *               success: true
 *               data:
 *                 - ac_code: 0
 *                   ac_name: "Bihar"
 *                   agency_name: null
 *                   sample: 300
 *                   checker_ids: "-"
 *                   allotted: 0
 *                   completed: 0
 *                   accepted: 0
 *                   rejected: 0
 *                   under_qc: 0
 *                 - ac_code: 1
 *                   ac_name: "Valmiki Nagar"
 *                   agency_name: "Parbhat"
 *                   sample: 300
 *                   checker_ids: "122, 116"
 *                   allotted: 330
 *                   completed: 319
 *                   accepted: 310
 *                   rejected: 9
 *                   under_qc: 11
 *                 - ac_code: 2
 *                   ac_name: "Ramnagar (SC)"
 *                   agency_name: "Parbhat"
 *                   sample: 300
 *                   checker_ids: "101, 127, 139"
 *                   allotted: 395
 *                   completed: 376
 *                   accepted: 346
 *                   rejected: 30
 *                   under_qc: 19
 *               pagination:
 *                 current_page: 1
 *                 total_pages: 15
 *                 total_count: 294
 *                 page_size: 20
 *                 has_next: true
 *                 has_previous: false
 *               message: "AC-wise QC statistics retrieved successfully"
 *               timestamp: "2025-10-17T06:00:00.000Z"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/ac-qc-statistics',
  requireAuthMiddleware,
  validateQuery(AcQcStatisticsQueryDto),
  acQcStatisticsController.getAcQcStatistics
);

export default router;

