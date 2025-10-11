import { Router } from 'express';
import { InterviewAudioController } from '@/controllers/fd/interviewaudio.controller';
import { validateQuery } from '@/middleware/validation';
import { InterviewAudioSearchDto, InterviewAudioDetailsDto, InterviewAudioDownloadDto, InterviewAudioStatisticsDto, InterviewAudioExportDto } from '@/dto/fd/interviewaudio.dto';
import { authenticateMiddleware } from '@/middleware/auth';

const router = Router();
const controller = new InterviewAudioController();

/**
 * @swagger
 * components:
 *   schemas:
 *     InterviewAudioRecord:
 *       type: object
 *       properties:
 *         server_token:
 *           type: string
 *           description: Submission token from interview table
 *           example: "RPVb1749801098JhPk"
 *         ac_code:
 *           type: number
 *           description: Assembly Constituency code
 *           example: 145
 *         ac_name:
 *           type: string
 *           description: Assembly Constituency name
 *           example: "Sahebpur Kamal"
 *         interview_date:
 *           type: string
 *           format: date
 *           description: Interview date
 *           example: "2025-06-12"
 *         interview_audio:
 *           type: string
 *           nullable: true
 *           description: Audio availability status
 *           example: "Available"
 *     
 *     InterviewAudioDetails:
 *       type: object
 *       properties:
 *         server_token:
 *           type: string
 *           description: Submission token
 *         server_id:
 *           type: number
 *           description: Server ID
 *         ac_code:
 *           type: number
 *           description: Assembly Constituency code
 *         ac_name:
 *           type: string
 *           description: Assembly Constituency name
 *         interview_date:
 *           type: string
 *           format: date
 *           description: Interview date
 *         status:
 *           type: number
 *           description: Interview status
 *         audio_qc:
 *           type: number
 *           description: Audio QC status
 *         audio_qc_status:
 *           type: number
 *           description: Audio QC status code
 *         interview_audio:
 *           type: string
 *           nullable: true
 *           description: Audio availability status
 *         audio_files:
 *           type: object
 *           properties:
 *             audio1:
 *               type: object
 *               properties:
 *                 filename:
 *                   type: string
 *                 duration:
 *                   type: string
 *                 status:
 *                   type: number
 *                 url:
 *                   type: string
 *             audio2:
 *               type: object
 *               properties:
 *                 filename:
 *                   type: string
 *                 duration:
 *                   type: string
 *                 status:
 *                   type: number
 *                 url:
 *                   type: string
 *             audio3:
 *               type: object
 *               properties:
 *                 filename:
 *                   type: string
 *                 duration:
 *                   type: string
 *                 status:
 *                   type: number
 *                 url:
 *                   type: string
 *         instance_data:
 *           type: object
 *           properties:
 *             audio1:
 *               type: string
 *               nullable: true
 *             audio2:
 *               type: string
 *               nullable: true
 *             audio3:
 *               type: string
 *               nullable: true
 *             audio1_duration:
 *               type: string
 *               nullable: true
 *             audio2_duration:
 *               type: string
 *               nullable: true
 *             audio3_duration:
 *               type: string
 *               nullable: true
 *     
 *     InterviewAudioStatistics:
 *       type: object
 *       properties:
 *         total_records:
 *           type: integer
 *           description: Total number of interview audio records
 *         available_audio:
 *           type: integer
 *           description: Number of records with available audio
 *         unavailable_audio:
 *           type: integer
 *           description: Number of records without audio
 *         by_ac:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               ac_code:
 *                 type: integer
 *               ac_name:
 *                 type: string
 *               total:
 *                 type: integer
 *               available:
 *                 type: integer
 *               unavailable:
 *                 type: integer
 *         by_date:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *               total:
 *                 type: integer
 *               available:
 *                 type: integer
 *               unavailable:
 *                 type: integer
 *     
 *     InterviewAudioFilterOptions:
 *       type: object
 *       properties:
 *         ac_codes:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               ac_code:
 *                 type: integer
 *               ac_name:
 *                 type: string
 *         interview_dates:
 *           type: array
 *           items:
 *             type: string
 *             format: date
 *     
 *     InterviewAudioSummary:
 *       type: object
 *       properties:
 *         total_interviews:
 *           type: integer
 *         total_audio_files:
 *           type: integer
 *         audio_availability_rate:
 *           type: number
 *         top_acs:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               ac_code:
 *                 type: integer
 *               ac_name:
 *                 type: string
 *               count:
 *                 type: integer
 *     
 *     InterviewAudioDashboard:
 *       type: object
 *       properties:
 *         summary:
 *           $ref: '#/components/schemas/InterviewAudioSummary'
 *         recent_activity:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/InterviewAudioRecord'
 *         statistics:
 *           $ref: '#/components/schemas/InterviewAudioStatistics'
 *     
 *     InterviewAudioPopup:
 *       type: object
 *       properties:
 *         record:
 *           $ref: '#/components/schemas/InterviewAudioDetails'
 *         related_audio:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/InterviewAudioRecord'
 *     
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         error:
 *           type: string
 *         message:
 *           type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * tags:
 *   name: Interview Audio
 *   description: Interview audio management and retrieval
 */

/**
 * @swagger
 * /api/fd/interviewaudio:
 *   get:
 *     summary: Get interview audio records
 *     description: Retrieve interview audio records with pagination and filtering
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Number of items per page
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Filter by server ID
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by interview date
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Filter by interview status
 *       - in: query
 *         name: audio_qc
 *         schema:
 *           type: integer
 *         description: Filter by audio QC status
 *       - in: query
 *         name: audio_qc_status
 *         schema:
 *           type: integer
 *         description: Filter by audio QC status code
 *       - in: query
 *         name: submission_token
 *         schema:
 *           type: string
 *         description: Filter by submission token (partial match)
 *     responses:
 *       200:
 *         description: Interview audio records retrieved successfully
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
 *                         $ref: '#/components/schemas/InterviewAudioRecord'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 50
 *                         total:
 *                           type: integer
 *                           example: 100
 *                         total_pages:
 *                           type: integer
 *                           example: 2
 *                     filters:
 *                       $ref: '#/components/schemas/InterviewAudioFilterOptions'
 *                 message:
 *                   type: string
 *                   example: "Interview audio records retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
router.get('/', authenticateMiddleware, validateQuery(InterviewAudioSearchDto), controller.getInterviewAudioRecords);

/**
 * @swagger
 * /api/fd/interviewaudio/search:
 *   get:
 *     summary: Search interview audio records with AC and date filters
 *     description: Search interview audio records with dropdown filters for AC (ac_name + ac_code) and interview_date
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *         example: 145
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by interview date
 *         example: "2025-06-12"
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Filter by server ID
 *         example: 188974
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name (partial match)
 *         example: "Sahebpur Kamal"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Interview audio search results retrieved successfully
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
 *                     $ref: '#/components/schemas/InterviewAudioRecord'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 50
 *                     total:
 *                       type: integer
 *                       example: 100
 *                     total_pages:
 *                       type: integer
 *                       example: 2
 *                 filters:
 *                   type: object
 *                   properties:
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                             example: 145
 *                           ac_name:
 *                             type: string
 *                             example: "Sahebpur Kamal"
 *                     interview_dates:
 *                       type: array
 *                       items:
 *                         type: string
 *                         format: date
 *                         example: "2025-06-12"
 *                 message:
 *                   type: string
 *                   example: "Interview audio search results retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
/**
 * @swagger
 * /api/fd/interviewaudio/{submission_token}:
 *   get:
 *     summary: Get interview audio details by submission token
 *     description: Retrieve detailed information about a specific interview audio record
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submission_token
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission token
 *         example: "RPVb1749801098JhPk"
 *     responses:
 *       200:
 *         description: Interview audio details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewAudioDetails'
 *                 message:
 *                   type: string
 *                   example: "Interview audio details retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Interview audio record not found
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
router.get('/search', authenticateMiddleware, validateQuery(InterviewAudioSearchDto), controller.getInterviewAudioSearch);

/**
 * @swagger
 * /api/fd/interviewaudio/statistics:
 *   get:
 *     summary: Get interview audio statistics
 *     description: Retrieve statistics about interview audio records
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview audio statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewAudioStatistics'
 *                 message:
 *                   type: string
 *                   example: "Interview audio statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
router.get('/statistics', authenticateMiddleware, controller.getInterviewAudioStatistics);

/**
 * @swagger
 * /api/fd/interviewaudio/filter-options:
 *   get:
 *     summary: Get interview audio filter options
 *     description: Retrieve available filter options for interview audio records
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview audio filter options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewAudioFilterOptions'
 *                 message:
 *                   type: string
 *                   example: "Interview audio filter options retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
router.get('/filter-options', authenticateMiddleware, controller.getFilterOptions);

/**
 * @swagger
 * /api/fd/interviewaudio/summary:
 *   get:
 *     summary: Get interview audio summary
 *     description: Retrieve summary information about interview audio records
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview audio summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewAudioSummary'
 *                 message:
 *                   type: string
 *                   example: "Interview audio summary retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
router.get('/summary', authenticateMiddleware, controller.getInterviewAudioSummary);

/**
 * @swagger
 * /api/fd/interviewaudio/export:
 *   get:
 *     summary: Export interview audio data
 *     description: Export interview audio records to CSV format
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [csv, excel]
 *           default: csv
 *         description: Export format
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by interview date
 *     responses:
 *       200:
 *         description: Interview audio data exported successfully
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *       400:
 *         description: Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
router.get('/export', authenticateMiddleware, validateQuery(InterviewAudioExportDto), controller.exportInterviewAudioData);

/**
 * @swagger
 * /api/fd/interviewaudio/dashboard:
 *   get:
 *     summary: Get interview audio dashboard data
 *     description: Retrieve dashboard data for interview audio records
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview audio dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewAudioDashboard'
 *                 message:
 *                   type: string
 *                   example: "Interview audio dashboard data retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
router.get('/dashboard', authenticateMiddleware, controller.getDashboardData);

/**
 * @swagger
 * /api/fd/interviewaudio/{submission_token}:
 *   get:
 *     summary: Get interview audio details by submission token
 *     description: Retrieve detailed information about a specific interview audio record
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submission_token
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission token
 *         example: "RPVb1749801098JhPk"
 *     responses:
 *       200:
 *         description: Interview audio details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewAudioDetails'
 *                 message:
 *                   type: string
 *                   example: "Interview audio details retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Interview audio record not found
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
router.get('/:submission_token', authenticateMiddleware, controller.getInterviewAudioDetails);

/**
 * @swagger
 * /api/fd/interviewaudio/statistics:
 *   get:
 *     summary: Get interview audio statistics
 *     description: Retrieve statistics about interview audio records
 *     tags: [Interview Audio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview audio statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewAudioStatistics'
 *                 message:
 *                   type: string
 *                   example: "Interview audio statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized - Invalid or missing token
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
export default router;
