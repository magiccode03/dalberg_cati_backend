import { Router } from 'express';
import { CatiSurveyCallingInterviewController } from '@/controllers/cati-survey-calling-interview.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery, validateBody } from '@/middleware/validation';
import { CatiSurveyCallingInterviewQueryDto } from '@/dto/cati-survey-calling-interview.dto';
import { UpdateCatiSurveyCallingInterviewDto } from '@/dto/cati-survey-calling-interview-update.dto';
import { CatiSurveyCallingInterviewComprehensiveUpdateDto } from '@/dto/cati-survey-calling-interview-comprehensive-update.dto';
import { CatiSurveyQcLogComprehensiveDto } from '@/dto/cati-survey-qc-log-comprehensive.dto';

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
 *         name: telecalling_group_id
 *         schema:
 *           type: integer
 *         description: Filter by telecalling group ID
 *         example: 1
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
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Alternative parameter for start date (YYYY-MM-DD). Same as date_from.
 *         example: "2025-10-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Alternative parameter for end date (YYYY-MM-DD). Same as date_to.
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
 *       - in: query
 *         name: isaudio
 *         schema:
 *           type: string
 *           enum: [available, not_available]
 *           default: available
 *         description: audio file availability filter (available/not_available)
 *         example: available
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
 *                           telecalling_group_id: { type: integer, nullable: true, description: "Telecalling Group ID from teleform_user", example: 1 }
 *                           telecalling_group_name: { type: string, nullable: true, description: "Telecalling Group Name from telecalling_group table", example: "Group 1" }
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
 *       - in: query
 *         name: exact
 *         required: false
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *           default: 0
 *         description: |
 *           When set to 1, allows updating columns to NULL if the key in the request body has a null value.
 *           Default is 0 (null values are ignored).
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
 * /api/cati/interviews/{id}/comprehensive:
 *   put:
 *     summary: Comprehensive update interview by ID
 *     description: |
 *       Update a specific interview with support for ALL fields from the cati_survey_calling_interview table schema.
 *       This endpoint supports updating any combination of the 200+ fields available in the table.
 *       
 *       **NEW FEATURE: Form Data Logging**
 *       - All form data is automatically saved to `cati_survey_save_form_log` table
 *       - Complete payload is stored as JSON in `form_data` column
 *       - Save type is set to 3 (UPDATE) for tracking purposes
 *       - Includes survey_id, teleform_user_id, and timestamp
 *       
 *       **Supported Field Categories:**
 *       - Core Fields: teleform_user_id, status, ac_code, phone, call_attempt, etc.
 *       - Survey Questions: All q1_*, q2, q3, q4, q5_*, q6_*, q7_*, q8_*, q9_*, q10_*, q11_*, q12_*, q13_* series
 *       - Response Data: consent, resp_age, resp_registered_voter, resp_gender, thanks_future
 *       - QC Fields: qc_teleform_user_id, qc_status, qc_q9, qc_complete_date, etc.
 *       - System Fields: form_duration_seconds, language_used, final_submit, etc.
 *       - Demographics: resp_religion, resp_caste_jati, resp_social_cat, etc.
 *       
 *       **All fields are optional** - only provide the fields you want to update.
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
 *             description: Interview data to update (all fields optional)
 *             properties:
 *               # Core Fields
 *               teleform_user_id:
 *                 type: integer
 *                 description: Teleform user ID
 *                 example: 123
 *               status:
 *                 type: integer
 *                 description: Survey status (0=Pending, 1=Completed, 2=Rejected, 3=In Progress, 4=Dropped, 5=Rescheduled)
 *                 example: 2
 *               ac_code:
 *                 type: integer
 *                 description: Assembly Constituency code
 *                 example: 1
 *               phone:
 *                 type: string
 *                 description: Respondent phone number (10 digits)
 *                 example: "9876543210"
 *               call_attempt:
 *                 type: integer
 *                 description: Number of call attempts made
 *                 example: 3
 *               call_received:
 *                 type: integer
 *                 description: Whether call was received (0/1)
 *                 example: 1
 *               callid:
 *                 type: string
 *                 description: Unique call ID from calling system
 *                 example: "CALL12345"
 *               survey_complete_date:
 *                 type: string
 *                 format: date-time
 *                 description: Survey completion timestamp
 *                 example: "2024-01-15T10:30:00Z"
 *               
 *               # Survey Questions (Q1 Series - Vote preferences)
 *               q1_1:
 *                 type: integer
 *                 description: "Q5: AITC vote"
 *                 example: 1
 *               q1_2:
 *                 type: integer
 *                 description: "Q5: BJP vote"
 *                 example: 0
 *               q1_3:
 *                 type: integer
 *                 description: "Q5: INC vote"
 *                 example: 0
 *               q1_4:
 *                 type: integer
 *                 description: "Q5: Left Front vote"
 *                 example: 0
 *               q1_5:
 *                 type: integer
 *                 description: "Q5: NOTA vote"
 *                 example: 0
 *               q1_44:
 *                 type: integer
 *                 description: "Q5: Others vote"
 *                 example: 0
 *               q1_other:
 *                 type: string
 *                 description: "Q5: Other party specify"
 *                 example: "Independent"
 *               
 *               # Survey Questions (Q2-Q4 Series)
 *               q2:
 *                 type: integer
 *                 description: "Q6: Party code (1-6, 12, 44, 55, 66, 77, 88)"
 *                 example: 1
 *               q2_other:
 *                 type: string
 *                 description: "Q6: Other party specify"
 *                 example: "Local Party"
 *               q3:
 *                 type: integer
 *                 description: "Q7: Party code"
 *                 example: 2
 *               q3_other:
 *                 type: string
 *                 description: "Q7: Other party specify"
 *                 example: "Regional Party"
 *               q4:
 *                 type: integer
 *                 description: "Q8: Party code"
 *                 example: 3
 *               
 *               # Survey Questions (Q7 Series - Party preferences)
 *               q7_3:
 *                 type: integer
 *                 description: "Q10: Party manifesto/agenda"
 *                 example: 1
 *               q7_4:
 *                 type: integer
 *                 description: "Q10: Track record in govt"
 *                 example: 0
 *               q7_5:
 *                 type: integer
 *                 description: "Q10: Local candidate"
 *                 example: 1
 *               q7_6:
 *                 type: integer
 *                 description: "Q10: Party's national leadership"
 *                 example: 0
 *               q7_7:
 *                 type: integer
 *                 description: "Q10: Party's state leadership"
 *                 example: 1
 *               q7_8:
 *                 type: integer
 *                 description: "Q10: Caste/community identity"
 *                 example: 0
 *               q7_10:
 *                 type: integer
 *                 description: "Q10: Development work"
 *                 example: 1
 *               q7_11:
 *                 type: integer
 *                 description: "Q10: Reserved"
 *                 example: 0
 *               q7_12:
 *                 type: integer
 *                 description: "Q10: Reserved"
 *                 example: 0
 *               q7_13:
 *                 type: integer
 *                 description: "Q10: Reserved"
 *                 example: 0
 *               q7_44:
 *                 type: integer
 *                 description: "Q10: Others"
 *                 example: 0
 *               q7_99:
 *                 type: integer
 *                 description: "Q10: Don't know"
 *                 example: 0
 *               q7_other:
 *                 type: string
 *                 description: "Q10: Other specify"
 *                 example: "Economic policies"
 *               
 *               # Survey Questions (Q8 Series - Leadership preferences)
 *               q8_2:
 *                 type: integer
 *                 description: Q8 option 2
 *                 example: 1
 *               q8_3:
 *                 type: integer
 *                 description: "Q11: Mamata Banerjee leadership"
 *                 example: 1
 *               q8_4:
 *                 type: integer
 *                 description: "Q11: Welfare schemes"
 *                 example: 0
 *               q8_5:
 *                 type: integer
 *                 description: "Q11: Women empowerment"
 *                 example: 1
 *               q8_7:
 *                 type: integer
 *                 description: "Q11: Development work"
 *                 example: 1
 *               q8_9:
 *                 type: integer
 *                 description: "Q11: Protection of Bengali identity"
 *                 example: 0
 *               q8_10:
 *                 type: integer
 *                 description: "Q11: Local leadership"
 *                 example: 1
 *               q8_11:
 *                 type: integer
 *                 description: "Q11: Party workers' connect"
 *                 example: 0
 *               q8_12:
 *                 type: integer
 *                 description: "Q11: Anti-BJP stance"
 *                 example: 1
 *               q8_13:
 *                 type: integer
 *                 description: "Q11: Muslim minority support"
 *                 example: 0
 *               q8_14:
 *                 type: integer
 *                 description: "Q11: Secular credentials"
 *                 example: 1
 *               q8_44:
 *                 type: integer
 *                 description: "Q11: Others"
 *                 example: 0
 *               q8_99:
 *                 type: integer
 *                 description: "Q11: Don't know"
 *                 example: 0
 *               q8_other:
 *                 type: string
 *                 description: "Q11: Other specify"
 *                 example: "Good governance"
 *               q8a:
 *                 type: integer
 *                 description: "Q15: Satisfaction level (1-5)"
 *                 example: 4
 *               q8b:
 *                 type: integer
 *                 description: "Q16_A: Satisfaction with Lok Sabha MP (1-5)"
 *                 example: 3
 *               q8c:
 *                 type: integer
 *                 description: "Q16_B: Satisfaction with current MLA (1-5)"
 *                 example: 4
 *               
 *               # Survey Questions (Q9 Series - Development preferences)
 *               q9_1:
 *                 type: integer
 *                 description: "Q12: Modi leadership"
 *                 example: 0
 *               q9_2:
 *                 type: integer
 *                 description: "Q12: Development agenda"
 *                 example: 1
 *               q9_3:
 *                 type: integer
 *                 description: "Q12: National security"
 *                 example: 0
 *               q9_4:
 *                 type: integer
 *                 description: "Q12: Anti-corruption"
 *                 example: 1
 *               q9_5:
 *                 type: integer
 *                 description: "Q12: Hindu identity"
 *                 example: 0
 *               q9_6:
 *                 type: integer
 *                 description: "Q12: Local candidate"
 *                 example: 1
 *               q9_7:
 *                 type: integer
 *                 description: "Q12: Change from AITC"
 *                 example: 0
 *               q9_8:
 *                 type: integer
 *                 description: "Q12: Central govt schemes"
 *                 example: 1
 *               q9_9:
 *                 type: integer
 *                 description: "Q12: Party organization"
 *                 example: 0
 *               q9_10:
 *                 type: integer
 *                 description: "Q12: Opposition to AITC corruption"
 *                 example: 1
 *               q9_11:
 *                 type: integer
 *                 description: "Q12: Religious/cultural values"
 *                 example: 0
 *               q9_12:
 *                 type: integer
 *                 description: "Q12: Strong leadership"
 *                 example: 1
 *               q9_13:
 *                 type: integer
 *                 description: "Q12: National development"
 *                 example: 0
 *               q9_44:
 *                 type: integer
 *                 description: "Q12: Others"
 *                 example: 0
 *               q9_99:
 *                 type: integer
 *                 description: "Q12: Don't know/Can't say"
 *                 example: 0
 *               q9_other:
 *                 type: string
 *                 description: "Q12: Other reason specify"
 *                 example: "Better infrastructure"
 *               
 *               # Survey Questions (Q10 Series - Issues)
 *               q10_1:
 *                 type: integer
 *                 description: "Q13: Unemployment"
 *                 example: 1
 *               q10_2:
 *                 type: integer
 *                 description: "Q13: Inflation/Price rise"
 *                 example: 1
 *               q10_3:
 *                 type: integer
 *                 description: "Q13: Inflation/Price rise"
 *                 example: 0
 *               q10_4:
 *                 type: integer
 *                 description: "Q13: Inflation/Price rise"
 *                 example: 0
 *               q10_5:
 *                 type: integer
 *                 description: "Q13: Inflation/Price rise"
 *                 example: 0
 *               q10_6:
 *                 type: integer
 *                 description: "Q13: Law and order/Crime"
 *                 example: 1
 *               q10_7:
 *                 type: integer
 *                 description: "Q13: Corruption"
 *                 example: 1
 *               q10_8:
 *                 type: integer
 *                 description: "Q13: Agriculture/Farmers"
 *                 example: 0
 *               q10_9:
 *                 type: integer
 *                 description: "Q13: Water supply"
 *                 example: 1
 *               q10_10:
 *                 type: integer
 *                 description: "Q13: Electricity"
 *                 example: 0
 *               q10_11:
 *                 type: integer
 *                 description: "Q13: Women safety"
 *                 example: 1
 *               q10_12:
 *                 type: integer
 *                 description: "Q13: Social welfare schemes"
 *                 example: 0
 *               q10_13:
 *                 type: integer
 *                 description: "Q13: Environment/Pollution"
 *                 example: 1
 *               q10_14:
 *                 type: integer
 *                 description: "Q13: Other local issues"
 *                 example: 0
 *               q10_44:
 *                 type: integer
 *                 description: "Q13: Inflation/Price rise"
 *                 example: 0
 *               q10_99:
 *                 type: integer
 *                 description: "Q13: Inflation/Price rise"
 *                 example: 0
 *               q10_other:
 *                 type: string
 *                 description: Q13 (frontend) other specify
 *                 example: "Healthcare"
 *               
 *               # Response Demographics
 *               consent:
 *                 type: integer
 *                 description: Informed consent response (1=Yes Continue, 2=No Stop)
 *                 example: 1
 *               resp_age:
 *                 type: integer
 *                 description: Respondent age (complete years, 10-99)
 *                 example: 35
 *               resp_registered_voter:
 *                 type: integer
 *                 description: Registered voter status (1=Yes, 2=No)
 *                 example: 1
 *               resp_gender:
 *                 type: integer
 *                 description: Respondent gender (1=Male, 2=Female)
 *                 example: 1
 *               resp_religion:
 *                 type: integer
 *                 description: Respondent religion
 *                 example: 1
 *               resp_religion_oth:
 *                 type: string
 *                 description: Other religion specify
 *                 example: "Sikh"
 *               resp_caste_jati:
 *                 type: integer
 *                 description: "Q22: Caste/Jati code (1-47, 44, 88)"
 *                 example: 5
 *               resp_caste_jati_oth:
 *                 type: string
 *                 description: "Q22: Other caste specify"
 *                 example: "Other Backward Class"
 *               resp_social_cat:
 *                 type: integer
 *                 description: Social category
 *                 example: 2
 *               resp_female_edu:
 *                 type: integer
 *                 description: Female education level
 *                 example: 3
 *               resp_male_edu:
 *                 type: integer
 *                 description: Male education level
 *                 example: 4
 *               resp_occupation:
 *                 type: integer
 *                 description: Occupation
 *                 example: 2
 *               thanks_future:
 *                 type: integer
 *                 description: Future contact consent
 *                 example: 1
 *               
 *               # QC Fields
 *               qc_teleform_user_id:
 *                 type: integer
 *                 description: QC user ID
 *                 example: 456
 *               qc:
 *                 type: integer
 *                 description: "QC status (0=Not done, 1=Done)"
 *                 example: 1
 *               qc_assign_date:
 *                 type: string
 *                 format: date
 *                 description: QC assignment date
 *                 example: "2024-01-15"
 *               qc_audio_status:
 *                 type: integer
 *                 description: Audio QC status
 *                 example: 1
 *               qc_q2:
 *                 type: integer
 *                 description: "QC check: Q2 validation"
 *                 example: 1
 *               qc_q3:
 *                 type: integer
 *                 description: "QC check: Q3 validation"
 *                 example: 1
 *               qc_q4:
 *                 type: integer
 *                 description: "QC check: Q4 validation"
 *                 example: 1
 *               qc_q5:
 *                 type: integer
 *                 description: "QC check: Q5 validation"
 *                 example: 1
 *               qc_q6:
 *                 type: integer
 *                 description: "QC check: Q6 validation"
 *                 example: 1
 *               qc_q7:
 *                 type: integer
 *                 description: "QC check: Q7 validation"
 *                 example: 1
 *               qc_q8:
 *                 type: integer
 *                 description: "QC check: Q8 validation"
 *                 example: 1
 *               qc_q9:
 *                 type: string
 *                 maxLength: 1000
 *                 description: "QC check: Q9 validation (VARCHAR(1000))"
 *                 example: "Survey completed successfully with all questions answered"
 *               qc_q_intro:
 *                 type: integer
 *                 description: "QC check: Introduction quality"
 *                 example: 1
 *               qc_q12:
 *                 type: integer
 *                 description: "QC check: Q12 validation"
 *                 example: 1
 *               qc_q11:
 *                 type: integer
 *                 description: "QC check: Q11 validation"
 *                 example: 1
 *               qc_q16:
 *                 type: integer
 *                 description: "QC check: Q16 validation"
 *                 example: 1
 *               qc_q14:
 *                 type: integer
 *                 description: "QC check: Q14 validation"
 *                 example: 1
 *               qc_q28:
 *                 type: integer
 *                 description: "QC check: Q28 validation"
 *                 example: 1
 *               qc_remark:
 *                 type: integer
 *                 description: QC overall remark code
 *                 example: 1
 *               qc_complete_date:
 *                 type: string
 *                 format: date-time
 *                 description: QC completion timestamp
 *                 example: "2024-01-15T14:30:00Z"
 *               qc_status:
 *                 type: integer
 *                 description: "QC final status (1=Approved, 2=Rejected)"
 *                 example: 1
 *               
 *               # System Fields
 *               form_duration_seconds:
 *                 type: integer
 *                 description: Time spent on form in seconds
 *                 example: 300
 *               language_used:
 *                 type: string
 *                 enum: [english, bengali, hindi]
 *                 description: Language used for interview
 *                 example: "english"
 *               user_timezone:
 *                 type: string
 *                 description: User timezone
 *                 example: "Asia/Kolkata"
 *               user_localdatetime:
 *                 type: string
 *                 description: User local date time
 *                 example: "2024-01-15 16:00:00"
 *               final_submit:
 *                 type: integer
 *                 description: 1=Form completed and submitted
 *                 example: 1
 *               call_reschedule_datetime:
 *                 type: string
 *                 format: date-time
 *                 description: Rescheduled date and time
 *                 example: "2024-01-16T10:00:00Z"
 *               q_call_drop:
 *                 type: integer
 *                 description: Call drop status
 *                 example: 0
 *               
 *               # Additional Fields
 *               number_status:
 *                 type: integer
 *                 description: 1=Ring, 2=Not Ring, 3=Invalid
 *                 example: 1
 *               call_not_ring:
 *                 type: integer
 *                 description: 1=Switched Off, 2=Not Reachable, 3=Busy
 *                 example: 0
 *               call_ring_status:
 *                 type: integer
 *                 description: 1=Answered, 2=Not Answered
 *                 example: 1
 *               q_call_status:
 *                 type: integer
 *                 description: Call status outcome (1=Continue, 2=Wrong Number, 5=Reschedule/Not Available)
 *                 example: 1
 *               q_interview_status:
 *                 type: integer
 *                 description: Interview completion status (1=Completed, 2=Partial, 3=Dropped, 4=Refused)
 *                 example: 1
 *               reject_reason:
 *                 type: integer
 *                 description: Rejection reason code
 *                 example: 0
 *               reject_date:
 *                 type: string
 *                 format: date
 *                 description: Rejection date
 *                 example: "2024-01-15"
 *               recomplete:
 *                 type: integer
 *                 description: Survey re-completed flag
 *                 example: 0
 *               recomplete_date:
 *                 type: string
 *                 format: date-time
 *                 description: Re-completion timestamp
 *                 example: "2024-01-15T15:00:00Z"
 *               recomplete_by:
 *                 type: integer
 *                 description: User who re-completed
 *                 example: 123
 *               pre_survey_calling_id:
 *                 type: integer
 *                 description: Previous survey attempt ID
 *                 example: 0
 *               re_sent_for_calling:
 *                 type: integer
 *                 description: Re-sent for calling flag
 *                 example: 0
 *               weight:
 *                 type: number
 *                 format: float
 *                 description: Survey weight for analysis
 *                 example: 1.00000
 *               non_weight:
 *                 type: integer
 *                 description: Non-weighted indicator
 *                 example: 1
 *               response:
 *                 type: integer
 *                 description: Response status
 *                 example: 1
 *               q18:
 *                 type: integer
 *                 description: Q18 response
 *                 example: 1
 *               qc_rejection_level:
 *                 type: integer
 *                 description: QC rejection level
 *                 example: 0
 *               status_new:
 *                 type: integer
 *                 description: New status field
 *                 example: 2
 *               final_submit_new:
 *                 type: integer
 *                 description: New final submit field
 *                 example: 1
 *             example:
 *               status: 2
 *               consent: 1
 *               resp_age: 35
 *               resp_registered_voter: 1
 *               resp_gender: 1
 *               thanks_future: 1
 *               q1_1: 1
 *               q1_2: 0
 *               q1_3: 0
 *               q1_4: 0
 *               q1_5: 0
 *               q1_44: 0
 *               q2: 1
 *               q7_3: 1
 *               q7_5: 1
 *               q7_7: 1
 *               q7_10: 1
 *               q8_3: 1
 *               q8_5: 1
 *               q8_7: 1
 *               q8_10: 1
 *               q8_12: 1
 *               q8_14: 1
 *               q8a: 4
 *               q8b: 3
 *               q8c: 4
 *               q9_2: 1
 *               q9_4: 1
 *               q9_6: 1
 *               q9_8: 1
 *               q9_10: 1
 *               q9_12: 1
 *               q10_1: 1
 *               q10_2: 1
 *               q10_6: 1
 *               q10_7: 1
 *               q10_9: 1
 *               q10_11: 1
 *               q10_13: 1
 *               resp_religion: 1
 *               resp_caste_jati: 5
 *               resp_social_cat: 2
 *               resp_female_edu: 3
 *               resp_male_edu: 4
 *               resp_occupation: 2
 *               qc_teleform_user_id: 456
 *               qc: 1
 *               qc_status: 1
 *               qc_q9: "Survey completed successfully with all questions answered"
 *               form_duration_seconds: 300
 *               language_used: "english"
 *               final_submit: 1
 *               q_call_drop: 0
 *               number_status: 1
 *               call_ring_status: 1
 *               q_call_status: 1
 *               q_interview_status: 1
 *               weight: 1.00000
 *               non_weight: 1
 *               response: 1
 *               status_new: 2
 *               final_submit_new: 1
 *     responses:
 *       200:
 *         description: Interview comprehensive update completed successfully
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
 *                   example: "Interview comprehensive update completed successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 form_logged:
 *                   type: boolean
 *                   description: Whether form data was saved to log table
 *                   example: true
 *       400:
 *         description: Bad request - Invalid data format or interview ID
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
router.put('/:id/comprehensive',
  requireAuthMiddleware,
  validateBody(CatiSurveyCallingInterviewComprehensiveUpdateDto),
  catiSurveyCallingInterviewController.comprehensiveUpdateInterview
);

/**
 * @swagger
 * /api/cati/interviews/{id}/qc-log/comprehensive:
 *   post:
 *     summary: Comprehensive QC log interview by ID
 *     description: |
 *       Saves QC form data to cati_survey_qc_log table. This endpoint is used for logging QC form data
 *       with two types of save operations:
 *       - save_type = 1: onChange/onClick auto-save (intermediate saves)
 *       - save_type = 2: Submit button click (final submit)
 *       
 *       **Features:**
 *       - Saves complete QC form data as JSON
 *       - Tracks QC user who saved the form
 *       - Supports both auto-save and final submit operations
 *       - Validates interview exists before logging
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
 *             required:
 *               - qc_teleform_user_id
 *               - save_type
 *               - qc_data
 *             properties:
 *               qc_teleform_user_id:
 *                 type: integer
 *                 description: QC user ID who is saving the form
 *                 example: 456
 *               save_type:
 *                 type: integer
 *                 enum: [1, 2]
 *                 description: |
 *                   Type of save operation:
 *                   - 1: onChange/onClick auto-save (intermediate saves)
 *                   - 2: Submit button click (final submit)
 *                 example: 1
 *               qc_data:
 *                 type: object
 *                 description: Complete QC form data as JSON object
 *                 example:
 *                   qc_status: 1
 *                   qc_q2: 1
 *                   qc_q3: 1
 *                   qc_q4: 1
 *                   qc_q9: "QC remarks here"
 *                   qc_complete_date: "2024-01-15T10:30:00Z"
 *     responses:
 *       200:
 *         description: QC log saved successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     survey_id:
 *                       type: integer
 *                       example: 123
 *                     qc_teleform_user_id:
 *                       type: integer
 *                       example: 456
 *                     qc_data:
 *                       type: object
 *                       description: QC form data as JSON
 *                     save_type:
 *                       type: integer
 *                       example: 1
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00.000Z"
 *                     qc_logged:
 *                       type: boolean
 *                       example: true
 *                 message:
 *                   type: string
 *                   example: "QC log saved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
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
router.post('/:id/qc-log/comprehensive',
  requireAuthMiddleware,
  validateBody(CatiSurveyQcLogComprehensiveDto),
  catiSurveyCallingInterviewController.qclogcomprehensive
);

/**
 * @swagger
 * /api/cati/interviews/{id}/data-entry-teleform:
 *   put:
 *     summary: Update data entry teleform fields for interview
 *     description: |
 *       Update data entry teleform fields for a specific interview.
 *       This is a simplified version without date extraction logic.
 *       All fields are optional - only provide the fields you want to update.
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
 *             $ref: '#/components/schemas/UpdateCatiSurveyCallingInterviewDto'
 *           example:
 *             status: 4
 *             form_duration_seconds: 133
 *             language_used: "english"
 *     responses:
 *       200:
 *         description: Data entry teleform updated successfully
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
 *                   example: "Data entry teleform updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/CatiSurveyCallingInterview'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid interview ID or validation error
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
router.put('/:id/data-entry-teleform',
  requireAuthMiddleware,
  validateBody(UpdateCatiSurveyCallingInterviewDto),
  catiSurveyCallingInterviewController.updateDataEntryTeleform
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
