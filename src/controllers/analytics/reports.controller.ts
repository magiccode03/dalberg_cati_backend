import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';

/**
 * Reports Controller
 * PRIMARY USED IN PMT DASHBOARD - Progress reports, reject reports, and utility endpoints
 */

/**
 * @swagger
 * /api/progress/report:
 *   get:
 *     summary: Get progress report data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_level
 *         schema:
 *           type: string
 *         description: Report level (ac, interviewer, polingstation)
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *         description: Report days filter
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling Station code
 *     responses:
 *       200:
 *         description: Progress report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProgressReport'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getProgressReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 
      report_level = 'ac', 
      report_days, 
      ac_code, 
      interviewer_id, 
      ps_code 
    } = req.query;

    logger.info('Fetching progress report', { 
      userId: req.user?.id, 
      report_level, 
      report_days, 
      ac_code, 
      interviewer_id, 
      ps_code 
    });

    // Build WHERE conditions
    let whereConditions: string[] = [];
    let queryParams: any[] = [];

    // Add report days filter
    if (report_days) {
      whereConditions.push('report_days = ?');
      queryParams.push(report_days);
    }

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (interviewer_id) {
      whereConditions.push('interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (ps_code) {
      whereConditions.push('ps_code = ?');
      queryParams.push(parseInt(ps_code as string));
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    let query = '';
    let results: any[] = [];

    // Build query based on report level
    switch (report_level) {
      case 'ac':
        query = `
          SELECT 
            i.ac_code,
            ma.ac_name,
            COUNT(*) as total_interviews,
            COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
            COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
            COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
            COUNT(DISTINCT i.interviewer_id) as total_interviewers,
            COUNT(DISTINCT i.ps_code) as total_polling_stations
          FROM interview i
          LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
          ${whereClause}
          GROUP BY i.ac_code, ma.ac_name
          ORDER BY i.ac_code
        `;
        break;

      case 'interviewer':
        query = `
          SELECT 
            i.interviewer_id,
            COUNT(*) as total_interviews,
            COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
            COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
            COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
            COUNT(DISTINCT i.ps_code) as total_polling_stations,
            MIN(i.interview_date) as first_interview_date,
            MAX(i.interview_date) as last_interview_date
          FROM interview i
          ${whereClause}
          GROUP BY i.interviewer_id
          ORDER BY total_interviews DESC
        `;
        break;

      case 'polingstation':
        query = `
          SELECT 
            i.ps_code,
            mps.polling_station_name,
            i.ac_code,
            ma.ac_name,
            COUNT(*) as total_interviews,
            COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
            COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
            COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
            COUNT(DISTINCT i.interviewer_id) as total_interviewers
          FROM interview i
          LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
          LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
          ${whereClause}
          GROUP BY i.ps_code, mps.polling_station_name, i.ac_code, ma.ac_name
          ORDER BY i.ac_code, i.ps_code
        `;
        break;

      default:
        return ResponseHelper.error(res, 'Invalid report level', 400);
    }

    results = await executeAnalyticsQuery(query, queryParams);

    // Calculate summary statistics
    const summary = results.reduce((acc, row) => {
      acc.total_interviews += row.total_interviews || 0;
      acc.valid_interviews += row.valid_interviews || 0;
      acc.rejected_interviews += row.rejected_interviews || 0;
      acc.pending_interviews += row.pending_interviews || 0;
      return acc;
    }, {
      total_interviews: 0,
      valid_interviews: 0,
      rejected_interviews: 0,
      pending_interviews: 0
    });

    const responseData = {
      report_level,
      filters: {
        report_days,
        ac_code,
        interviewer_id,
        ps_code
      },
      data: results,
      summary,
      total_records: results.length
    };

    logger.info('Progress report retrieved successfully', { 
      userId: req.user?.id,
      reportLevel: report_level,
      totalRecords: results.length,
      summary
    });

    return ResponseHelper.success(res, responseData, 'Progress report retrieved successfully');
  } catch (error) {
    logger.error('Error fetching progress report:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/reject/report:
 *   get:
 *     summary: Get reject report data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *         description: Report days filter
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID
 *       - in: query
 *         name: status_reason_reject
 *         schema:
 *           type: integer
 *         description: Rejection reason code
 *     responses:
 *       200:
 *         description: Reject report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RejectReport'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getRejectReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { 
      report_days, 
      ac_code, 
      interviewer_id, 
      status_reason_reject 
    } = req.query;

    logger.info('Fetching reject report', { 
      report_days, 
      ac_code, 
      interviewer_id, 
      status_reason_reject 
    });

    // Build WHERE conditions for rejected interviews
    let whereConditions = ['status IN (20, 25)']; // Rejected statuses
    let queryParams: any[] = [];

    if (report_days) {
      whereConditions.push('report_days = ?');
      queryParams.push(report_days);
    }

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (interviewer_id) {
      whereConditions.push('interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (status_reason_reject) {
      whereConditions.push('status_reason_reject = ?');
      queryParams.push(parseInt(status_reason_reject as string));
    }

    const whereClause = whereConditions.join(' AND ');

    const query = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.start_time,
        i.end_time,
        i.total_duration,
        i.respondent_name,
        i.mobile_no,
        i.status,
        i.status_reason_reject,
        i.ac_code,
        ma.ac_name,
        i.ps_code,
        mps.polling_station_name,
        i.interviewer_id,
        i.supervisor_id,
        CASE 
          WHEN i.status_reason_reject = 21 THEN 'Short Interview'
          WHEN i.status_reason_reject = 22 THEN 'Duplicate Mobile Number'
          WHEN i.status_reason_reject = 26 THEN 'GPS Check Failed'
          WHEN i.status_reason_reject = 27 THEN 'GPS Not Available'
          WHEN i.status_reason_reject = 31 THEN 'TBC Rejection'
          WHEN i.status_reason_reject = 32 THEN 'TBC Audio Issue'
          WHEN i.status_reason_reject = 33 THEN 'TBC Data Issue'
          WHEN i.status_reason_reject = 34 THEN 'TBC Quality Issue'
          WHEN i.status_reason_reject = 35 THEN 'TBC Other Issue'
          ELSE 'Other'
        END as rejection_reason_text
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
      WHERE ${whereClause}
      ORDER BY i.interview_date DESC, i.start_time DESC
    `;

    const results = await executeAnalyticsQuery<any>(query, queryParams);

    // Calculate summary by rejection reason
    const rejectionSummary = results.reduce((acc: any, row) => {
      const reason = row.rejection_reason_text || 'Unknown';
      if (!acc[reason]) {
        acc[reason] = 0;
      }
      acc[reason]++;
      return acc;
    }, {});

    // Calculate summary by status
    const statusSummary = results.reduce((acc: any, row) => {
      const status = row.status === 20 ? 'Rejected' : 'Rejected by QC';
      if (!acc[status]) {
        acc[status] = 0;
      }
      acc[status]++;
      return acc;
    }, {});

    const responseData = {
      filters: {
        report_days,
        ac_code,
        interviewer_id,
        status_reason_reject
      },
      rejected_interviews: results,
      rejection_summary: rejectionSummary,
      status_summary: statusSummary,
      total_rejected: results.length
    };

    logger.info('Reject report retrieved successfully', { 
      totalRejected: results.length,
      rejectionReasons: Object.keys(rejectionSummary).length
    });

    return ResponseHelper.success(res, responseData, 'Reject report retrieved successfully');
  } catch (error) {
    logger.error('Error fetching reject report:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    next(error);
  }
};

/**
 * @swagger
 * /api/ac-list/dropdown:
 *   get:
 *     summary: Get AC list for dropdown (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Agency ID for filtering
 *     responses:
 *       200:
 *         description: AC list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ACList'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getACListForDropdown = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id = 1 } = req.query;

    logger.info('Fetching AC list for dropdown', { 
      userId: req.user?.id, 
      agency_id 
    });

    // Get AC codes from master_ac table
    const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
    const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [agency_id]);
    const acCodes = acCodesResults.map((row: any) => row.ac_code);
    
    logger.info('AC codes found for dropdown', { 
      acCodesCount: acCodes.length,
      sampleAcCodes: acCodes.slice(0, 5),
      agency_id: agency_id
    });

    // Build query to get AC list with interview counts
    let query = `
      SELECT DISTINCT i.ac_code, ma.ac_name
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      WHERE i.agency_id = ?
    `;

    const params: any[] = [agency_id];

    // Add AC code filter exactly like Yii2: andWhere(['IN', 'ac_code', $ac_codes])
    if (acCodes.length > 0) {
      const placeholders = acCodes.map(() => '?').join(',');
      query += ` AND i.ac_code IN (${placeholders})`;
      params.push(...acCodes);
    }

    query += ' ORDER BY i.ac_code';

    logger.info('Final query for AC list', { 
      query,
      params: params.slice(0, 5), // Log first 5 params to avoid huge logs
      totalParams: params.length
    });

    // Execute query using the analytics database
    const results = await executeAnalyticsQuery(query, params);

    logger.info('AC list query executed', { 
      resultCount: results.length,
      sampleResults: results.slice(0, 3)
    });

    // Convert to key-value mapping like Yii2 ArrayHelper::map
    const acListMap: { [key: string]: string } = {};
    results.forEach((item: any) => {
      if (item.ac_code) {
        acListMap[item.ac_code] = `${item.ac_code} - ${item.ac_name || 'Unknown AC'}`;
      }
    });

    logger.info('AC list for dropdown retrieved successfully', { 
      count: Object.keys(acListMap).length,
      agency_id: agency_id,
      acListMap
    });

    return ResponseHelper.success(res, acListMap as any, 'AC list for dropdown retrieved successfully');
  } catch (error) {
    logger.error('Error fetching AC list for dropdown:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch AC list for dropdown', 500);
  }
};

/**
 * @swagger
 * /api/agency/list:
 *   get:
 *     summary: Get agency list (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Agency list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AgencyList'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getAgencyList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching agency list', { 
      userId: req.user?.id 
    });

    // Get distinct agency IDs from interview table
    const query = `
      SELECT DISTINCT agency_id, COUNT(*) as interview_count
      FROM interview 
      WHERE agency_id IS NOT NULL
      GROUP BY agency_id
      ORDER BY agency_id
    `;

    const results = await executeAnalyticsQuery<any>(query);

    // Convert to key-value mapping
    const agencyListMap: { [key: string]: string } = {};
    results.forEach((item: any) => {
      if (item.agency_id) {
        agencyListMap[item.agency_id] = `Agency ${item.agency_id} (${item.interview_count} interviews)`;
      }
    });

    // Add default agencies if not present
    if (!agencyListMap['1']) {
      agencyListMap['1'] = 'Agency 1';
    }
    if (!agencyListMap['4']) {
      agencyListMap['4'] = 'Agency 4';
    }

    logger.info('Agency list retrieved successfully', { 
      userId: req.user?.id,
      count: Object.keys(agencyListMap).length,
      agencyListMap
    });

    return ResponseHelper.success(res, agencyListMap as any, 'Agency list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching agency list:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch agency list', 500);
  }
};
