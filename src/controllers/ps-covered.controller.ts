import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { PSCoveredService } from '@/services/ps-covered.service';
import { IPSCoveredFilters } from '@/interfaces/ps-covered.interfaces';

const psCoveredService = new PSCoveredService();

/**
 * @swagger
 * /api/ps-covered:
 *   get:
 *     summary: Get PS Covered report (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve polling station coverage statistics with detailed insights into interview completion rates, interviewer performance, and quality control metrics at the polling station level
 *     tags: [PS Covered Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ps_covered
 *         required: true
 *         schema:
 *           type: string
 *           enum: [pscovered, noofpscoveredover20, noofpscoveredover30, pscovered_valid, noofpscoveredover20_valid, noofpscoveredover30_valid]
 *         description: Type of PS coverage report
 *         example: "pscovered"
 *       - in: query
 *         name: report_days
 *         required: false
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
 *         description: Report period for data filtering
 *         example: "all"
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
 *         name: district_code
 *         required: false
 *         schema:
 *           type: string
 *         description: District filter (optional)
 *         example: "001"
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *               enum: [all]
 *         description: Assembly Constituency filter (optional) - use "all" to show all ACs
 *         example: 1
 *       - in: query
 *         name: pc_code
 *         required: false
 *         schema:
 *           type: string
 *         description: Parliamentary Constituency filter (optional)
 *         example: "001"
 *       - in: query
 *         name: interviewer_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Interviewer filter (optional)
 *         example: "INT001"
 *       - in: query
 *         name: supervisor_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Supervisor filter (optional)
 *         example: "SUP001"
 *       - in: query
 *         name: enumerator_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Enumerator filter (optional)
 *         example: "ENU001"
 *       - in: query
 *         name: mandal_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Mandal filter (optional)
 *         example: "MAN001"
 *     responses:
 *       200:
 *         description: PS Covered report retrieved successfully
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
 *                     title:
 *                       type: string
 *                       description: Report title based on ps_covered type
 *                       example: "PS Covered Report"
 *                     ps_covered_type:
 *                       type: string
 *                       description: Type of PS coverage report
 *                       example: "pscovered"
 *                     total_ps_covered:
 *                       type: number
 *                       description: Total number of polling stations covered
 *                       example: 150
 *                     ps_list:
 *                       type: array
 *                       description: List of polling stations with detailed metrics
 *                       items:
 *                         type: object
 *                         properties:
 *                           sr_no:
 *                             type: number
 *                             description: Sequential number
 *                             example: 1
 *                           ps_code:
 *                             type: string
 *                             description: Polling Station Code
 *                             example: "001"
 *                           no_of_interviewers_worked:
 *                             type: number
 *                             description: Count of unique interviewers
 *                             example: 3
 *                           completed_interviews:
 *                             type: number
 *                             description: Total interview count
 *                             example: 45
 *                           valid_interviews:
 *                             type: number
 *                             description: Completed interviews with status=10
 *                             example: 42
 *                           interviews_under_qc:
 *                             type: number
 *                             description: QC pending interviews
 *                             example: 2
 *                           rejected_interviews:
 *                             type: number
 *                             description: Rejected interviews
 *                             example: 1
 *                           interviewers:
 *                             type: array
 *                             description: Interviewer sub-table for each PS
 *                             items:
 *                               type: object
 *                               properties:
 *                                 interviewer_id:
 *                                   type: string
 *                                   description: Unique identifier
 *                                   example: "INT001"
 *                                 full_interviews:
 *                                   type: number
 *                                   description: Total interviews by that interviewer
 *                                   example: 15
 *                 message:
 *                   type: string
 *                   example: "PS Covered report retrieved successfully"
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
export const getPSCoveredReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PS Covered report', { 
      userId: req.user?.id, 
      query: req.query 
    });

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = req.user?.role_id === 3 && req.user?.role_name === 'ppm';
    const userAgencyId = req.user?.agency || null;

    const filters: IPSCoveredFilters = {
      ps_covered: req.query.ps_covered as string,
      report_days: req.query.report_days as string,
      custom_date: req.query.custom_date as string,
      custom_date_end: req.query.custom_date_end as string,
      district_code: req.query.district_code as string,
      ac_code: req.query.ac_code === 'all' ? 'all' : (req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined),
      pc_code: req.query.pc_code as string,
      interviewer_id: req.query.interviewer_id as string,
      supervisor_id: req.query.supervisor_id as string,
      enumerator_id: req.query.enumerator_id as string,
      mandal_id: req.query.mandal_id as string,
      agency_id: userAgencyId,
      is_ppm_user: isPpmUser
    };

    const response = await psCoveredService.getPSCoveredReport(filters);

    logger.info('PS Covered report retrieved successfully', { 
      userId: req.user?.id,
      psCoveredType: filters.ps_covered,
      totalPsCovered: response.ps_list.length
    });

    return ResponseHelper.success(res, response, 'PS Covered report retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PS Covered report:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/ps-covered/types:
 *   get:
 *     summary: Get available PS Covered report types
 *     description: Retrieve list of available PS coverage report types for dropdown selection
 *     tags: [PS Covered Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PS Covered types retrieved successfully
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
 *                   description: List of available PS coverage types
 *                   items:
 *                     type: object
 *                     properties:
 *                       value:
 *                         type: string
 *                         description: PS coverage type value
 *                         example: "pscovered"
 *                       label:
 *                         type: string
 *                         description: PS coverage type label
 *                         example: "Basic PS Coverage"
 *                       description:
 *                         type: string
 *                         description: PS coverage type description
 *                         example: "Shows all polling stations with interviews"
 *                 message:
 *                   type: string
 *                   example: "PS Covered types retrieved successfully"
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
export const getPSCoveredTypes = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PS Covered types', { 
      userId: req.user?.id 
    });

    const psCoveredTypes = await psCoveredService.getPSCoveredTypes();

    logger.info('PS Covered types retrieved successfully', { 
      userId: req.user?.id,
      count: psCoveredTypes.length
    });

    return ResponseHelper.success(res, psCoveredTypes, 'PS Covered types retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PS Covered types:', { error, userId: req.user?.id });
    next(error);
  }
};
