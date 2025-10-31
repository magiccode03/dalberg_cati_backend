/**
 * QC Interview Progress Detail Routes
 * Based on comprehensive API documentation from qc_interview_progress_report.md
 */

import { Router } from 'express';
import { QcInterviewProgressDetailController } from '@/controllers/dataquality/qc-interview-progress-detail.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { QcInterviewProgressDetailFiltersDto } from '@/dto/dataquality/qc-interview-progress-detail.dto';

const router = Router();
const controller = new QcInterviewProgressDetailController();

/**
 * @swagger
 * components:
 *   schemas:
 *     QcInterviewProgressDetailInterview:
 *       type: object
 *       properties:
 *         server_id:
 *           type: integer
 *           description: Unique interview identifier
 *           example: 301501
 *         interview_date:
 *           type: string
 *           format: date
 *           description: Date of interview
 *           example: "2025-06-14"
 *         ac_code:
 *           type: integer
 *           description: Assembly Constituency code
 *           example: 71
 *         ac_name:
 *           type: string
 *           description: Assembly Constituency name
 *           example: "Bihariganj"
 *         district_name:
 *           type: string
 *           description: District name
 *           example: "Madhepura"
 *         pc_name:
 *           type: string
 *           description: Parliamentary Constituency name
 *           example: "Madhepura"
 *         ps_code:
 *           type: string
 *           description: Polling Station code
 *           example: "71_71"
 *         ps_name:
 *           type: string
 *           description: Polling Station name
 *           example: "71. Primary School, Rajani Milik, West Bhag"
 *         interviewer_id:
 *           type: string
 *           description: Interviewer identifier
 *           example: "1100"
 *         supervisor_id:
 *           type: string
 *           description: Supervisor identifier
 *           example: "811"
 *         user_id:
 *           type: integer
 *           description: Enumerator user ID
 *           example: 123
 *         respondent_name:
 *           type: string
 *           description: Respondent name
 *           example: "John Doe"
 *         gender:
 *           type: string
 *           description: Gender
 *           enum: [Male, Female, Other, Not Specified]
 *           example: "Male"
 *         age:
 *           type: integer
 *           description: Age
 *           example: 35
 *         mobile_no:
 *           type: string
 *           description: Mobile number
 *           example: "9876543210"
 *         social_category:
 *           type: integer
 *           description: Social category
 *           example: 1
 *         religion:
 *           type: integer
 *           description: Religion
 *           example: 1
 *         audio_qc_complete_date:
 *           type: string
 *           format: date
 *           description: Audio QC completion date
 *           example: "2025-06-14"
 *         audio_qc_status:
 *           type: string
 *           description: Audio QC status
 *           enum: [Pass, Fail, Pending, NA, Not Specified]
 *           example: "Pass"
 *         audio_qc_id:
 *           type: string
 *           description: Audio QC user ID
 *           example: "123"
 *         audio1_status:
 *           type: string
 *           description: Audio QC status
 *           enum: [Pass, Fail, Pending, NA, Not Specified]
 *           example: "Pass"
 *         qc_rejection_level:
 *           type: integer
 *           description: QC rejection level
 *           example: 0
 *         qc_audio_status:
 *           type: integer
 *           description: QC audio status
 *           example: 1
 *         tele_qc_complete_date:
 *           type: string
 *           format: date
 *           description: Tele QC completion date
 *           example: "2025-06-14"
 *         tele_qc_status:
 *           type: string
 *           description: Tele QC status
 *           enum: [Pass, Fail, Pending, NA, Not Specified]
 *           example: "Pass"
 *         tele_qc_id:
 *           type: string
 *           description: Tele QC user ID
 *           example: "123"
 *         qc_scenario_color:
 *           type: string
 *           description: QC scenario color
 *           enum: [green, red, blue, gray]
 *           example: "green"
 *         outcome_color:
 *           type: string
 *           description: Outcome color
 *           enum: [green, red, blue, gray]
 *           example: "green"
 *         gps_qc_status:
 *           type: string
 *           description: GPS QC status
 *           enum: [Pass, Fail, Pending, NA, Not Specified]
 *           example: "Pass"
 *         broadcast_status:
 *           type: string
 *           description: Broadcast status
 *           enum: [Pass, Fail, Pending, NA, Not Specified]
 *           example: "Pass"
 *         agency_id:
 *           type: integer
 *           description: Agency ID
 *           example: 1
 *         tele_qc:
 *           type: integer
 *           description: Tele QC flag
 *           example: 1
 *         audio_qc:
 *           type: integer
 *           description: Audio QC flag
 *           example: 1
 *         status:
 *           type: integer
 *           description: Status
 *           example: 10
 *         status_reason_reject:
 *           type: integer
 *           description: Status reason reject
 *           example: 0
 *         submission_token:
 *           type: string
 *           description: Submission token
 *           example: "abc123"
 *         audio:
 *           type: integer
 *           description: Audio flag
 *           example: 1
 *         audio_duration:
 *           type: integer
 *           description: Audio duration in seconds
 *           example: 300
 *         start_time:
 *           type: string
 *           format: date-time
 *           description: Start time
 *           example: "2025-06-14T10:00:00Z"
 *         end_time:
 *           type: string
 *           format: date-time
 *           description: End time
 *           example: "2025-06-14T10:05:00Z"
 *         gps_lat:
 *           type: string
 *           description: GPS latitude
 *           example: "25.123456"
 *         gps_lng:
 *           type: number
 *           description: GPS longitude
 *           example: 85.123456
 *         gps:
 *           type: string
 *           description: GPS coordinates
 *           example: "25.123456,85.123456"
 *         qc_scenario:
 *           type: integer
 *           description: QC scenario
 *           example: 1
 *         manual_qc:
 *           type: integer
 *           description: Manual QC flag
 *           example: 0
 *         call_recordings:
 *           type: array
 *           description: Call recordings metadata
 *           items:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 example: "/202510/recording.mp3"
 *               time:
 *                 type: string
 *                 example: "2025-10-06 11:44:38"
 *               nodeid:
 *                 type: string
 *                 example: "to"
 *               visitId:
 *                 type: string
 *                 example: "1759731250362"
 *         audio_file:
 *           type: string
 *           description: Audio file URL with authentication
 *           example: "https://api.example.com/Audio/v1/recording?data=..."
 *         edit_available:
 *           type: boolean
 *           description: Whether edit is available
 *           example: true
 *         qc_outcome:
 *           type: string
 *           description: QC outcome
 *           enum: [Pass, Fail, Pending, Unknown]
 *           example: "Pass"
 *         audio_1_quality:
 *           type: string
 *           description: Audio quality
 *           enum: [Pass, Fail, Pending, Not Required, Not Specified]
 *           example: "Pass"
 *     
 *     QcInterviewProgressDetailPagination:
 *       type: object
 *       properties:
 *         current_page:
 *           type: integer
 *           description: Current page number
 *           example: 1
 *         per_page:
 *           type: integer
 *           description: Records per page
 *           example: 50
 *         total_count:
 *           type: integer
 *           description: Total number of records
 *           example: 150
 *         total_pages:
 *           type: integer
 *           description: Total number of pages
 *           example: 3
 *         has_next:
 *           type: boolean
 *           description: Whether there is a next page
 *           example: true
 *         has_previous:
 *           type: boolean
 *           description: Whether there is a previous page
 *           example: false
 *     
 *     QcInterviewProgressDetailSorting:
 *       type: object
 *       properties:
 *         field:
 *           type: string
 *           description: Sort field
 *           example: "server_id"
 *         direction:
 *           type: string
 *           enum: [ASC, DESC]
 *           description: Sort direction
 *           example: "ASC"
 *     
 *     QcInterviewProgressDetailResponse:
 *       type: object
 *       properties:
 *         pagination:
 *           $ref: '#/components/schemas/QcInterviewProgressDetailPagination'
 *         filters_applied:
 *           type: object
 *           description: Applied filters
 *           properties:
 *             server_id:
 *               type: integer
 *               nullable: true
 *             interview_date:
 *               type: string
 *               nullable: true
 *             ac_code:
 *               type: integer
 *               nullable: true
 *             interviewer_id:
 *               type: string
 *               nullable: true
 *             qc_date:
 *               type: array
 *               items:
 *                 type: string
 *               nullable: true
 *             qc_id:
 *               type: integer
 *               nullable: true
 *             audio_qc_status:
 *               type: array
 *               items:
 *                 type: integer
 *               nullable: true
 *             audio1_status:
 *               type: array
 *               items:
 *                 type: integer
 *               nullable: true
 *             qc_scenario_color:
 *               type: array
 *               items:
 *                 type: string
 *               nullable: true
 *         sorting:
 *           $ref: '#/components/schemas/QcInterviewProgressDetailSorting'
 *         interviews:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/QcInterviewProgressDetailInterview'
 *     
 *     QcInterviewProgressDetailFilterOptions:
 *       type: object
 *       properties:
 *         interview_dates:
 *           type: array
 *           items:
 *             type: string
 *           description: Available interview dates
 *         ac_codes:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               ac_code:
 *                 type: integer
 *               ac_name:
 *                 type: string
 *           description: Available AC codes
 *         interviewer_ids:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               interviewer_id:
 *                 type: string
 *               interviewer_name:
 *                 type: string
 *           description: Available interviewer IDs
 *         qc_dates:
 *           type: array
 *           items:
 *             type: string
 *           description: Available QC dates
 *         qc_users:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               qc_id:
 *                 type: integer
 *               qc_name:
 *                 type: string
 *           description: Available QC users
 *         audio_qc_status_options:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               value:
 *                 type: integer
 *               label:
 *                 type: string
 *           description: Audio QC status options
 *         audio1_status_options:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               value:
 *                 type: integer
 *               label:
 *                 type: string
 *           description: Audio1 status options
 *         qc_scenario_color_options:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               value:
 *                 type: string
 *               label:
 *                 type: string
 *           description: QC scenario color options
 *     
 *     ApiResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Success status
 *         data:
 *           type: object
 *           description: Response data
 *         message:
 *           type: string
 *           description: Response message
 *     
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Success status
 *           example: false
 *         message:
 *           type: string
 *           description: Error message
 *         error_code:
 *           type: string
 *           description: Error code
 *         status_code:
 *           type: integer
 *           description: HTTP status code
 */

/**
 * @swagger
 * /api/capi/dqm/qc/interview/progress/detail:
 *   get:
 *     summary: Get QC Interview Progress Detail
 *     description: Retrieve QC interview progress details with filtering and pagination
 *     tags: [Data Quality - QC Interview Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Unique interview identifier
 *         example: 301501
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, custom, l3, l7, l15, currentmonth]
 *         description: |
 *           Interview date filter:
 *           - all: No date filtering
 *           - today: Today's date
 *           - yesterday: Yesterday's date
 *           - dby: Day before yesterday
 *           - custom: Custom date range (requires custom_date and custom_date_end)
 *           - l3: Last 3 days
 *           - l7: Last 7 days
 *           - l15: Last 15 days
 *           - currentmonth: Current month (up to today)
 *           Can also accept exact date (YYYY-MM-DD) for backward compatibility
 *         example: "today"
 *       - in: query
 *         name: custom_date
 *         schema:
 *           type: string
 *           format: date
 *         description: "Start date for custom date range. Required when interview_date is 'custom'. Format: YYYY-MM-DD"
 *         example: "2025-01-01"
 *       - in: query
 *         name: custom_date_end
 *         schema:
 *           type: string
 *           format: date
 *         description: "End date for custom date range. Required when interview_date is 'custom'. Format: YYYY-MM-DD"
 *         example: "2025-01-31"
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 71
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer identifier
 *         example: "1100"
 *       - in: query
 *         name: qc_date
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             format: date
 *         description: QC completion date filter (can be multiple)
 *         example: ["2025-06-14", "2025-06-15"]
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: QC user identifier
 *         example: 123
 *       - in: query
 *         name: audio_qc_status
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [0, 1, 2, 3]
 *         description: Audio QC status filter (0=NA, 1=Pass, 2=Fail, 3=Pending)
 *         example: [1, 2]
 *       - in: query
 *         name: audio1_status
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [0, 1, 2, 3]
 *         description: Audio1 status filter (0=NA, 1=Pass, 2=Fail, 3=Pending)
 *         example: [1, 2]
 *       - in: query
 *         name: qc_scenario_color
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [blue, red, green, amber]
 *         description: QC outcome color filter
 *         example: ["blue", "red"]
 *       - in: query
 *         name: audio_fail_reason
 *         schema:
 *           type: string
 *           enum: [survey_conversation_gender, survey_conversation_upcoming, survey_conversation_2021_ae, survey_conversation_2024_election, no_conversation, irrelevant_conversation, interviewer_more_than_respondent_gender, interviewer_more_than_respondent_upcoming, interviewer_more_than_respondent_2021_ae, interviewer_more_than_respondent_2024_election, cannot_hear_response_clearly_gender, cannot_hear_response_clearly_upcoming, cannot_hear_response_clearly_2021_ae, cannot_hear_response_clearly_2024_election, duplicate_audio, interviewer_acting_as_respondent, same_respondent_as_before]
 *         description: "Audio fail reason filter based on audio_qc_rejection_level and qc_audio_status combinations"
 *         example: "survey_conversation_gender"
 *       - in: query
 *         name: qc_outcome
 *         schema:
 *           type: string
 *           enum: [Pass, Fail, Pending]
 *         description: |
 *           QC Outcome filter based on interview status:
 *           - Pass: status = 10 (Valid)
 *           - Fail: status = 20 (Rejected)
 *           - Pending: status NOT IN (10, 20) - all other statuses
 *         example: "Pass"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *         example: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Records per page
 *         example: 50
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [server_id, interview_date, ac_code, interviewer_id, audio_qc_complete_date]
 *           default: server_id
 *         description: Sort field
 *         example: "server_id"
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: ASC
 *         description: Sort direction
 *         example: "ASC"
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID (optional, returns all agencies if not provided)
 *         example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved QC interview progress details
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/QcInterviewProgressDetailResponse'
 *             examples:
 *               success:
 *                 summary: Successful response
 *                 value:
 *                   success: true
 *                   data:
 *                     pagination:
 *                       current_page: 1
 *                       per_page: 50
 *                       total_count: 150
 *                       total_pages: 3
 *                       has_next: true
 *                       has_previous: false
 *                     filters_applied:
 *                       server_id: null
 *                       interview_date: null
 *                       ac_code: null
 *                       interviewer_id: null
 *                       qc_date: null
 *                       qc_id: null
 *                       audio_qc_status: null
 *                       audio1_status: null
 *                       qc_scenario_color: null
 *                     sorting:
 *                       field: "server_id"
 *                       direction: "ASC"
 *                     interviews:
 *                       - server_id: 301501
 *                         interview_date: "2025-06-14"
 *                         ac_code: 71
 *                         ac_name: "Bihariganj"
 *                         district_name: "Madhepura"
 *                         pc_name: "Madhepura"
 *                         ps_code: "71_71"
 *                         ps_name: "71. Primary School, Rajani Milik, West Bhag"
 *                         interviewer_id: "1100"
 *                         supervisor_id: "811"
 *                         user_id: 123
 *                         respondent_name: "John Doe"
 *                         gender: "Male"
 *                         age: 35
 *                         mobile_no: "9876543210"
 *                         social_category: 1
 *                         religion: 1
 *                         audio_qc_complete_date: "2025-06-14"
 *                         audio_qc_status: "Pass"
 *                         audio_qc_id: "123"
 *                         audio1_status: "Pass"
 *                         qc_rejection_level: 0
 *                         qc_audio_status: 1
 *                         tele_qc_complete_date: "2025-06-14"
 *                         tele_qc_status: "Pass"
 *                         tele_qc_id: "123"
 *                         qc_scenario_color: "green"
 *                         outcome_color: "green"
 *                         gps_qc_status: "Pass"
 *                         broadcast_status: "Pass"
 *                         agency_id: 1
 *                         tele_qc: 1
 *                         audio_qc: 1
 *                         status: 10
 *                         status_reason_reject: 0
 *                         submission_token: "abc123"
 *                         audio: 1
 *                         audio_duration: 300
 *                         start_time: "2025-06-14T10:00:00Z"
 *                         end_time: "2025-06-14T10:05:00Z"
 *                         gps_lat: "25.123456"
 *                         gps_lng: 85.123456
 *                         gps: "25.123456,85.123456"
 *                         qc_scenario: 1
 *                         manual_qc: 0
 *                         call_recordings:
 *                           - file: "/202510/recording.mp3"
 *                             time: "2025-10-06 11:44:38"
 *                             nodeid: "to"
 *                             visitId: "1759731250362"
 *                         audio_file: "https://api.example.com/Audio/v1/recording?data=..."
 *                         edit_available: true
 *                         qc_outcome: "Pass"
 *                         audio_1_quality: "Pass"
 *                   message: "Data retrieved successfully"
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               bad_request:
 *                 summary: Bad request
 *                 value:
 *                   success: false
 *                   message: "Invalid parameters"
 *                   error_code: "INVALID_PARAMETERS"
 *                   status_code: 400
 *       401:
 *         description: Unauthorized - Invalid or missing authentication token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

// Main endpoint - Get QC Interview Progress Detail
router.get(
  '/',
  requireAuthMiddleware,
  controller.getProgressDetail.bind(controller)
);

/**
 * @swagger
 * /api/capi/dqm/qc/interview/progress/detail/filter-options:
 *   get:
 *     summary: Get Filter Options for QC Interview Progress Detail
 *     description: Retrieve available filter options for QC interview progress detail
 *     tags: [Data Quality - QC Interview Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code (optional, filters interviewer IDs)
 *         example: 71
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID (optional, returns all agencies if not provided)
 *         example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved filter options
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/QcInterviewProgressDetailFilterOptions'
 *             examples:
 *               success:
 *                 summary: Successful response
 *                 value:
 *                   success: true
 *                   data:
 *                     interview_dates:
 *                       - "2025-06-14"
 *                       - "2025-06-13"
 *                       - "2025-06-12"
 *                     ac_codes:
 *                       - ac_code: 71
 *                         ac_name: "Bihariganj"
 *                       - ac_code: 72
 *                         ac_name: "Madhepura"
 *                     interviewer_ids:
 *                       - interviewer_id: "1100"
 *                         interviewer_name: "Interviewer 1100"
 *                       - interviewer_id: "1101"
 *                         interviewer_name: "Interviewer 1101"
 *                     qc_dates:
 *                       - "2025-06-14"
 *                       - "2025-06-13"
 *                     qc_users:
 *                       - qc_id: 123
 *                         qc_name: "QC User 1"
 *                       - qc_id: 124
 *                         qc_name: "QC User 2"
 *                     audio_qc_status_options:
 *                       - value: 1
 *                         label: "Pass"
 *                       - value: 2
 *                         label: "Fail"
 *                       - value: 3
 *                         label: "Pending"
 *                       - value: 0
 *                         label: "NA"
 *                     audio1_status_options:
 *                       - value: 1
 *                         label: "Pass"
 *                       - value: 2
 *                         label: "Fail"
 *                       - value: 3
 *                         label: "Pending"
 *                       - value: 0
 *                         label: "NA"
 *                     qc_scenario_color_options:
 *                       - value: "blue"
 *                         label: "Pending"
 *                       - value: "red"
 *                         label: "Fail"
 *                       - value: "green"
 *                         label: "Pass"
 *                       - value: "amber"
 *                         label: "Amber"
 *                   message: "Data retrieved successfully"
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing authentication token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

// Filter options endpoint
router.get(
  '/filter-options',
  requireAuthMiddleware,
  controller.getFilterOptions.bind(controller)
);

export default router;
