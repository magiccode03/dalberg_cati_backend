import { Router } from 'express';
import { CatiAcProgressReportController } from '@/controllers/cati-ac-progress-report.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { CatiAcProgressReportQueryDto } from '@/dto/cati-ac-progress-report.dto';

const router = Router();
const catiAcProgressReportController = new CatiAcProgressReportController();

/**
 * @swagger
 * tags:
 *   name: CATI AC Progress Report
 *   description: CATI Database - AC Progress Report with Call Metrics and Duration Analysis
 */

/**
 * @swagger
 * /api/cati/ac-progress-report:
 *   get:
 *     summary: Get CATI AC progress report with optional filters
 *     description: Retrieve AC-wise progress report including call attempts, connected calls (30+ seconds), and successful calls (180+ seconds)
 *     tags: [CATI AC Progress Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by specific Assembly Constituency code
 *         example: 105
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name (partial match)
 *         example: "Kolkata"
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD)
 *         example: "2025-01-15"
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD)
 *         example: "2025-01-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD)
 *         example: "2025-01-15"
 *     responses:
 *       200:
 *         description: CATI AC progress report retrieved successfully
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
 *                         type: integer
 *                         description: Assembly Constituency code
 *                         example: 105
 *                       ac_name:
 *                         type: string
 *                         description: Assembly Constituency name
 *                         example: "Kolkata North"
 *                       district_name:
 *                         type: string
 *                         description: District name
 *                         example: "Kolkata"
 *                       call_attempt:
 *                         type: integer
 *                         description: Total number of call attempts
 *                         example: 2847
 *                       call_connected:
 *                         type: integer
 *                         description: Number of connected calls (talk_duration >= 30 seconds)
 *                         example: 1256
 *                       success:
 *                         type: integer
 *                         description: Number of successful calls (talk_duration >= 180 seconds)
 *                         example: 456
 *                       total_records:
 *                         type: integer
 *                         description: Total count of call_reports records
 *                         example: 2847
 *                       pass:
 *                         type: integer
 *                         description: Count where qc_status = 1 and status = 2
 *                         example: 350
 *                       under_qc:
 *                         type: integer
 *                         description: Count where (qc_status = 3 or qc_status IS NULL) and status = 2
 *                         example: 50
 *                       qc_rejected:
 *                         type: integer
 *                         description: Count where qc_status = 2 and status = 2
 *                         example: 20
 *                       short_interview:
 *                         type: integer
 *                         description: Count where call_reports.talk_duration <= 180 and status = 2
 *                         example: 30
 *                       total_caller_data:
 *                         type: integer
 *                         description: Count from caller_master_data where status IN (0, 1)
 *                         example: 5000
 *                       total_caller_available:
 *                         type: integer
 *                         description: Count from caller_master_data where status = 1
 *                         example: 3000
 *                 message:
 *                   type: string
 *                   example: "CATI AC progress report retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/',
  requireAuthMiddleware,
  validateQuery(CatiAcProgressReportQueryDto),
  catiAcProgressReportController.getCatiAcProgressReport
);

/**
 * @swagger
 * /api/cati/ac-progress-report/dqm:
 *   get:
 *     summary: Get CATI Dqm AC progress report with optional filters
 *     description: Retrieve AC-wise progress report including call attempts, connected calls (30+ seconds), and successful calls (180+ seconds)
 *     tags: [CATI AC Progress Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by specific Assembly Constituency code
 *         example: 105
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name (partial match)
 *         example: "Kolkata"
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD)
 *         example: "2025-01-15"
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD)
 *         example: "2025-01-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD)
 *         example: "2025-01-15"
 *     responses:
 *       200:
 *         description: CATI Dqm AC progress report retrieved successfully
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
 *                         type: integer
 *                         description: Assembly Constituency code
 *                         example: 105
 *                       ac_name:
 *                         type: string
 *                         description: Assembly Constituency name
 *                         example: "Kolkata North"
 *                       district_name:
 *                         type: string
 *                         description: District name
 *                         example: "Kolkata"
 *                       call_attempt:
 *                         type: integer
 *                         description: Total number of call attempts
 *                         example: 2847
 *                       call_connected:
 *                         type: integer
 *                         description: Number of connected calls (talk_duration >= 30 seconds)
 *                         example: 1256
 *                       success:
 *                         type: integer
 *                         description: Number of successful calls (talk_duration >= 180 seconds)
 *                         example: 456
 *                       total_records:
 *                         type: integer
 *                         description: Total count of call_reports records
 *                         example: 2847
 *                       pass:
 *                         type: integer
 *                         description: Count where qc_status = 1 and status = 2
 *                         example: 350
 *                       under_qc:
 *                         type: integer
 *                         description: Count where (qc_status = 3 or qc_status IS NULL) and status = 2
 *                         example: 50
 *                       qc_rejected:
 *                         type: integer
 *                         description: Count where qc_status = 2 and status = 2
 *                         example: 20
 *                       short_interview:
 *                         type: integer
 *                         description: Count where call_reports.talk_duration <= 180 and status = 2
 *                         example: 30
 *                       total_caller_data:
 *                         type: integer
 *                         description: Count from caller_master_data where status IN (0, 1)
 *                         example: 5000
 *                       total_caller_available:
 *                         type: integer
 *                         description: Count from caller_master_data where status = 1
 *                         example: 3000
 *                 message:
 *                   type: string
 *                   example: "CATI AC progress report retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/dqm',
  requireAuthMiddleware,
  validateQuery(CatiAcProgressReportQueryDto),
  catiAcProgressReportController.getCatiDqmAcProgressReport
);

/**
 * @swagger
 * /api/cati/ac-progress-report/all:
 *   get:
 *     summary: Get all CATI AC progress report without parameters
 *     description: Retrieve all AC progress reports without any filters
 *     tags: [CATI AC Progress Report]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All CATI AC progress report retrieved successfully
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
 *                         type: integer
 *                         description: Assembly Constituency code
 *                         example: 105
 *                       ac_name:
 *                         type: string
 *                         description: Assembly Constituency name
 *                         example: "Kolkata North"
 *                       district_name:
 *                         type: string
 *                         description: District name
 *                         example: "Kolkata"
 *                       call_attempt:
 *                         type: integer
 *                         description: Total number of call attempts
 *                         example: 2847
 *                       call_connected:
 *                         type: integer
 *                         description: Number of connected calls (talk_duration >= 30 seconds)
 *                         example: 1256
 *                       success:
 *                         type: integer
 *                         description: Number of successful calls (talk_duration >= 180 seconds)
 *                         example: 456
 *                       total_records:
 *                         type: integer
 *                         description: Total count of call_reports records
 *                         example: 2847
 *                       pass:
 *                         type: integer
 *                         description: Count where qc_status = 1 and status = 2
 *                         example: 350
 *                       under_qc:
 *                         type: integer
 *                         description: Count where (qc_status = 3 or qc_status IS NULL) and status = 2
 *                         example: 50
 *                       qc_rejected:
 *                         type: integer
 *                         description: Count where qc_status = 2 and status = 2
 *                         example: 20
 *                       short_interview:
 *                         type: integer
 *                         description: Count where call_reports.talk_duration <= 180 and status = 2
 *                         example: 30
 *                       total_caller_data:
 *                         type: integer
 *                         description: Count from caller_master_data where status IN (0, 1)
 *                         example: 5000
 *                       total_caller_available:
 *                         type: integer
 *                         description: Count from caller_master_data where status = 1
 *                         example: 3000
 *                 message:
 *                   type: string
 *                   example: "All CATI AC progress report retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/all',
  requireAuthMiddleware,
  catiAcProgressReportController.getAllCatiAcProgressReport
);

export default router;
