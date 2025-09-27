import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AnalyticsService } from '@/services/analytics.service';
import { IProgressReportFilters, IRejectReportFilters } from '@/interfaces/analytics.interfaces';

const analyticsService = new AnalyticsService();

/**
 * @swagger
 * /api/progress-report:
 *   get:
 *     summary: Get progress report (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve comprehensive progress reports with detailed analytics for AC, PC, polling stations, and interviewer levels
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_days
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, day before yesterday, last 3 days, last 7 days, last 15 days, currentmonth, custom]
 *         description: Report period for data filtering
 *         example: "all"
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [progress, quality]
 *         description: Type of report - progress shows completion metrics, quality shows pass/fail analysis
 *         example: "progress"
 *       - in: query
 *         name: level
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ac, pc, polingstation, interviewer]
 *         description: Report level - AC (Assembly Constituency), PC (Parliamentary Constituency), polling station, or interviewer
 *         example: "ac"
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: AC code (required for polingstation and interviewer levels)
 *         example: 1
 *     responses:
 *       200:
 *         description: Progress report retrieved successfully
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
 *                     report_level:
 *                       type: string
 *                       example: "ac"
 *                     filters:
 *                       type: object
 *                       properties:
 *                         report_days:
 *                           type: string
 *                         type:
 *                           type: string
 *                         level:
 *                           type: string
 *                         ac_code:
 *                           type: integer
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           sr_no:
 *                             type: number
 *                           ac_code:
 *                             type: string
 *                           ac_name:
 *                             type: string
 *                           district_name:
 *                             type: string
 *                           pc_name:
 *                             type: string
 *                           target_sample:
 *                             type: number
 *                           interviewer:
 *                             type: number
 *                           pscovered:
 *                             type: number
 *                           total_interview:
 *                             type: number
 *                           invalid:
 *                             type: number
 *                           reject_auto:
 *                             type: number
 *                           count_after_termination_and_rejection:
 *                             type: number
 *                           interview_gps_pending:
 *                             type: number
 *                           interview_gps_reject:
 *                             type: number
 *                           valid:
 *                             type: number
 *                           failed:
 *                             type: number
 *                           under_qc:
 *                             type: number
 *                           female_per:
 *                             type: number
 *                           without_phone_per:
 *                             type: number
 *                           sc:
 *                             type: number
 *                           sc_category_per:
 *                             type: number
 *                           muslim:
 *                             type: number
 *                           muslim_category_per:
 *                             type: number
 *                           age_18_24_per:
 *                             type: number
 *                           age_50_above_per:
 *                             type: number
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_target_sample:
 *                           type: number
 *                         total_interviews:
 *                           type: number
 *                         total_valid:
 *                           type: number
 *                         total_invalid:
 *                           type: number
 *                     total_records:
 *                       type: number
 *                       example: 243
 *                 message:
 *                   type: string
 *                   example: "Progress report retrieved successfully"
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
export const getProgressReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching progress report', { 
      userId: req.user?.id,
      query: req.query 
    });

    const filters: IProgressReportFilters = {
      report_days: req.query.report_days as string,
      type: req.query.type as string,
      level: req.query.level as string,
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined
    };

    const response = await analyticsService.getProgressReport(filters);

    logger.info('Progress report retrieved successfully', { 
      userId: req.user?.id,
      reportLevel: filters.level,
      reportType: filters.type,
      totalRecords: response.total_records
    });

    return ResponseHelper.success(res, response, 'Progress report retrieved successfully');
  } catch (error) {
    logger.error('Error fetching progress report:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/reject-report:
 *   get:
 *     summary: Get reject report (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve detailed rejection analysis with reasons, patterns, and quality control insights
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_days
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, day before yesterday, last 3 days, last 7 days, last 15 days, currentmonth, custom]
 *         description: Report period for data filtering
 *         example: "all"
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: AC code (optional filter for specific Assembly Constituency)
 *         example: 1
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID (optional filter for specific interviewer)
 *         example: "INT001"
 *       - in: query
 *         name: status_reason_reject
 *         schema:
 *           type: integer
 *         description: Rejection reason code (optional filter for specific rejection type)
 *         example: 1
 *     responses:
 *       200:
 *         description: Reject report retrieved successfully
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
 *                     filters:
 *                       type: object
 *                       properties:
 *                         report_days:
 *                           type: string
 *                         ac_code:
 *                           type: integer
 *                         interviewer_id:
 *                           type: string
 *                         status_reason_reject:
 *                           type: integer
 *                     rejected_interviews:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           interview_id:
 *                             type: string
 *                           ac_code:
 *                             type: string
 *                           ac_name:
 *                             type: string
 *                           interviewer_id:
 *                             type: string
 *                           rejection_reason:
 *                             type: string
 *                           rejection_date:
 *                             type: string
 *                           status:
 *                             type: number
 *                     rejection_summary:
 *                       type: object
 *                       properties:
 *                         total_rejected:
 *                           type: number
 *                         rejection_by_reason:
 *                           type: object
 *                         rejection_by_ac:
 *                           type: object
 *                         rejection_by_interviewer:
 *                           type: object
 *                     status_summary:
 *                       type: object
 *                       properties:
 *                         pending_review:
 *                           type: number
 *                         under_qc:
 *                           type: number
 *                         rejected:
 *                           type: number
 *                         approved:
 *                           type: number
 *                     total_rejected:
 *                       type: number
 *                       example: 150
 *                 message:
 *                   type: string
 *                   example: "Reject report retrieved successfully"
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
export const getRejectReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching reject report', { 
      userId: req.user?.id,
      query: req.query 
    });

    const filters: IRejectReportFilters = {
      report_days: req.query.report_days as string,
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
      interviewer_id: req.query.interviewer_id as string,
      status_reason_reject: req.query.status_reason_reject ? parseInt(req.query.status_reason_reject as string) : undefined
    };

    const response = await analyticsService.getRejectReport(filters);

    logger.info('Reject report retrieved successfully', { 
      userId: req.user?.id,
      totalRejected: response.total_rejected
    });

    return ResponseHelper.success(res, response, 'Reject report retrieved successfully');
  } catch (error) {
    logger.error('Error fetching reject report:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/ac-list:
 *   get:
 *     summary: Get AC list for dropdown (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve Assembly Constituency list for dropdown filters in progress reports and analytics
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Agency ID for filtering ACs by agency
 *         example: 1
 *     responses:
 *       200:
 *         description: AC list retrieved successfully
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
 *                   additionalProperties:
 *                     type: string
 *                   description: Object with AC codes as keys and AC names as values
 *                   example:
 *                     "1": "Valmiki Nagar"
 *                     "2": "Ramnagar"
 *                     "3": "Narkatiaganj"
 *                 message:
 *                   type: string
 *                   example: "AC list retrieved successfully"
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
export const getACListForDropdown = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching AC list for dropdown', { 
      userId: req.user?.id,
      agencyId: req.query.agency_id
    });

    const agencyId = parseInt(req.query.agency_id as string) || 1;
    const response = await analyticsService.getACListForDropdown(agencyId);

    logger.info('AC list retrieved successfully', { 
      userId: req.user?.id,
      agencyId,
      count: Object.keys(response).length
    });

    return ResponseHelper.success(res, response, 'AC list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching AC list:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/agency-list:
 *   get:
 *     summary: Get agency list (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve list of all agencies for filtering and selection in reports and analytics
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Agency list retrieved successfully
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
 *                   additionalProperties:
 *                     type: string
 *                   description: Object with agency IDs as keys and agency names as values
 *                   example:
 *                     "1": "Primary Agency"
 *                     "2": "Secondary Agency"
 *                     "3": "Tertiary Agency"
 *                 message:
 *                   type: string
 *                   example: "Agency list retrieved successfully"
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
export const getAgencyList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching agency list', { userId: req.user?.id });

    const response = await analyticsService.getAgencyList();

    logger.info('Agency list retrieved successfully', { 
      userId: req.user?.id,
      count: Object.keys(response).length
    });

    return ResponseHelper.success(res, response, 'Agency list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching agency list:', { error, userId: req.user?.id });
    next(error);
  }
};