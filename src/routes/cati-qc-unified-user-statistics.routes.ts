import { Router } from 'express';
import { CatiQcUnifiedUserStatisticsController } from '@/controllers/cati-qc-unified-user-statistics.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { cacheMiddleware } from '@/middleware/cache';
import { CatiQcUnifiedUserStatisticsQueryDto, CatiQcUnifiedUserStatisticsDetailsQueryDto } from '@/dto/cati-qc-unified-user-statistics.dto';

const router = Router();
const catiQcUnifiedUserStatisticsController = new CatiQcUnifiedUserStatisticsController();

/**
 * @swagger
 * /api/cati/qc/unified-user-statistics:
 *   get:
 *     summary: Get unified user statistics for CATI QC (primarily QC users with optional telecallers)
 *     description: |
 *       Retrieves comprehensive statistics for QC users (and optionally telecallers) with AC-wise breakdown.
 *       Defaults to QC users (qc=1) but can include telecallers if fill_form filter is provided.
 *       Combines data from multiple APIs into a single unified response with CATI QC specific filtering.
 *       
 *       **Filter Logic:**
 *       - Default: Returns QC users (qc=1) - this is the primary use case
 *       - If fill_form is provided: Returns telecallers with fill_form=0 or 1
 *       - If qc is provided: Returns QC users with qc=0 or 1 (defaults to qc=1)
 *       - If both provided: Returns both telecallers and QC users
 *       - If qc=0 is explicitly set: Returns inactive QC users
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
 *       **CATI QC Specific Features:**
 *       - Date filtering on qc_complete_date column
 *       - Uses cati_survey_calling_interview table for statistics
 *       - Supports QC completion date range filtering
 *       
 *       **Database:**
 *       - Database: cati_survey (teleform_user table)
 *       - Database: bh202504 (agency table for names)
 *       - Table: cati_survey_calling_interview (for statistics)
 *       - Table: survey_master_ac (for AC names)
 *       
 *       **Pagination available**
 *     tags: [CATI QC - Unified User Statistics]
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
 *         description: "Filter QC users by qc status (1=active QC user, 0=inactive). Defaults to 1 for QC users."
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
 *         name: qc_complete_start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: "Filter by QC completion date range start (YYYY-MM-DD)"
 *         example: "2025-01-01"
 *       - in: query
 *         name: qc_complete_end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: "Filter by QC completion date range end (YYYY-MM-DD)"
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
 *         description: CATI QC unified user statistics retrieved successfully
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
 *                         enum: [telecaller, qc_user, both]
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
 *                       total_qc_assigned:
 *                         type: number
 *                         description: "Total QC assignments"
 *                         example: 200
 *                       total_qc_pass:
 *                         type: number
 *                         description: "Total QC pass"
 *                         example: 120
 *                       total_qc_fail:
 *                         type: number
 *                         description: "Total QC fail"
 *                         example: 30
 *                       total_qc_pending:
 *                         type: number
 *                         description: "Total QC pending"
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
 *                             qc_total_assigned:
 *                               type: number
 *                               description: "Total QC assignments for this AC"
 *                               example: 100
 *                             qc_completed:
 *                               type: number
 *                               description: "Total QC completed (pass + fail) for this AC"
 *                               example: 90
 *                             qc_pass:
 *                               type: number
 *                               description: "QC pass count"
 *                               example: 75
 *                             qc_fail:
 *                               type: number
 *                               description: "QC fail count"
 *                               example: 25
 *                             qc_pending:
 *                               type: number
 *                               description: "QC pending count"
 *                               example: 25
 *                 message:
 *                   type: string
 *                   example: "CATI QC unified user statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *             example:
 *               success: true
 *               data:
 *                 - user_id: 1003
 *                   user_name: "Jane Smith"
 *                   mobile_number: "9876543211"
 *                   user_type: "qc_user"
 *                   agency_id: 1
 *                   agency_name: "Parbhat"
 *                   status: 1
 *                   total_qc_assigned: 200
 *                   total_qc_pass: 150
 *                   total_qc_fail: 30
 *                   total_qc_pending: 20
 *                   ac_wise_statistics:
 *                     - ac_code: 1
 *                       ac_name: "Valmiki Nagar"
 *                       qc_total_assigned: 100
 *                       qc_completed: 90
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
 *               message: "CATI QC unified user statistics retrieved successfully"
 *               timestamp: "2025-10-17T10:00:00.000Z"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/unified-user-statistics',
  requireAuthMiddleware,
  cacheMiddleware({ prefix: 'cati' }),
  validateQuery(CatiQcUnifiedUserStatisticsQueryDto),
  catiQcUnifiedUserStatisticsController.getCatiQcUnifiedUserStatistics
);



/**
 * @swagger
 * /api/cati/qc/unified-user-statistics/details:
 *   get:
 *     summary: Get detailed interview list for a specific QC user
 *     description: |
 *       Retrieves all cati_survey_calling_interview forms filled by a specific QC user.
 *       Returns detailed information including:
 *       - Interview ID (server_id)
 *       - QC user ID (teleform_user_id)
 *       - AC code
 *       - Phone number
 *       - Call attempt count
 *       - Call date
 *       - QC status flags (qc_pass, qc_fail, qc_pending)
 *       - Start and end times from QC log (min/max created_at from cati_survey_qc_log)
 *       - Call recordings from call_reports
 *
 *       Only interviews that have QC log entries (cati_survey_qc_log) are returned.
 *     tags: [CATI QC - Unified User Statistics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID (teleform_user_id) to get details for
 *         example: 998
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
 *         description: Number of records per page
 *         example: 20
 *     responses:
 *       200:
 *         description: CATI QC unified user statistics details retrieved successfully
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
 *                       server_id:
 *                         type: number
 *                         description: Interview ID from cati_survey_calling_interview
 *                         example: 12345
 *                       teleform_user_id:
 *                         type: number
 *                         description: QC user ID
 *                         example: 998
 *                       ac_code:
 *                         type: number
 *                         nullable: true
 *                         description: Assembly Constituency code
 *                         example: 4
 *                       ac_name:
 *                         type: string
 *                         nullable: true
 *                         description: Assembly Constituency name
 *                         example: "Valmiki Nagar"
 *                       phone:
 *                         type: string
 *                         description: Phone number
 *                         example: "9876543210"
 *                       call_attempt:
 *                         type: number
 *                         nullable: true
 *                         description: Number of call attempts
 *                         example: 3
 *                       call_date:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                         description: Call date
 *                         example: "2025-11-10T10:30:00.000Z"
 *                       qc_complete_date:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                         description: QC completion date
 *                         example: "2025-11-10T10:30:00.000Z"
 *                       qc_pass:
 *                         type: number
 *                         description: "1 if qc_status = 1 (Pass), else 0"
 *                         example: 1
 *                       qc_fail:
 *                         type: number
 *                         description: "1 if qc_status = 2 (Fail), else 0"
 *                         example: 0
 *                       qc_pending:
 *                         type: number
 *                         description: "1 if qc_status = 3 (Pending), else 0"
 *                         example: 0
 *                       start_time:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                         description: "Minimum created_at from cati_survey_qc_log for this interview"
 *                         example: "2025-11-11T11:20:29.000Z"
 *                       end_time:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                         description: "Maximum created_at from cati_survey_qc_log for this interview"
 *                         example: "2025-11-11T15:16:37.000Z"
 *                       talk_duration:
 *                         type: number
 *                         nullable: true
 *                         description: "Talk duration in seconds"
 *                         example: 120
 *                       recordings:
 *                         type: object
 *                         nullable: true
 *                         description: "Call recordings JSON from call_reports table"
 *                         example: [{"file": "recording.mp3", "duration": 120}]
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: number
 *                       example: 1
 *                     limit:
 *                       type: number
 *                       example: 20
 *                     total:
 *                       type: number
 *                       example: 250
 *                 message:
 *                   type: string
 *                   example: "CATI QC unified user statistics details retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *             example:
 *               success: true
 *               data:
 *                 - server_id: 12345
 *                   teleform_user_id: 998
 *                   ac_code: 4
 *                   ac_name: "Valmiki Nagar"
 *                   phone: "9876543210"
 *                   call_attempt: 3
 *                   call_date: "2025-11-10T10:30:00.000Z"
 *                   qc_complete_date: "2025-11-10T11:00:00.000Z"
 *                   created_at: "2025-11-10T09:45:00.000Z"
 *                   qc_pass: 1
 *                   qc_fail: 0
 *                   qc_pending: 0
 *                   start_time: "2025-11-11T11:20:29.000Z"
 *                   end_time: "2025-11-11T15:16:37.000Z"
 *                   talk_duration: 180
 *                   recordings:
 *                     - file: "recording.mp3"
 *                       duration: 120
 *               pagination:
 *                 page: 1
 *                 limit: 20
 *                 total: 250
 *               message: "CATI QC unified user statistics details retrieved successfully"
 *               timestamp: "2025-11-10T10:00:00.000Z"
 *       400:
 *         description: Bad request - validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/unified-user-statistics/details',
  requireAuthMiddleware,
  validateQuery(CatiQcUnifiedUserStatisticsDetailsQueryDto),
  catiQcUnifiedUserStatisticsController.getCatiQcUnifiedUserStatisticsDetails
);

router.get('/data-entry-user-statistics',
  requireAuthMiddleware,
  validateQuery(CatiQcUnifiedUserStatisticsQueryDto),
  catiQcUnifiedUserStatisticsController.getCatiDataEntryUserStatistics
);

/**
 * @swagger
 * /api/cati/qc/data-entry-user-statistics:
 *   get:
 *     summary: Get data-entry user statistics for CATI (per user and AC-wise)
 *     description: |
 *       Retrieves aggregated statistics for Data Entry users using `cati_survey_calling_interview`.
 *       Defaults to showing only active data-entry users (`data_entry=1`).
 *       Aggregates counts by `csci.data_entry_user` and AC-code. Fields:
 *         - `total_assigned`: COUNT(*) for the user (all data-entry assignments)
 *         - `total_complete`: COUNT where `data_entry_status = 1` (complete)
 *         - `total_pending`: COUNT where `data_entry_status = 0` (pending)
 *       Supports filtering by teleform user fields and date range on data-entry completion date.
 *     tags: [CATI QC - Data Entry Statistics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         description: Filter by specific teleform user ID (data-entry user)
 *         example: 998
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
 *         example: "Jane"
 *       - in: query
 *         name: data_entry_start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: "Filter by data-entry completion date range start (YYYY-MM-DD)"
 *         example: "2025-01-01"
 *       - in: query
 *         name: data_entry_end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: "Filter by data-entry completion date range end (YYYY-MM-DD)"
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
 *         description: Data-entry user statistics retrieved successfully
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
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       user_id:
 *                         type: number
 *                         example: 998
 *                       user_name:
 *                         type: string
 *                         example: "Jane Smith"
 *                       mobile_number:
 *                         type: string
 *                         example: "9876543211"
 *                       user_type:
 *                         type: string
 *                         enum: [data_entry_user]
 *                         example: data_entry_user
 *                       agency_id:
 *                         type: number
 *                         nullable: true
 *                         example: 1
 *                       agency_name:
 *                         type: string
 *                         nullable: true
 *                         example: "Parbhat"
 *                       status:
 *                         type: number
 *                         example: 1
 *                       total_assigned:
 *                         type: number
 *                         description: "Total data-entry assignments (COUNT(*))"
 *                         example: 200
 *                       total_complete:
 *                         type: number
 *                         description: "Count where data_entry_status = 1 (completed)"
 *                         example: 150
 *                       total_pending:
 *                         type: number
 *                         description: "Count where data_entry_status = 0 (pending)"
 *                         example: 50
 *                       ac_wise_statistics:
 *                         type: array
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
 *                               example: 100
 *                             total_complete:
 *                               type: number
 *                               example: 75
 *                             total_pending:
 *                               type: number
 *                               example: 25
 *                 message:
 *                   type: string
 *                   example: "CATI data-entry user statistics retrieved successfully"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

export default router;
