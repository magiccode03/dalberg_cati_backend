import { Router } from 'express';
import { authenticateMiddleware } from '@/middleware/auth';
import { 
  getGpsQcRecords, 
  getGpsQcPage, 
  getInterviewDetail, 
  rejectInterview, 
  rejectAllInterviews, 
  passToNextStage 
} from '@/controllers/qc/gps-qc.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: GPS QC
 *   description: GPS Quality Control API for reviewing and validating GPS coordinates of survey interviews
 */

/**
 * @swagger
 * /api/qc/qcchecking/gps-qc:
 *   get:
 *     summary: Get GPS QC pending records list (Index/List View)
 *     description: |
 *       Retrieves a list of pending GPS QC records grouped by enumerator, interview date, and device.
 *       This endpoint filters interviews with status = 30 (STATUS_RECIVIED) and groups them by:
 *       - AC Code
 *       - User ID (Enumerator)
 *       - Interview Date
 *       - Device ID
 *       - Interviewer ID
 *       
 *       **Query Logic:**
 *       - Base query filters interviews with `status = 30` (STATUS_RECIVIED - pending GPS QC)
 *       - Applies filters for `user_id`, `interview_date`, `device_id`
 *       - Groups by: `ac_code`, `user_id`, `interview_date`, `device_id`, `interviewer_id`
 *       - Selects: `ac_code`, `user_id`, `interview_date`, `device_id`, `interviewer_id`, `COUNT(1) as total_interview`
 *       - Orders by: `interview_date DESC`, `user_id ASC`, `device_id ASC`
 *       
 *       **Authentication & Authorization:**
 *       - QC ID Check: The system requires a valid `qc_id` to be set (optional for admin users)
 *       - Permissions: Users with `administrator`, `organizationadmin`, or `organizationdataqcadmin` roles can access all data
 *       - Regular QC users must have a valid `QcUser` record with `status=1`, `gps=1`, and matching `qc_id`
 *       
 *     tags: [GPS QC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: integer
 *         description: Filter by enumerator user ID. Can be a single value or multiple values
 *         example: 123
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by interview date in YYYY-MM-DD format. Can be a single value or multiple values
 *         example: "2024-01-15"
 *       - in: query
 *         name: device_id
 *         schema:
 *           type: string
 *         description: Filter by device ID
 *         example: "ABC123"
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
 *         description: Number of records per page (max 1000)
 *         example: 20
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: QC user ID for permission validation (optional for admin users)
 *         example: 5
 *     responses:
 *       200:
 *         description: GPS QC records retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     dataProvider:
 *                       type: object
 *                       properties:
 *                         models:
 *                           type: array
 *                           description: List of GPS QC records grouped by enumerator, date, and device
 *                           items:
 *                             type: object
 *                             properties:
 *                               ac_code:
 *                                 type: integer
 *                                 description: Assembly Constituency code
 *                                 example: 1
 *                               user_id:
 *                                 type: integer
 *                                 description: Enumerator user ID
 *                                 example: 123
 *                               interview_date:
 *                                 type: string
 *                                 format: date
 *                                 description: Interview date (YYYY-MM-DD)
 *                                 example: "2024-01-15"
 *                               device_id:
 *                                 type: string
 *                                 description: Device ID
 *                                 example: "ABC123"
 *                               interviewer_id:
 *                                 type: string
 *                                 description: Interviewer ID
 *                                 example: "INT001"
 *                               total_interview:
 *                                 type: integer
 *                                 description: Total number of interviews in this group
 *                                 example: 25
 *                         pagination:
 *                           type: object
 *                           properties:
 *                             total_count:
 *                               type: integer
 *                               description: Total number of grouped records
 *                               example: 100
 *                             page_count:
 *                               type: integer
 *                               description: Total number of pages
 *                               example: 5
 *                             current_page:
 *                               type: integer
 *                               description: Current page number
 *                               example: 1
 *                             per_page:
 *                               type: integer
 *                               description: Number of records per page
 *                               example: 20
 *                         sort:
 *                           type: object
 *                           properties:
 *                             field:
 *                               type: string
 *                               example: "interview_date"
 *                             direction:
 *                               type: string
 *                               enum: [ASC, DESC]
 *                               example: "DESC"
 *                     model:
 *                       type: object
 *                       description: Filter model values
 *                       properties:
 *                         user_id:
 *                           type: integer
 *                           nullable: true
 *                           example: 123
 *                         interview_date:
 *                           type: string
 *                           nullable: true
 *                           format: date
 *                           example: "2024-01-15"
 *                         device_id:
 *                           type: string
 *                           nullable: true
 *                           example: "ABC123"
 *                 message:
 *                   type: string
 *                   example: "GPS QC records retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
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
 *       403:
 *         description: Forbidden - User does not have GPS QC permissions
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
 *                   example: "You are Not Allowed to Perform GPS QC"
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
router.get('/', authenticateMiddleware, getGpsQcRecords);

/**
 * @swagger
 * /api/qc/qcchecking/gps-qc/qcpage:
 *   get:
 *     summary: Get GPS QC page data (detailed view with map)
 *     description: |
 *       Displays detailed GPS QC view with map visualization and polling station data.
 *       Returns GPS map data, polling station statistics, enumerator progress, and total interview count.
 *       
 *       **Requirements:**
 *       - At least one filter (ac_code, user_id, interview_date, or device_id) must be provided
 *       - QC ID validation and permission check
 *       
 *     tags: [GPS QC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 1
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: integer
 *         description: Enumerator user ID
 *         example: 123
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Interview date (YYYY-MM-DD)
 *         example: "2024-01-15"
 *       - in: query
 *         name: device_id
 *         schema:
 *           type: string
 *         description: Device ID
 *         example: "ABC123"
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling Station code filter
 *         example: 5
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Interview status filter
 *         example: 30
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: QC user ID for permission validation
 *         example: 5
 *     responses:
 *       200:
 *         description: GPS QC page data retrieved successfully
 *       400:
 *         description: Bad request - Invalid parameters or missing required filters
 *       403:
 *         description: Forbidden - User does not have GPS QC permissions
 *       500:
 *         description: Internal server error
 */
router.get('/qcpage', authenticateMiddleware, getGpsQcPage);

/**
 * @swagger
 * /api/qc/qcchecking/gps-qc/changestatus:
 *   get:
 *     summary: Get interview detail for status change modal
 *     description: Retrieves interview details for GPS QC status change modal popup
 *     tags: [GPS QC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Unique interview server ID
 *         example: 299392
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: QC user ID for permission validation
 *         example: 5
 *     responses:
 *       200:
 *         description: Interview detail retrieved successfully
 *       400:
 *         description: Bad request - Missing server_id
 *       404:
 *         description: Interview not found
 *       403:
 *         description: Forbidden - User does not have GPS QC permissions
 *       500:
 *         description: Internal server error
 */
router.get('/changestatus', authenticateMiddleware, getInterviewDetail);

/**
 * @swagger
 * /api/qc/qcchecking/gps-qc/reject:
 *   post:
 *     summary: Reject a single interview
 *     description: Rejects a single interview in one click. Updates GPS QC status and interview status.
 *     tags: [GPS QC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Unique interview server ID
 *         example: 299392
 *       - in: query
 *         name: qc_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID
 *         example: 5
 *     responses:
 *       200:
 *         description: Interview rejected successfully
 *       400:
 *         description: Bad request - Invalid parameters or interview not rejected
 *       403:
 *         description: Forbidden - User does not have GPS QC permissions
 *       500:
 *         description: Internal server error
 */
router.post('/reject', authenticateMiddleware, rejectInterview);

/**
 * @swagger
 * /api/qc/qcchecking/gps-qc/rejectall:
 *   post:
 *     summary: Reject all interviews matching criteria
 *     description: Rejects all interviews for a specific enumerator, date, device, and optionally polling station
 *     tags: [GPS QC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 1
 *       - in: query
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Enumerator user ID
 *         example: 123
 *       - in: query
 *         name: interview_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Interview date (YYYY-MM-DD)
 *         example: "2024-01-15"
 *       - in: query
 *         name: device_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID
 *         example: "ABC123"
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Optional polling station code filter
 *         example: 5
 *       - in: query
 *         name: qc_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID
 *         example: 5
 *     responses:
 *       200:
 *         description: Interviews rejected successfully
 *       400:
 *         description: Bad request - Invalid parameters
 *       403:
 *         description: Forbidden - User does not have GPS QC permissions
 *       500:
 *         description: Internal server error
 */
router.post('/rejectall', authenticateMiddleware, rejectAllInterviews);

/**
 * @swagger
 * /api/qc/qcchecking/gps-qc/passtonextstage:
 *   post:
 *     summary: Pass all interviews to next stage
 *     description: Marks all interviews as GPS QC passed and moves them to next QC stage (Audio QC)
 *     tags: [GPS QC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 1
 *       - in: query
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Enumerator user ID
 *         example: 123
 *       - in: query
 *         name: interview_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Interview date (YYYY-MM-DD)
 *         example: "2024-01-15"
 *       - in: query
 *         name: device_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID
 *         example: "ABC123"
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Optional polling station code filter
 *         example: 5
 *       - in: query
 *         name: qc_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID
 *         example: 5
 *     responses:
 *       200:
 *         description: Interviews passed to next stage successfully
 *       400:
 *         description: Bad request - Invalid parameters
 *       403:
 *         description: Forbidden - User does not have GPS QC permissions
 *       500:
 *         description: Internal server error
 */
router.post('/passtonextstage', authenticateMiddleware, passToNextStage);

export default router;

