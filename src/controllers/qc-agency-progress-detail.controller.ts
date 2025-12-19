/**
 * QC Agency Progress Detail Controller
 * Based on comprehensive API documentation from qc_agency_progress_report.md
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { QcAgencyProgressDetailService } from '@/services/qc-agency-progress-detail.service';
import { QcAgencyProgressDetailFiltersDto } from '@/dto/qc-agency-progress-detail.dto';
import { AgencyFilterService } from '@/services/agency-filter.service';

const qcAgencyProgressDetailService = new QcAgencyProgressDetailService();
const agencyFilterService = new AgencyFilterService();

/**
 * @swagger
 * /api/cati/ppm/qc/agency/progress/detail:
 *   get:
 *     summary: Get QC Agency Progress Detail (PRIMARY USED IN QC DASHBOARD)
 *     description: Retrieve comprehensive QC agency progress detail with filtering, pagination, and sorting capabilities
 *     tags: [QC Agency Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Unique interview identifier
 *         example: 301501
 *       - in: query
 *         name: interview_date
 *         required: false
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
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: "Start date for custom date range. Required when interview_date is 'custom'. Format: YYYY-MM-DD"
 *         example: "2025-01-01"
 *       - in: query
 *         name: custom_date_end
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: "End date for custom date range. Required when interview_date is 'custom'. Format: YYYY-MM-DD"
 *         example: "2025-01-31"
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 71
 *       - in: query
 *         name: interviewer_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Interviewer identifier
 *         example: "1100"
 *       - in: query
 *         name: qc_date
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             format: date
 *         description: QC completion date filter (can be multiple)
 *         example: ["2025-06-14", "2025-06-15"]
 *       - in: query
 *         name: qc_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: QC user identifier
 *         example: 123
 *       - in: query
 *         name: qc_status
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [1, 2]
 *         description: QC status filter (1=Pass, 2=Fail)
 *         example: [1, 2]
 *       - in: query
 *         name: audio1_status
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [0, 1, 2, 3]
 *         description: Audio1 QC status filter (0=NA, 1=Pass, 2=Fail, 3=Pending)
 *         example: [1, 2]
 *       - in: query
 *         name: qc_scenario_color
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [blue, red, green, amber]
 *         description: QC scenario color filter
 *         example: ["blue", "red"]
 *       - in: query
 *         name: audio_fail_reason
 *         required: false
 *         schema:
 *           type: string
 *           enum: [survey_conversation_gender, survey_conversation_upcoming, survey_conversation_2021_ae, survey_conversation_2024_election, no_conversation, irrelevant_conversation, interviewer_more_than_respondent_gender, interviewer_more_than_respondent_upcoming, interviewer_more_than_respondent_2021_ae, interviewer_more_than_respondent_2024_election, cannot_hear_response_clearly_gender, cannot_hear_response_clearly_upcoming, cannot_hear_response_clearly_2021_ae, cannot_hear_response_clearly_2024_election, survey_conversation_cannot_hear_previous, duplicate_audio, interviewer_acting_as_respondent, same_respondent_as_before]
 *         description: "Audio fail reason filter based on qc_rejection_level and qc_audio_status combinations"
 *         example: "survey_conversation_gender"
 *       - in: query
 *         name: fail_resson
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [audio_qc_reject, short_interview_rejected]
 *         description: "Fail reason filter (can be multiple)"
 *         example: ["audio_qc_reject", "short_interview_rejected"]
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: pageSize
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Number of records per page
 *         example: 50
 *       - in: query
 *         name: sortBy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [server_id, interview_date, ac_code, interviewer_id, audio_qc_complete_date]
 *           default: server_id
 *         description: Field to sort by
 *         example: "server_id"
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: ASC
 *         description: Sort order
 *         example: "ASC"
 *       - in: query
 *         name: agency_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Agency ID for filtering (if not provided, uses default agency ID 1)
 *         example: 1
 *     responses:
 *       200:
 *         description: QC Agency Progress Detail retrieved successfully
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
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         current_page:
 *                           type: integer
 *                           example: 1
 *                         per_page:
 *                           type: integer
 *                           example: 50
 *                         total_count:
 *                           type: integer
 *                           example: 150
 *                         total_pages:
 *                           type: integer
 *                           example: 3
 *                         has_next:
 *                           type: boolean
 *                           example: true
 *                         has_previous:
 *                           type: boolean
 *                           example: false
 *                     filters_applied:
 *                       type: object
 *                       properties:
 *                         server_id:
 *                           type: integer
 *                           nullable: true
 *                         interview_date:
 *                           type: string
 *                           nullable: true
 *                         ac_code:
 *                           type: integer
 *                           nullable: true
 *                         interviewer_id:
 *                           type: string
 *                           nullable: true
 *                         qc_date:
 *                           type: array
 *                           items:
 *                             type: string
 *                           nullable: true
 *                         qc_id:
 *                           type: integer
 *                           nullable: true
 *                         qc_status:
 *                           type: array
 *                           items:
 *                             type: integer
 *                           nullable: true
 *                         audio1_status:
 *                           type: array
 *                           items:
 *                             type: integer
 *                           nullable: true
 *                         qc_scenario_color:
 *                           type: array
 *                           items:
 *                             type: string
 *                           nullable: true
 *                         audio_fail_reason:
 *                           type: string
 *                           nullable: true
 *                         fail_resson:
 *                           type: array
 *                           items:
 *                             type: string
 *                           nullable: true
 *                     sorting:
 *                       type: object
 *                       properties:
 *                         field:
 *                           type: string
 *                           example: "server_id"
 *                         direction:
 *                           type: string
 *                           example: "ASC"
 *                     interviews:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           server_id:
 *                             type: integer
 *                             example: 301501
 *                           interview_date:
 *                             type: string
 *                             example: "2025-06-14"
 *                           ac_code:
 *                             type: integer
 *                             example: 71
 *                           ac_name:
 *                             type: string
 *                             example: "Bihariganj"
 *                           district_name:
 *                             type: string
 *                             example: "Madhepura"
 *                           pc_name:
 *                             type: string
 *                             example: "Madhepura"
 *                           ps_code:
 *                             type: string
 *                             example: "71_71"
 *                           ps_name:
 *                             type: string
 *                             example: "71. Primary School, Rajani Milik, West Bhag"
 *                           interviewer_id:
 *                             type: string
 *                             example: "1100"
 *                           supervisor_id:
 *                             type: string
 *                             example: "811"
 *                           user_id:
 *                             type: integer
 *                             example: 123
 *                           respondent_name:
 *                             type: string
 *                             example: "John Doe"
 *                           gender:
 *                             type: string
 *                             example: "Male"
 *                           age:
 *                             type: integer
 *                             example: 35
 *                           mobile_no:
 *                             type: string
 *                             example: "9876543210"
 *                           social_category:
 *                             type: integer
 *                             example: 1
 *                           religion:
 *                             type: integer
 *                             example: 1
 *                           audio_qc_complete_date:
 *                             type: string
 *                             example: "2025-06-14"
 *                           audio_qc_status:
 *                             type: string
 *                             example: "Pass"
 *                           audio_qc_id:
 *                             type: string
 *                             example: "123"
 *                           audio1_status:
 *                             type: string
 *                             example: "Pass"
 *                           tele_qc_complete_date:
 *                             type: string
 *                             example: "2025-06-14"
 *                           tele_qc_status:
 *                             type: string
 *                             example: "Pass"
 *                           tele_qc_id:
 *                             type: string
 *                             example: "123"
 *                           qc_outcome:
 *                             type: string
 *                             example: "Pass"
 *                           qc_scenario_color:
 *                             type: string
 *                             example: "green"
 *                           outcome_color:
 *                             type: string
 *                             example: "green"
 *                           edit_available:
 *                             type: boolean
 *                             example: true
 *                           audio_file_path:
 *                             type: string
 *                             example: "/audio/interview_301501.mp3"
 *                           tele_qc_notes:
 *                             type: string
 *                             example: "Good quality interview"
 *                           audio_qc_notes:
 *                             type: string
 *                             example: "Clear audio quality"
 *                           gps_qc_status:
 *                             type: string
 *                             example: "Pass"
 *                           broadcast_status:
 *                             type: string
 *                             example: "Pass"
 *                           audio_1_quality:
 *                             type: string
 *                             example: "Pass"
 *                 message:
 *                   type: string
 *                   example: "QC Agency Progress Detail retrieved successfully"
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
 *       403:
 *         description: Forbidden - Access denied
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQcAgencyProgressDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching QC Agency Progress Detail', { 
      userId: req.user?.id, 
      query: req.query 
    });

    // Get agency ID from user or query parameter
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    let selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);
    
    // If no agency is selected, show data from all agencies  
    if (!selectedAgencyId) {
      logger.info('No agency ID provided, showing data from all agencies', { userId: req.user?.id });
    } else {
      // Check if user has access to this agency
      const agencyFilter = await agencyFilterService.getAgencyFilterCondition(req.user?.role_id, selectedAgencyId);
      if (agencyFilter && !agencyFilter.condition) {
        return ResponseHelper.error(res, 'Access denied. You don\'t have permission to view this data.', 403);
      }
    }

    // Build filters from query parameters
    const filters: QcAgencyProgressDetailFiltersDto = {
      server_id: req.query.server_id ? parseInt(req.query.server_id as string) : undefined,
      interview_date: req.query.interview_date as string,
      custom_date: req.query.custom_date as string,
      custom_date_end: req.query.custom_date_end as string,
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
      interviewer_id: req.query.interviewer_id as string,
      qc_date: req.query.qc_date ? (Array.isArray(req.query.qc_date) ? req.query.qc_date as string[] : [req.query.qc_date as string]) : undefined,
      qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string) : undefined,
      qc_status: req.query.qc_status ? (Array.isArray(req.query.qc_status) ? req.query.qc_status.map(Number) : [parseInt(req.query.qc_status as string)]) : undefined,
      audio1_status: req.query.audio1_status ? (Array.isArray(req.query.audio1_status) ? req.query.audio1_status.map(Number) : [parseInt(req.query.audio1_status as string)]) : undefined,
      qc_scenario_color: req.query.qc_scenario_color ? (Array.isArray(req.query.qc_scenario_color) ? req.query.qc_scenario_color as string[] : [req.query.qc_scenario_color as string]) : undefined,
      audio_fail_reason: req.query.audio_fail_reason as string,
      fail_resson: req.query.fail_resson ? (Array.isArray(req.query.fail_resson) ? req.query.fail_resson as string[] : [req.query.fail_resson as string]) : undefined,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string) : 50,
      sortBy: req.query.sortBy as string || 'server_id',
      sortOrder: (req.query.sortOrder as 'ASC' | 'DESC') || 'ASC'
    };

    // Get QC Agency Progress Detail
    const response = await qcAgencyProgressDetailService.getProgressDetail(filters, selectedAgencyId);

    logger.info('QC Agency Progress Detail retrieved successfully', { 
      userId: req.user?.id,
      agencyId: selectedAgencyId,
      totalCount: response.data.pagination.total_count,
      currentPage: response.data.pagination.current_page,
      totalPages: response.data.pagination.total_pages
    });

    return ResponseHelper.success(res, response.data, response.message);
  } catch (error) {
    logger.error('Error fetching QC Agency Progress Detail:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/cati/ppm/qc/agency/progress/detail/download:
 *   get:
 *     summary: Download QC Agency Progress Detail (CSV)
 *     description: |
 *       Download QC agency progress detail matching the provided filters.
 *       The response is a CSV file containing all matching records without pagination.
 *     tags: [QC Agency Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Unique interview identifier
 *       - in: query
 *         name: interview_date
 *         required: false
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, custom, l3, l7, l15, currentmonth]
 *         description: Interview date filter
 *       - in: query
 *         name: custom_date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for custom date range (YYYY-MM-DD)
 *       - in: query
 *         name: custom_date_end
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for custom date range (YYYY-MM-DD)
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *       - in: query
 *         name: interviewer_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Interviewer identifier
 *       - in: query
 *         name: qc_date
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             format: date
 *         description: QC completion dates (can be multiple)
 *       - in: query
 *         name: qc_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: QC user identifier
 *       - in: query
 *         name: qc_status
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [1, 2]
 *         description: QC status filter (1=Pass, 2=Fail)
 *       - in: query
 *         name: audio1_status
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [0, 1, 2, 3]
 *         description: Audio1 QC status filter (0=NA, 1=Pass, 2=Fail, 3=Pending)
 *       - in: query
 *         name: qc_scenario_color
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [blue, red, green, amber]
 *         description: QC scenario color filter
 *       - in: query
 *         name: audio_fail_reason
 *         required: false
 *         schema:
 *           type: string
 *         description: Audio fail reason filter key
 *       - in: query
 *         name: sortBy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [server_id, interview_date, ac_code, interviewer_id, audio_qc_complete_date]
 *         description: Field to sort by (default server_id)
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *         description: Sort order (default ASC)
 *       - in: query
 *         name: agency_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Agency ID for filtering (defaults to selected agency)
 *     responses:
 *       200:
 *         description: CSV file generated successfully
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Bad request - Invalid parameters
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Access denied
 *       500:
 *         description: Internal server error
 */
export const downloadQcAgencyProgressDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Downloading QC Agency Progress Detail', {
      userId: req.user?.id,
      query: req.query
    });

    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    let selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);

    if (selectedAgencyId) {
      const agencyFilter = await agencyFilterService.getAgencyFilterCondition(req.user?.role_id, selectedAgencyId);
      if (agencyFilter && !agencyFilter.condition) {
        return ResponseHelper.error(res, 'Access denied. You don\'t have permission to view this data.', 403);
      }
    }

    const filters: QcAgencyProgressDetailFiltersDto = {
      server_id: req.query.server_id ? parseInt(req.query.server_id as string) : undefined,
      interview_date: req.query.interview_date as string,
      custom_date: req.query.custom_date as string,
      custom_date_end: req.query.custom_date_end as string,
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
      interviewer_id: req.query.interviewer_id as string,
      qc_date: req.query.qc_date ? (Array.isArray(req.query.qc_date) ? req.query.qc_date as string[] : [req.query.qc_date as string]) : undefined,
      qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string) : undefined,
      qc_status: req.query.qc_status ? (Array.isArray(req.query.qc_status) ? req.query.qc_status.map(Number) : [parseInt(req.query.qc_status as string)]) : undefined,
      audio1_status: req.query.audio1_status ? (Array.isArray(req.query.audio1_status) ? req.query.audio1_status.map(Number) : [parseInt(req.query.audio1_status as string)]) : undefined,
      qc_scenario_color: req.query.qc_scenario_color ? (Array.isArray(req.query.qc_scenario_color) ? req.query.qc_scenario_color as string[] : [req.query.qc_scenario_color as string]) : undefined,
      audio_fail_reason: req.query.audio_fail_reason as string,
      sortBy: (req.query.sortBy as string) || 'server_id',
      sortOrder: (req.query.sortOrder as 'ASC' | 'DESC') || 'ASC'
    };

    const { filename, csvContent, totalCount } = await qcAgencyProgressDetailService.getProgressDetailForDownload(filters, selectedAgencyId);

    logger.info('QC Agency Progress Detail download prepared', {
      userId: req.user?.id,
      agencyId: selectedAgencyId,
      totalCount,
      filename
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csvContent);
  } catch (error) {
    logger.error('Error downloading QC Agency Progress Detail:', { error, userId: req.user?.id });
    next(error);
  }
};


/**
 * @swagger
 * /api/cati/ppm/qc/agency/progress/detail/reject/download:
 *   get:
 *     summary: Download QC Agency Reject Progress Detail (CSV)
 *     description: |
 *       Download QC agency reject progress detail matching the provided filters.
 *       The response is a CSV file containing all matching records without pagination.
 *     tags: [QC Agency Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Unique interview identifier
 *       - in: query
 *         name: interview_date
 *         required: false
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, custom, l3, l7, l15, currentmonth]
 *         description: Interview date filter
 *       - in: query
 *         name: custom_date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for custom date range (YYYY-MM-DD)
 *       - in: query
 *         name: custom_date_end
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for custom date range (YYYY-MM-DD)
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *       - in: query
 *         name: interviewer_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Interviewer identifier
 *       - in: query
 *         name: qc_date
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             format: date
 *         description: QC completion dates (can be multiple)
 *       - in: query
 *         name: qc_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: QC user identifier
 *       - in: query
 *         name: qc_status
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [1, 2]
 *         description: QC status filter (1=Pass, 2=Fail)
 *       - in: query
 *         name: audio1_status
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *             enum: [0, 1, 2, 3]
 *         description: Audio1 QC status filter (0=NA, 1=Pass, 2=Fail, 3=Pending)
 *       - in: query
 *         name: qc_scenario_color
 *         required: false
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [blue, red, green, amber]
 *         description: QC scenario color filter
 *       - in: query
 *         name: audio_fail_reason
 *         required: false
 *         schema:
 *           type: string
 *         description: Audio fail reason filter key
 *       - in: query
 *         name: sortBy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [server_id, interview_date, ac_code, interviewer_id, audio_qc_complete_date]
 *         description: Field to sort by (default server_id)
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *         description: Sort order (default ASC)
 *       - in: query
 *         name: agency_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Agency ID for filtering (defaults to selected agency)
 *     responses:
 *       200:
 *         description: CSV file generated successfully
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Bad request - Invalid parameters
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Access denied
 *       500:
 *         description: Internal server error
 */
export const downloadQcAgencyRejectProgressDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Downloading QC Agency Progress Detail', {
      userId: req.user?.id,
      query: req.query
    });

    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    let selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);

    if (selectedAgencyId) {
      const agencyFilter = await agencyFilterService.getAgencyFilterCondition(req.user?.role_id, selectedAgencyId);
      if (agencyFilter && !agencyFilter.condition) {
        return ResponseHelper.error(res, 'Access denied. You don\'t have permission to view this data.', 403);
      }
    }

    const filters: QcAgencyProgressDetailFiltersDto = {
      server_id: req.query.server_id ? parseInt(req.query.server_id as string) : undefined,
      interview_date: req.query.interview_date as string,
      custom_date: req.query.custom_date as string,
      custom_date_end: req.query.custom_date_end as string,
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
      interviewer_id: req.query.interviewer_id as string,
      qc_date: req.query.qc_date ? (Array.isArray(req.query.qc_date) ? req.query.qc_date as string[] : [req.query.qc_date as string]) : undefined,
      qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string) : undefined,
      qc_status: req.query.qc_status ? (Array.isArray(req.query.qc_status) ? req.query.qc_status.map(Number) : [parseInt(req.query.qc_status as string)]) : undefined,
      audio1_status: req.query.audio1_status ? (Array.isArray(req.query.audio1_status) ? req.query.audio1_status.map(Number) : [parseInt(req.query.audio1_status as string)]) : undefined,
      qc_scenario_color: req.query.qc_scenario_color ? (Array.isArray(req.query.qc_scenario_color) ? req.query.qc_scenario_color as string[] : [req.query.qc_scenario_color as string]) : undefined,
      audio_fail_reason: req.query.audio_fail_reason as string,
      sortBy: (req.query.sortBy as string) || 'server_id',
      sortOrder: (req.query.sortOrder as 'ASC' | 'DESC') || 'ASC'
    };

    const { filename, csvContent, totalCount } = await qcAgencyProgressDetailService.getProgressRejectDetailForDownload(filters, selectedAgencyId);

    logger.info('QC Agency Reject Progress Detail download prepared', {
      userId: req.user?.id,
      agencyId: selectedAgencyId,
      totalCount,
      filename
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csvContent);
  } catch (error) {
    logger.error('Error downloading QC Agency Progress Detail:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/cati/ppm/qc/agency/progress/detail/filter-options:
 *   get:
 *     summary: Get QC Agency Progress Detail Filter Options
 *     description: Retrieve available filter options for QC Agency Progress Detail
 *     tags: [QC Agency Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code to filter interviewer options
 *         example: 71
 *       - in: query
 *         name: agency_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Agency ID for filtering (if not provided, uses default agency ID 1)
 *         example: 1
 *     responses:
 *       200:
 *         description: Filter options retrieved successfully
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
 *                     interview_dates:
 *                       type: array
 *                       items:
 *                         type: string
 *                         format: date
 *                       example: ["2025-06-14", "2025-06-13", "2025-06-12"]
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                             example: 71
 *                           ac_name:
 *                             type: string
 *                             example: "Bihariganj"
 *                     interviewer_ids:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           interviewer_id:
 *                             type: string
 *                             example: "1100"
 *                           interviewer_name:
 *                             type: string
 *                             example: "Interviewer 1100"
 *                     qc_dates:
 *                       type: array
 *                       items:
 *                         type: string
 *                         format: date
 *                       example: ["2025-06-14", "2025-06-13"]
 *                     qc_users:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           qc_id:
 *                             type: integer
 *                             example: 123
 *                           qc_name:
 *                             type: string
 *                             example: "John QC User"
 *                     audio_qc_status_options:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: integer
 *                             example: 1
 *                           label:
 *                             type: string
 *                             example: "Pass"
 *                     audio1_status_options:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: integer
 *                             example: 1
 *                           label:
 *                             type: string
 *                             example: "Pass"
 *                     qc_scenario_color_options:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: string
 *                             example: "blue"
 *                           label:
 *                             type: string
 *                             example: "Pending"
 *                 message:
 *                   type: string
 *                   example: "Filter options retrieved successfully"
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
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQcAgencyProgressDetailFilterOptions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching QC Agency Progress Detail Filter Options', { 
      userId: req.user?.id, 
      query: req.query 
    });

    // Get agency ID from user or query parameter
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    let selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);
    
    // If no agency is selected, show data from all agencies
    if (!selectedAgencyId) {
      logger.info('No agency ID provided for filter options, showing data from all agencies', { userId: req.user?.id });
    } else {
      // Check if user has access to this agency
      const agencyFilter = await agencyFilterService.getAgencyFilterCondition(req.user?.role_id, selectedAgencyId);
      if (agencyFilter && !agencyFilter.condition) {
        return ResponseHelper.error(res, 'Access denied. You don\'t have permission to view this data.', 403);
      }
    }

    // Get AC code from query if provided
    const acCode = req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined;

    // Get filter options
    const response = await qcAgencyProgressDetailService.getFilterOptions(selectedAgencyId, acCode);

    logger.info('QC Agency Progress Detail Filter Options retrieved successfully', { 
      userId: req.user?.id,
      agencyId: selectedAgencyId,
      acCode,
      interviewDatesCount: response.data.interview_dates.length,
      acCodesCount: response.data.ac_codes.length,
      interviewerIdsCount: response.data.interviewer_ids.length
    });

    return ResponseHelper.success(res, response.data, response.message);
  } catch (error) {
    logger.error('Error fetching QC Agency Progress Detail Filter Options:', { error, userId: req.user?.id });
    next(error);
  }
};
