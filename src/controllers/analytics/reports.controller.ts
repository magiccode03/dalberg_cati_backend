import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { ReportsService } from '@/services/reports.service';
import { IProgressReportFilters } from '@/interfaces/reports.interfaces';
import { AgencyFilterService } from '@/services/agency-filter.service';

const reportsService = new ReportsService();
const agencyFilterService = new AgencyFilterService();

/**
 * @swagger
 * /api/progress-report:
 *   get:
 *     summary: Get comprehensive progress/quality reports (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve comprehensive progress and quality reports with detailed analytics for multiple levels
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_days
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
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
 *         name: custom_date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for custom period (YYYY-MM-DD) - Required when report_days=custom
 *         example: "2024-01-01"
 *       - in: query
 *         name: custom_date_end
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for custom period (YYYY-MM-DD) - Required when report_days=custom
 *         example: "2024-01-31"
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           type: integer
 *         description: AC code (required for polingstation and interviewer levels)
 *         example: 1
 *       - in: query
 *         name: agency_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Agency ID to filter data (optional, overrides selected agency)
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
 *                     summary:
 *                       type: object
 *                       description: Comprehensive summary statistics
 *                       properties:
 *                         sc:
 *                           type: number
 *                           description: SC percentage
 *                         muslim:
 *                           type: number
 *                           description: Muslim percentage
 *                         ac:
 *                           type: number
 *                           description: Number of ACs
 *                         target_sample_ac:
 *                           type: number
 *                           description: Total target sample for all ACs
 *                         district:
 *                           type: number
 *                           description: Number of districts
 *                         supervisor:
 *                           type: number
 *                           description: Number of supervisors
 *                         interviewer:
 *                           type: number
 *                           description: Number of interviewers
 *                         total_interview:
 *                           type: number
 *                           description: Total interviews conducted
 *                         valid:
 *                           type: number
 *                           description: Valid interviews
 *                         invalid:
 *                           type: number
 *                           description: Invalid interviews
 *                         reject:
 *                           type: number
 *                           description: Rejected interviews
 *                         interview_gps_pending:
 *                           type: number
 *                           description: GPS pending interviews
 *                         interview_in_qc:
 *                           type: number
 *                           description: Interviews under QC
 *                         female_per:
 *                           type: number
 *                           description: Female percentage
 *                         without_phone_per:
 *                           type: number
 *                           description: Percentage without phone
 *                         sc_category_per:
 *                           type: number
 *                           description: SC category percentage
 *                         muslim_category_per:
 *                           type: number
 *                           description: Muslim category percentage
 *                         age_18_24_per:
 *                           type: number
 *                           description: Age 18-24 percentage
 *                         age_50_above_per:
 *                           type: number
 *                           description: Age 50+ percentage
 *                     data:
 *                       type: array
 *                       description: AC-level detailed data
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: string
 *                             description: Assembly Constituency code
 *                           ac_name:
 *                             type: string
 *                             description: Assembly Constituency name
 *                           district_name:
 *                             type: string
 *                             description: District name
 *                           pc_name:
 *                             type: string
 *                             description: Parliamentary Constituency name
 *                           target_sample:
 *                             type: number
 *                             description: Target sample for this AC
 *                           interviewer:
 *                             type: number
 *                             description: Number of interviewers
 *                           pscovered:
 *                             type: number
 *                             description: Polling stations covered
 *                           total_interview:
 *                             type: number
 *                             description: Total interviews
 *                           valid:
 *                             type: number
 *                             description: Valid interviews
 *                           invalid:
 *                             type: number
 *                             description: Invalid interviews
 *                           reject:
 *                             type: number
 *                             description: Rejected interviews
 *                           interview_gps_pending:
 *                             type: number
 *                             description: GPS pending interviews
 *                           interview_in_qc:
 *                             type: number
 *                             description: Under QC interviews
 *                           female_per:
 *                             type: number
 *                             description: Female percentage
 *                           without_phone_per:
 *                             type: number
 *                             description: Without phone percentage
 *                           sc_category_per:
 *                             type: number
 *                             description: SC category percentage
 *                           muslim_category_per:
 *                             type: number
 *                             description: Muslim category percentage
 *                           age_18_24_per:
 *                             type: number
 *                             description: Age 18-24 percentage
 *                           age_50_above_per:
 *                             type: number
 *                             description: Age 50+ percentage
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

    // Get agency_id from query parameter or selected agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);
    const agencyFilter = await agencyFilterService.getAgencyFilterCondition(req.user?.role_id, selectedAgencyId);

    const filters: IProgressReportFilters = {
      report_days: req.query.report_days as string,
      type: req.query.type as string,
      level: req.query.level as string,
      custom_date: req.query.custom_date as string,
      custom_date_end: req.query.custom_date_end as string,
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined
    };

    const response = await reportsService.getProgressReport(filters, agencyFilter);

    logger.info('Progress report retrieved successfully', { 
      userId: req.user?.id,
      reportLevel: filters.level,
      reportType: filters.type,
      totalRecords: response.data.length
    });

    return ResponseHelper.success(res, response, 'Progress report retrieved successfully');
  } catch (error) {
    logger.error('Error fetching progress report:', { error, userId: req.user?.id });
    next(error);
  }
};
