import { Router } from 'express';
import { CatiSurveyCallingInterviewController } from '@/controllers/cati-survey-calling-interview.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery, validateBody } from '@/middleware/validation';
import { CatiSurveyCallingInterviewQueryDto } from '@/dto/cati-survey-calling-interview.dto';
import { UpdateCatiSurveyCallingInterviewDto } from '@/dto/cati-survey-calling-interview-update.dto';

const router = Router();
const catiSurveyCallingInterviewController = new CatiSurveyCallingInterviewController();

/**
 * @swagger
 * components:
 *   schemas:
 *     CatiSurveyCallingInterview:
 *       type: object
 *       properties:
 *         id: { type: integer, description: "Primary key" }
 *         survey_data_id: { type: integer, description: "Survey data ID" }
 *         agency_id: { type: integer, nullable: true, description: "Agency ID" }
 *         supervisor_id: { type: integer, nullable: true, description: "Supervisor ID" }
 *         teleform_user_id: { type: integer, nullable: true, description: "Teleform user ID" }
 *         generate_date: { type: string, format: date, nullable: true, description: "Generate date" }
 *         track: { type: integer, description: "Track" }
 *         calling_group: { type: integer, nullable: true, description: "Calling group" }
 *         priority: { type: integer, description: "Priority" }
 *         status: { type: integer, description: "Status (0=pending, 1=completed, etc.)" }
 *         ac_code: { type: integer, nullable: true, description: "AC Code" }
 *         part_no: { type: integer, nullable: true, description: "Part number" }
 *         phone: { type: string, description: "Phone number" }
 *         name: { type: string, nullable: true, description: "Name" }
 *         q_name: { type: string, nullable: true, description: "Q Name" }
 *         call_attempt: { type: integer, nullable: true, description: "Call attempt" }
 *         call_received: { type: integer, description: "Call received" }
 *         call_date: { type: string, format: date, nullable: true, description: "Call date" }
 *         callid: { type: string, nullable: true, description: "Call ID" }
 *         starttime: { type: integer, nullable: true, description: "Start time" }
 *         endtime: { type: integer, nullable: true, description: "End time" }
 *         survey_complete_date: { type: string, format: date-time, nullable: true, description: "Survey complete date" }
 *         q_call_status: { type: integer, nullable: true, description: "Q Call status" }
 *         q_consent: { type: integer, nullable: true, description: "Q Consent" }
 *         q_age: { type: integer, nullable: true, description: "Q Age" }
 *         q_locality: { type: integer, nullable: true, description: "Q Locality" }
 *         q_register_voter: { type: integer, nullable: true, description: "Q Register voter" }
 *         q_gender: { type: integer, nullable: true, description: "Q Gender" }
 *         ac_name: { type: string, nullable: true, description: "AC Name (from JOIN)" }
 *         ac_district_name: { type: string, nullable: true, description: "District Name (from JOIN)" }
 *         ac_zone_name: { type: string, nullable: true, description: "Zone Name (from JOIN)" }
 *         ac_mla_name: { type: string, nullable: true, description: "MLA Name (from JOIN)" }
 *         ac_electorate: { type: integer, nullable: true, description: "Electorate (from JOIN)" }
 *         audio_file: { type: string, nullable: true, description: "Audio file path from call_reports" }
 *         ivr_duration: { type: integer, nullable: true, description: "IVR duration in seconds from call_reports" }
 *         talk_duration: { type: integer, nullable: true, description: "Talk duration in seconds from call_reports" }
 *         audio_url: { type: string, nullable: true, description: "Generated audio URL for playback" }
 *       required:
 *         - id
 *         - track
 *         - priority
 *         - status
 *         - phone
 *         - call_received
 *     CatiSurveyCallingInterviewSummary:
 *       type: object
 *       properties:
 *         total_interviews: { type: integer, example: 1000 }
 *         interviews_by_status: { type: object, additionalProperties: { type: integer } }
 *         interviews_by_ac: { type: object, additionalProperties: { type: integer } }
 *         interviews_by_teleform_user: { type: object, additionalProperties: { type: integer } }
 *         total_call_attempts: { type: integer, example: 5000 }
 *         avg_call_attempts: { type: number, format: float, example: 5.5 }
 *         completed_interviews: { type: integer, example: 800 }
 *         pending_interviews: { type: integer, example: 150 }
 *         rejected_interviews: { type: integer, example: 50 }
 *         qc_pending_interviews: { type: integer, example: 100 }
 *         qc_completed_interviews: { type: integer, example: 700 }
 *     CatiSurveyCallingInterviewCallStats:
 *       type: object
 *       properties:
 *         totalCallAttempts: { type: integer, example: 5000 }
 *         averageCallAttempts: { type: number, format: float, example: 5.5 }
 *         maxCallAttempts: { type: integer, example: 20 }
 *         minCallAttempts: { type: integer, example: 0 }
 *         totalCallsReceived: { type: integer, example: 3000 }
 *         completedInterviews: { type: integer, example: 800 }
 *         pendingInterviews: { type: integer, example: 150 }
 *         rejectedInterviews: { type: integer, example: 50 }
 *         qcPendingInterviews: { type: integer, example: 100 }
 *         qcCompletedInterviews: { type: integer, example: 700 }
 *         interviewsByStatus: { type: object, additionalProperties: { type: integer } }
 *         interviewsByAC: { type: object, additionalProperties: { type: integer } }
 */

/**
 * @swagger
 * tags:
 *   name: CATI Survey Calling Interview
 *   description: CATI Database - Survey Calling Interview Management
 */

/**
 * @swagger
 * /api/cati/interviews:
 *   get:
 *     summary: Get all survey calling interviews with filters and pagination
 *     description: Retrieve all survey calling interviews with optional filtering and pagination. Includes AC details via JOIN with survey_master_ac table.
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by teleform user ID
 *         example: 123
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Filter by status (0=pending, 1=completed, etc.)
 *         example: 0
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *         example: 1
 *       - in: query
 *         name: supervisor_id
 *         schema:
 *           type: integer
 *         description: Filter by supervisor ID
 *         example: 456
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 1
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name (partial match)
 *         example: "Mekliganj"
 *       - in: query
 *         name: district_name
 *         schema:
 *           type: string
 *         description: Filter by district name (partial match)
 *         example: "Cooch Behar"
 *       - in: query
 *         name: zone_name
 *         schema:
 *           type: string
 *         description: Filter by zone name (partial match)
 *         example: "North Bengal"
 *       - in: query
 *         name: phone
 *         schema:
 *           type: string
 *         description: Filter by phone number (partial match)
 *         example: "9876543210"
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by name (partial match)
 *         example: "John Doe"
 *       - in: query
 *         name: min_call_attempt
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Minimum call attempts
 *         example: 1
 *       - in: query
 *         name: max_call_attempt
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Maximum call attempts
 *         example: 10
 *       - in: query
 *         name: call_received
 *         schema:
 *           type: integer
 *         description: Filter by call received status
 *         example: 1
 *       - in: query
 *         name: qc
 *         schema:
 *           type: integer
 *         description: Filter by QC status
 *         example: 0
 *       - in: query
 *         name: qc_status
 *         schema:
 *           type: integer
 *         description: Filter by QC status
 *         example: 1
 *       - in: query
 *         name: generate_date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by generate date from
 *         example: "2024-01-01"
 *       - in: query
 *         name: generate_date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by generate date to
 *         example: "2024-12-31"
 *       - in: query
 *         name: call_date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by call date from
 *         example: "2024-01-01"
 *       - in: query
 *         name: call_date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by call date to
 *         example: "2024-12-31"
 *       - in: query
 *         name: survey_complete_date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by survey complete date from
 *         example: "2024-01-01"
 *       - in: query
 *         name: survey_complete_date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by survey complete date to
 *         example: "2024-12-31"
 *       - in: query
 *         name: invalid_phone
 *         schema:
 *           type: integer
 *         description: Filter by invalid phone status
 *         example: 0
 *       - in: query
 *         name: reject_reason
 *         schema:
 *           type: integer
 *         description: Filter by reject reason
 *         example: 1
 *       - in: query
 *         name: recomplete
 *         schema:
 *           type: integer
 *         description: Filter by recomplete status
 *         example: 0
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
 *           maximum: 500
 *           default: 50
 *         description: Number of items per page (default 50 when no filters, 10 when filters applied)
 *         example: 50
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           default: id
 *         description: Field to sort by
 *         example: "id"
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: ASC
 *         description: Sort order
 *         example: "ASC"
 *     responses:
 *       200:
 *         description: Interviews retrieved successfully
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
 *                     $ref: '#/components/schemas/CatiSurveyCallingInterview'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *                 message:
 *                   type: string
 *                   example: "AC details retrieved successfully"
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
router.get('/', 
  requireAuthMiddleware,
  validateQuery(CatiSurveyCallingInterviewQueryDto),
  catiSurveyCallingInterviewController.getAllInterviews
);

/**
 * @swagger
 * /api/cati/interviews/teleform-user/{teleformUserId}/statistics:
 *   get:
 *     summary: Get statistics for a teleform user
 *     description: Get comprehensive statistics for a teleform user including AC-wise breakdown and call status counts
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teleformUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teleform user ID
 *         example: 123
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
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
 *                     total_assigned_count:
 *                       type: integer
 *                       description: Total number of interviews assigned to this user
 *                       example: 5
 *                     ac_detail:
 *                       type: array
 *                       description: AC-wise breakdown of assignments
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                             example: 105
 *                           ac_name:
 *                             type: string
 *                             example: "XYZ"
 *                           call_attempted:
 *                             type: integer
 *                             description: Count of interviews with status = 1
 *                             example: 10
 *                           call_pending:
 *                             type: integer
 *                             description: Count of interviews with status = 0
 *                             example: 30
 *                     total_call_attempted:
 *                       type: integer
 *                       description: Total interviews with status = 1
 *                       example: 10
 *                     total_call_pending:
 *                       type: integer
 *                       description: Total interviews with status = 0
 *                       example: 30
 *                 message:
 *                   type: string
 *                   example: "Teleform user statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid teleform user ID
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
router.get('/teleform-user/:teleformUserId/statistics', 
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.getTeleformUserStatistics
);

/**
 * @swagger
 * /api/cati/interviews/teleform-user/{teleformUserId}:
 *   get:
 *     summary: Get interviews by teleform user ID and status
 *     description: Retrieve interviews assigned to a specific teleform user with optional status filter
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teleformUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teleform user ID
 *         example: 123
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Filter by status (0=pending, 1=completed, etc.)
 *         example: 0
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
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: Interviews retrieved successfully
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
 *                     $ref: '#/components/schemas/CatiSurveyCallingInterview'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *                 message:
 *                   type: string
 *                   example: "Interviews retrieved successfully"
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
router.get('/teleform-user/:teleformUserId', 
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.getInterviewsByTeleformUser
);

/**
 * @swagger
 * /api/cati/interviews/ac-audio:
 *   get:
 *     summary: Get AC-wise interview audio with pagination and date filtering
 *     description: |
 *       Join call_reports with cati_survey_calling_interview by phone/customer_number and AC table for ac_name. 
 *       Only rows with recordings JSON containing a file and talk_duration > 180 seconds are returned.
 *       Date filtering uses call_reports.created_at column.
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 121
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD) using call_reports.created_at
 *         example: "2025-10-08"
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD) using call_reports.created_at
 *         example: "2025-10-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD) using call_reports.created_at
 *         example: "2025-10-08"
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
 *           default: 100
 *         description: Number of items per page
 *         example: 100
 *     responses:
 *       200:
 *         description: AC-wise interview audio retrieved successfully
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
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id: { type: integer, example: 421 }
 *                           ac_code: { type: integer, example: 121 }
 *                           ac_name: { type: string, example: "XYZ" }
 *                           audio: { type: string, example: "https://s-ct3.sarv.com/Audio/v1/recording?data={...}" }
 *                           interview_date: { type: string, format: date-time, example: "2025-10-07T14:13:25.480Z" }
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page: { type: integer, example: 1 }
 *                         limit: { type: integer, example: 100 }
 *                         total: { type: integer, example: 500 }
 *                         totalPages: { type: integer, example: 5 }
 *                         hasNext: { type: boolean, example: true }
 *                         hasPrev: { type: boolean, example: false }
 *                 message:
 *                   type: string
 *                   example: "AC-wise interview audio retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Server error
 */
router.get('/ac-audio', 
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.getAcWiseAudio
);

/**
 * @swagger
 * /api/cati/interviews/call-details:
 *   get:
 *     summary: Get call details with caller info and audio
 *     description: Retrieve call details by joining teleform_user, cati_survey_calling_interview, and call_reports tables. Includes caller information, call time, durations, and audio file URLs. Supports date filtering (today, week, or custom date range).
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by teleform user ID (caller ID)
 *         example: 150
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 121
 *       - in: query
 *         name: call_received
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by call received status (0=No, 1=Yes)
 *         example: 1
 *       - in: query
 *         name: duration
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Filter by minimum talk duration in seconds (from call_reports.talk_duration)
 *         example: 180
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *           enum: [today, week]
 *         description: Quick date filter (today or last 7 days)
 *         example: today
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD)
 *         example: "2025-10-09"
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD). Used for custom date range.
 *         example: "2025-10-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD). Used for custom date range.
 *         example: "2025-10-08"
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
 *           default: 100
 *         description: Number of items per page
 *         example: 100
 *     responses:
 *       200:
 *         description: Call details retrieved successfully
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
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id: { type: integer, description: "Interview ID", example: 421 }
 *                           caller_id: { type: integer, description: "Caller ID (teleform_user_id)", example: 150 }
 *                           caller_name: { type: string, nullable: true, description: "Caller Name", example: "John Doe" }
 *                           phone: { type: string, description: "Phone Number", example: "9876543210" }
 *                           ac_code: { type: integer, nullable: true, description: "AC Code", example: 121 }
 *                           call_time: { type: string, format: date-time, nullable: true, description: "Call Time (IVR start time)", example: "2025-10-08T14:30:00.000Z" }
 *                           call_received: { type: integer, description: "Call Received (1=Yes, 0=No)", example: 1 }
 *                           ivr_duration: { type: integer, nullable: true, description: "IVR Duration (seconds)", example: 120 }
 *                           talk_duration: { type: integer, nullable: true, description: "Talk Duration (seconds)", example: 300 }
 *                           audio: { type: string, nullable: true, description: "Audio file URL", example: "https://s-ct3.sarv.com/Audio/v1/recording?data={...}" }
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page: { type: integer, example: 1 }
 *                         limit: { type: integer, example: 100 }
 *                         total: { type: integer, example: 500 }
 *                         totalPages: { type: integer, example: 5 }
 *                         hasNext: { type: boolean, example: true }
 *                         hasPrev: { type: boolean, example: false }
 *                 message:
 *                   type: string
 *                   example: "Call details retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Server error
 */
router.get('/call-details',
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.getCallDetails
);

/**
 * @swagger
 * /api/cati/interviews/{id}:
 *   get:
 *     summary: Get interview by ID
 *     description: Retrieve a specific interview by its ID with AC details and audio information
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Interview ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Interview retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/CatiSurveyCallingInterview'
 *                 message:
 *                   type: string
 *                   example: "Interview retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid ID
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
 *       404:
 *         description: Interview not found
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
router.get('/:id', 
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.getInterviewById
);

/**
 * @swagger
 * /api/cati/interviews/{id}:
 *   put:
 *     summary: Update interview by ID
 *     description: Update a specific interview. All fields are optional - only provide the fields you want to update.
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Interview ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               survey_data_id:
 *                 type: integer
 *                 description: Survey data ID
 *                 example: 123
 *               phone:
 *                 type: string
 *                 description: Phone number - exactly 10 digits
 *                 example: "9876543210"
 *               status:
 *                 type: integer
 *                 description: Interview status
 *                 example: 1
 *               track:
 *                 type: integer
 *                 description: Track number
 *                 example: 0
 *               priority:
 *                 type: integer
 *                 description: Priority level
 *                 example: 1
 *               teleform_user_id:
 *                 type: integer
 *                 description: Teleform user ID
 *                 example: 456
 *               ac_code:
 *                 type: integer
 *                 description: AC Code
 *                 example: 1
 *               name:
 *                 type: string
 *                 description: Respondent name
 *                 example: "John Doe"
 *               call_attempt:
 *                 type: integer
 *                 description: Number of call attempts
 *                 example: 3
 *               call_received:
 *                 type: integer
 *                 description: Call received status
 *                 example: 1
 *               callid:
 *                 type: string
 *                 description: Call ID
 *                 example: "CALL12345"
 *               survey_complete_date:
 *                 type: string
 *                 format: date-time
 *                 description: Survey completion date
 *                 example: "2024-01-15T10:30:00Z"
 *               q_call_status:
 *                 type: integer
 *                 description: Call status question response
 *                 example: 1
 *               q_consent:
 *                 type: integer
 *                 description: Consent question response
 *                 example: 1
 *               q_age:
 *                 type: integer
 *                 description: Age question response
 *                 example: 35
 *               q_gender:
 *                 type: integer
 *                 description: Gender question response
 *                 example: 1
 *     responses:
 *       200:
 *         description: Interview updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/CatiSurveyCallingInterview'
 *                 message:
 *                   type: string
 *                   example: "Interview updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid data format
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
 *       404:
 *         description: Interview not found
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
router.put('/:id',
  requireAuthMiddleware,
  validateBody(UpdateCatiSurveyCallingInterviewDto),
  catiSurveyCallingInterviewController.updateInterview
);

/**
 * @swagger
 * /api/cati/interviews/summary:
 *   get:
 *     summary: Get interview summary statistics
 *     description: Retrieve summary statistics for interviews with optional filters
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by teleform user ID
 *         example: 123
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
 *         description: Filter by AC code
 *         example: 1
 *       - in: query
 *         name: generate_date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by generate date from
 *         example: "2024-01-01"
 *       - in: query
 *         name: generate_date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by generate date to
 *         example: "2024-12-31"
 *     responses:
 *       200:
 *         description: Interview summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/CatiSurveyCallingInterviewSummary'
 *                 message:
 *                   type: string
 *                   example: "Interview summary retrieved successfully"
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
router.get('/summary', 
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.getInterviewSummary
);

/**
 * @swagger
 * /api/cati/interviews/search:
 *   get:
 *     summary: Search interviews
 *     description: Search interviews by name, phone, AC name, district name, or zone name
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search term
 *         example: "John"
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by teleform user ID
 *         example: 123
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Filter by status
 *         example: 0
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
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: Interview search completed successfully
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
 *                     $ref: '#/components/schemas/CatiSurveyCallingInterview'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *                 message:
 *                   type: string
 *                   example: "Interview search completed successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Search term required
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
router.get('/search', 
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.searchInterviews
);

/**
 * @swagger
 * /api/cati/interviews/call-stats:
 *   get:
 *     summary: Get interviews with call statistics
 *     description: Retrieve interviews with detailed call statistics and analytics
 *     tags: [CATI Survey Calling Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by teleform user ID
 *         example: 123
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Filter by status
 *         example: 0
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
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: Interviews with call statistics retrieved successfully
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
 *                     $ref: '#/components/schemas/CatiSurveyCallingInterview'
 *                 callStats:
 *                   $ref: '#/components/schemas/CatiSurveyCallingInterviewCallStats'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *                 message:
 *                   type: string
 *                   example: "Interviews with call statistics retrieved successfully"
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
router.get('/call-stats', 
  requireAuthMiddleware,
  catiSurveyCallingInterviewController.getInterviewsWithCallStats
);
export default router;
