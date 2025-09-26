import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AnalyticsService } from '@/services/analytics.service';
import { IProgressReportFilters, IRejectReportFilters } from '@/interfaces/analytics.interfaces';

const analyticsService = new AnalyticsService();

/**
 * @swagger
 * /api/progress:
 *   get:
 *     summary: Get progress report
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_days
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, day before yesterday, last 3 days, last 7 days, last 15 days, currentmonth, custom]
 *         description: Report period
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [progress, quality]
 *         description: Report type
 *       - in: query
 *         name: level
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ac, pc, polingstation, interviewer]
 *         description: Report level
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: AC code (required for polingstation and interviewer levels)
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID (optional filter)
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling station code (optional filter)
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
 *                 data:
 *                   type: object
 *                   properties:
 *                     report_level:
 *                       type: string
 *                     filters:
 *                       type: object
 *                     data:
 *                       type: array
 *                     summary:
 *                       type: object
 *                     total_records:
 *                       type: number
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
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
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
      interviewer_id: req.query.interviewer_id as string,
      ps_code: req.query.ps_code ? parseInt(req.query.ps_code as string) : undefined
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
 * /api/reject:
 *   get:
 *     summary: Get reject report
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_days
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, day before yesterday, last 3 days, last 7 days, last 15 days, currentmonth, custom]
 *         description: Report period
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: AC code (optional filter)
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID (optional filter)
 *       - in: query
 *         name: status_reason_reject
 *         schema:
 *           type: integer
 *         description: Rejection reason code (optional filter)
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
 *                 data:
 *                   type: object
 *                   properties:
 *                     filters:
 *                       type: object
 *                     rejected_interviews:
 *                       type: array
 *                     rejection_summary:
 *                       type: object
 *                     status_summary:
 *                       type: object
 *                     total_rejected:
 *                       type: number
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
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
 *     summary: Get AC list for dropdown
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Agency ID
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
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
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
 *     summary: Get agency list
 *     tags: [Analytics]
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
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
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