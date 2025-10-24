import { Router } from 'express';
import { InterviewController } from '@/controllers/interview.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { InterviewQueryDto } from '@/dto/interview.dto';

const router = Router();
const interviewController = new InterviewController();

/**
 * @swagger
 * components:
 *   schemas:
 *     Interview:
 *       type: object
 *       properties:
 *         server_id:
 *           type: integer
 *           description: Primary key
 *         submission_token:
 *           type: string
 *           description: Submission token
 *         server_time:
 *           type: string
 *           format: date-time
 *           description: Server time
 *         server_date:
 *           type: string
 *           format: date
 *           description: Server date
 *         user_id:
 *           type: integer
 *           description: User ID
 *         form_version:
 *           type: string
 *           description: Form version
 *         app_id:
 *           type: integer
 *           description: App ID
 *         app_instance_id:
 *           type: integer
 *           description: App instance ID
 *         sample_type:
 *           type: integer
 *           description: Sample type
 *         form_id:
 *           type: integer
 *           description: Form ID
 *         agency_id:
 *           type: integer
 *           description: Agency ID
 *         interviewer_id:
 *           type: string
 *           description: Interviewer ID
 *         supervisor_id:
 *           type: string
 *           description: Supervisor ID
 *         interview_date:
 *           type: string
 *           format: date
 *           description: Interview date
 *         device_id:
 *           type: string
 *           description: Device ID
 *         collect_device_id:
 *           type: string
 *           description: Collect device ID
 *         total_duration:
 *           type: integer
 *           description: Total duration
 *         screen_duration:
 *           type: integer
 *           description: Screen duration
 *         imp_q_start:
 *           type: integer
 *           description: Important question start
 *         imp_q_end:
 *           type: integer
 *           description: Important question end
 *         total_duration_imp_q:
 *           type: integer
 *           description: Total duration important questions
 *         audio:
 *           type: integer
 *           description: Audio flag
 *         audio_duration:
 *           type: integer
 *           description: Audio duration
 *         start_time:
 *           type: string
 *           format: date-time
 *           description: Start time
 *         end_time:
 *           type: string
 *           format: date-time
 *           description: End time
 *         district_code:
 *           type: integer
 *           description: District code
 *         region_code:
 *           type: integer
 *           description: Region code
 *         pc_code:
 *           type: integer
 *           description: PC code
 *         ac_code:
 *           type: integer
 *           description: AC code
 *         ps_code:
 *           type: string
 *           description: PS code
 *         polling_station_no:
 *           type: integer
 *           description: Polling station number
 *         locality_type:
 *           type: integer
 *           description: Locality type
 *         agree:
 *           type: integer
 *           description: Agree flag
 *         age:
 *           type: integer
 *           description: Age
 *         age_group:
 *           type: integer
 *           description: Age group
 *         register_constituency:
 *           type: integer
 *           description: Register constituency
 *         gender:
 *           type: integer
 *           description: Gender
 *         religion:
 *           type: integer
 *           description: Religion
 *         social_category:
 *           type: integer
 *           description: Social category
 *         caste:
 *           type: integer
 *           description: Caste
 *         education:
 *           type: integer
 *           description: Education
 *         occupation:
 *           type: integer
 *           description: Occupation
 *         respondent_name:
 *           type: string
 *           description: Respondent name
 *         share_mobile_no:
 *           type: integer
 *           description: Share mobile number flag
 *         mobile_no:
 *           type: string
 *           description: Mobile number
 *         contact_future:
 *           type: integer
 *           description: Contact future flag
 *         gps_lat:
 *           type: number
 *           description: GPS latitude
 *         gps_lng:
 *           type: number
 *           description: GPS longitude
 *         gps:
 *           type: string
 *           description: GPS coordinates
 *         gps_accuracy:
 *           type: number
 *           description: GPS accuracy
 *         photo_ps:
 *           type: integer
 *           description: Photo PS flag
 *         photo_selfie:
 *           type: integer
 *           description: Photo selfie flag
 *         status:
 *           type: integer
 *           description: Status
 *         status_client:
 *           type: integer
 *           description: Status client
 *         show_to_client:
 *           type: integer
 *           description: Show to client flag
 *         client_audio_qc_id:
 *           type: integer
 *           description: Client audio QC ID
 *         client_audio_qc_date:
 *           type: string
 *           format: date
 *           description: Client audio QC date
 *         status_reason_reject:
 *           type: integer
 *           description: Status reason reject
 *         status_reason_onhold:
 *           type: integer
 *           description: Status reason on hold
 *         over_achievement:
 *           type: integer
 *           description: Over achievement flag
 *         over_achievement_category:
 *           type: integer
 *           description: Over achievement category
 *         timegap:
 *           type: integer
 *           description: Time gap
 *         distance:
 *           type: number
 *           description: Distance
 *         weight:
 *           type: number
 *           description: Weight
 *         nonweight:
 *           type: number
 *           description: Non weight
 *         qc:
 *           type: integer
 *           description: QC flag
 *         qc_id:
 *           type: integer
 *           description: QC ID
 *         qc_agency_id:
 *           type: integer
 *           description: QC agency ID
 *         tele_qc:
 *           type: integer
 *           description: Tele QC flag
 *         tele_qc_date:
 *           type: string
 *           format: date
 *           description: Tele QC date
 *         tele_qc_call_status:
 *           type: integer
 *           description: Tele QC call status
 *         tele_qc_status:
 *           type: integer
 *           description: Tele QC status
 *         tele_qc_id:
 *           type: integer
 *           description: Tele QC ID
 *         web_form_id:
 *           type: integer
 *           description: Web form ID
 *         callid:
 *           type: string
 *           description: Call ID
 *         tele_qc_complete_date:
 *           type: string
 *           format: date
 *           description: Tele QC complete date
 *         audio_qc:
 *           type: integer
 *           description: Audio QC flag
 *         audio_qc_date:
 *           type: string
 *           format: date
 *           description: Audio QC date
 *         audio_qc_status:
 *           type: integer
 *           description: Audio QC status
 *         audio_qc_id:
 *           type: integer
 *           description: Audio QC ID
 *         audio1_status:
 *           type: integer
 *           description: Audio 1 status
 *         audio2_status:
 *           type: integer
 *           description: Audio 2 status
 *         audio3_status:
 *           type: integer
 *           description: Audio 3 status
 *         audio_qc_complete_date:
 *           type: string
 *           format: date
 *           description: Audio QC complete date
 *         manual_qc:
 *           type: integer
 *           description: Manual QC flag
 *         status_change:
 *           type: integer
 *           description: Status change
 *         manual_qc_asssign_date:
 *           type: string
 *           format: date
 *           description: Manual QC assign date
 *         gps_qc:
 *           type: integer
 *           description: GPS QC flag
 *         gps_qc_status:
 *           type: integer
 *           description: GPS QC status
 *         gps_qc_date:
 *           type: string
 *           format: date
 *           description: GPS QC date
 *         gps_qc_id:
 *           type: string
 *           description: GPS QC ID
 *         qc_rechek:
 *           type: integer
 *           description: QC recheck flag
 *         qc_recheck_tele:
 *           type: integer
 *           description: QC recheck tele flag
 *         qc_recheck_audio:
 *           type: integer
 *           description: QC recheck audio flag
 *         qc_rechek_assign_date:
 *           type: string
 *           format: date
 *           description: QC recheck assign date
 *         qc_recheck_date:
 *           type: string
 *           format: date
 *           description: QC recheck date
 *         qc_recheck_qc_id:
 *           type: integer
 *           description: QC recheck QC ID
 *         qc_recheck_audio_qc_id:
 *           type: integer
 *           description: QC recheck audio QC ID
 *         qc_recheck_tele_qc_id:
 *           type: integer
 *           description: QC recheck tele QC ID
 *         qc_recheck_tele_complete_date:
 *           type: string
 *           format: date
 *           description: QC recheck tele complete date
 *         qc_recheck_audio_complete_date:
 *           type: string
 *           format: date
 *           description: QC recheck audio complete date
 *         qc_recheck_status_before:
 *           type: integer
 *           description: QC recheck status before
 *         qc_recheck_status_after:
 *           type: integer
 *           description: QC recheck status after
 *         qc_recheck_status_tele:
 *           type: integer
 *           description: QC recheck status tele
 *         qc_recheck_status_audio:
 *           type: integer
 *           description: QC recheck status audio
 *         created_at:
 *           type: integer
 *           description: Created at timestamp
 *         updated_at:
 *           type: integer
 *           description: Updated at timestamp
 *         audio_qc_rejection_level:
 *           type: integer
 *           description: Audio QC rejection level
 *         audio_qc_assigned_date:
 *           type: string
 *           format: date
 *           description: Audio QC assigned date
 *         qc_audio_status:
 *           type: integer
 *           description: QC audio status
 *         qc_q2:
 *           type: integer
 *           description: QC Q2
 *         qc_q3:
 *           type: integer
 *           description: QC Q3
 *         qc_q4:
 *           type: integer
 *           description: QC Q4
 *         qc_q5:
 *           type: integer
 *           description: QC Q5
 *         qc_q6:
 *           type: integer
 *           description: QC Q6
 *         qc_q7:
 *           type: integer
 *           description: QC Q7
 *         qc_q8:
 *           type: integer
 *           description: QC Q8
 *         qc_q9:
 *           type: string
 *           description: QC Q9
 *         gps_qc_assigned_date:
 *           type: string
 *           format: date
 *           description: GPS QC assigned date
 *         gps_qc_complete_date:
 *           type: string
 *           format: date
 *           description: GPS QC complete date
 *         instance_q5:
 *           type: string
 *           description: Instance Q5 (from instance table join)
 *         polling_station_name:
 *           type: string
 *           description: Polling station name (from master_polling_station table join)
 *         ac_name:
 *           type: string
 *           description: AC name (from master_ac table join)
 *         district_name:
 *           type: string
 *           description: District name (from master_ac table join)
 *         zone_name:
 *           type: string
 *           description: Zone name (from master_ac table join)
 *         pc_name:
 *           type: string
 *           description: PC name (from master_ac table join)
 *       required:
 *         - server_id
 *         - submission_token
 *         - sample_type
 *         - agency_id
 *         - age_group
 *         - status_client
 *         - show_to_client
 *         - over_achievement
 *         - weight
 *         - nonweight
 *         - qc_agency_id
 *         - tele_qc
 *         - tele_qc_status
 *         - audio_qc
 *         - audio_duration
 *         - audio1_status
 *         - audio2_status
 *         - audio3_status
 *         - audio_qc_status
 *         - manual_qc
 *         - gps_qc
 *         - gps_qc_status
 *         - audio_qc_rejection_level
 *         - qc_audio_status
 *         - qc_q2
 *         - qc_q3
 *         - qc_q4
 *         - qc_q5
 *         - qc_q6
 *         - qc_q7
 *         - qc_q8
 *     Pagination:
 *       type: object
 *       properties:
 *         current_page:
 *           type: integer
 *           example: 1
 *         total_pages:
 *           type: integer
 *           example: 10
 *         total_count:
 *           type: integer
 *           example: 1000
 *         page_size:
 *           type: integer
 *           example: 50
 *         has_next:
 *           type: boolean
 *           example: true
 *         has_previous:
 *           type: boolean
 *           example: false
 */

/**
 * @swagger
 * tags:
 *   name: Interview
 *   description: Interview table data management
 */

/**
 * @swagger
 * /api/interview:
 *   get:
 *     summary: Get interview data with advanced filtering and pagination
 *     description: |
 *       Retrieve interview data from the interview table with comprehensive filtering options.
 *       
 *       **Features:**
 *       - Advanced filtering by multiple fields
 *       - Dynamic table joins (instance, master_polling_station, master_ac)
 *       - Custom column selection
 *       - Pagination support (up to 15,000 records per page)
 *       - Flexible sorting
 *       
 *       **Join Options:**
 *       - `instance=1`: Join with instance table to get additional data
 *       - `master_polling_station=1`: Join with master_polling_station table
 *       - `master_ac=1`: Join with master_ac table for AC details
 *       
 *       **Column Selection:**
 *       - Default: Returns all interview table columns
 *       - Custom: Use `columns` parameter with comma-separated field names
 *       - With joins: Use table prefixes (e.g., `interview.gps,instance.q5`)
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Main Table: interview
 *     tags: [Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Filter by status
 *         example: 1
 *       - in: query
 *         name: gps_qc_status
 *         schema:
 *           type: integer
 *         description: Filter by GPS QC status
 *         example: 1
 *       - in: query
 *         name: audio_qc_status
 *         schema:
 *           type: integer
 *         description: Filter by audio QC status
 *         example: 1
 *       - in: query
 *         name: audio_qc_complete_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by audio QC complete date (YYYY-MM-DD)
 *         example: "2024-01-15"
 *       - in: query
 *         name: gps_qc_assigned_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by GPS QC assigned date (YYYY-MM-DD)
 *         example: "2024-01-15"
 *       - in: query
 *         name: gps_qc_complete_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by GPS QC complete date (YYYY-MM-DD)
 *         example: "2024-01-15"
 *       - in: query
 *         name: audio_qc_assigned_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by audio QC assigned date (YYYY-MM-DD)
 *         example: "2024-01-15"
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Filter by server ID
 *         example: 12345
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 1
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: Filter by QC ID
 *         example: 100
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: string
 *         description: Filter by PS code
 *         example: "PS001"
 *       - in: query
 *         name: polling_station_no
 *         schema:
 *           type: integer
 *         description: Filter by polling station number
 *         example: 1
 *       - in: query
 *         name: gender
 *         schema:
 *           type: integer
 *         description: Filter by gender
 *         example: 1
 *       - in: query
 *         name: instance
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *           default: 0
 *         description: Enable instance table join (0=disabled, 1=enabled)
 *         example: 1
 *       - in: query
 *         name: master_polling_station
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *           default: 0
 *         description: Enable master_polling_station table join (0=disabled, 1=enabled)
 *         example: 1
 *       - in: query
 *         name: master_ac
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *           default: 0
 *         description: Enable master_ac table join (0=disabled, 1=enabled)
 *         example: 1
 *       - in: query
 *         name: columns
 *         schema:
 *           type: string
 *         description: |
 *           Comma-separated list of columns to return. 
 *           Default: all columns.
 *           Use table prefixes for joined tables:
 *           - interview.* for interview table columns
 *           - master_ac.* for master_ac table columns (requires master_ac=1)
 *           - instance.* for instance table columns (requires instance=1)
 *           - master_polling_station.* for master_polling_station columns (requires master_polling_station=1)
 *           Examples: "gps,server_id,qc_id" or "interview.gps,interview.server_id,master_ac.ac_name"
 *         example: "interview.gps,interview.server_id,master_ac.ac_name"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 15000
 *           default: 50
 *         description: Number of records per page (max 15,000)
 *         example: 100
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *         example: 1
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           default: server_id
 *         description: Field to sort by
 *         example: "server_id"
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
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Interview'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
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
router.get('/', 
  requireAuthMiddleware,
  validateQuery(InterviewQueryDto),
  interviewController.getInterviews
);

export default router;
