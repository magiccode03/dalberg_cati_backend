import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { executeAnalyticsQueryOne, executeAnalyticsQuery } from '@/database/analytics';
import { AppError } from '@/utils/errors';

/**
 * Analytics Controller
 * PRIMARY USED IN PMT DASHBOARD - Project Management Team analytics and survey data
 * Provides comprehensive survey statistics and progress tracking for all roles
 */

/**
 * @swagger
 * tags:
 *   name: PMT Analytics
 *   description: PMT Dashboard analytics and survey data (PRIMARY USED IN PMT DASHBOARD)
 */

/**
 * @swagger
 * /api/dashboard/overview:
 *   get:
 *     summary: Get Dashboard overview statistics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DashboardOverview'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getDashboardOverview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching dashboard overview', { userId: req.user?.id });

    // Get survey start date
    const startDateResult = await executeAnalyticsQueryOne<{ survey_start_date: string }>(
      'SELECT survey_start_date FROM survey_setting LIMIT 1'
    );

    // Get survey end date
    const endDateResult = await executeAnalyticsQueryOne<{ survey_end_date: string }>(
      'SELECT survey_end_date FROM survey_setting LIMIT 1'
    );

    // Get total sample to be achieved
    const totalSampleResult = await executeAnalyticsQueryOne<{ total_sample_to_be_achieved: number }>(
      'SELECT SUM(ac_sample) AS total_sample_to_be_achieved FROM survey_setting'
    );

    // Get total interviews conducted
    const totalInterviewsResult = await executeAnalyticsQueryOne<{ total_interviews_conducted: number }>(
      'SELECT COUNT(*) AS total_interviews_conducted FROM interview WHERE status != 0'
    );

    // Get total valid interviews
    const validInterviewsResult = await executeAnalyticsQueryOne<{ total_valid_interviews: number }>(
      'SELECT COUNT(*) AS total_valid_interviews FROM interview WHERE status = 10'
    );

    // Get total rejections
    const totalRejectionsResult = await executeAnalyticsQueryOne<{ total_rejections: number }>(
      'SELECT COUNT(*) AS total_rejections FROM interview WHERE status = 20'
    );

    // Get interviewers on field
    const interviewersResult = await executeAnalyticsQueryOne<{ interviewers_on_field: number }>(
      'SELECT COUNT(DISTINCT interviewer_id) AS interviewers_on_field FROM interview WHERE status = 10'
    );

    // Calculate total days pending
    const totalDaysPending = startDateResult?.survey_start_date && endDateResult?.survey_end_date
      ? Math.ceil((new Date(endDateResult.survey_end_date).getTime() - new Date(startDateResult.survey_start_date).getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    // Calculate balance sample to be achieved
    const balanceSample = (totalSampleResult?.total_sample_to_be_achieved || 0) - (validInterviewsResult?.total_valid_interviews || 0);

    const overview = {
      survey_start_date: startDateResult?.survey_start_date || null,
      survey_end_date: endDateResult?.survey_end_date || null,
      total_no_of_days: totalDaysPending,
      total_sample_to_be_achieved: totalSampleResult?.total_sample_to_be_achieved || 0,
      total_interviews_conducted: totalInterviewsResult?.total_interviews_conducted || 0,
      total_valid_interviews: validInterviewsResult?.total_valid_interviews || 0,
      balance_sample_to_be_achieved: balanceSample,
      interviewers_on_field: interviewersResult?.interviewers_on_field || 0,
      total_rejections: totalRejectionsResult?.total_rejections || 0,
    };

    logger.info('Dashboard overview retrieved successfully', { 
      userId: req.user?.id,
      totalValidInterviews: overview.total_valid_interviews,
      totalSample: overview.total_sample_to_be_achieved
    });

    return ResponseHelper.success(res, overview, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
  } catch (error) {
    logger.error('Error fetching dashboard overview:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/status-breakdown:
 *   get:
 *     summary: Get interview status breakdown (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Status breakdown retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StatusBreakdown'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getStatusBreakdown = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching status breakdown', { userId: req.user?.id });

    // GPS Check Pending
    const gpsCheckPendingResult = await executeAnalyticsQueryOne<{ gps_check_pending: number }>(
      'SELECT COUNT(*) AS gps_check_pending FROM interview WHERE status = 30'
    );

    // Under QC
    const underQcResult = await executeAnalyticsQueryOne<{ under_qc: number }>(
      'SELECT COUNT(*) AS under_qc FROM interview WHERE status = 40'
    );

    // Due to auto checks (Short Interviews + Repeated Numbers)
    const autoChecksResult = await executeAnalyticsQueryOne<{ due_to_auto_checks: number }>(
      'SELECT COUNT(*) AS due_to_auto_checks FROM interview WHERE status = 20 AND status_reason_reject IN (21,22)'
    );

    // Due to TBC
    const tbcResult = await executeAnalyticsQueryOne<{ due_to_tbc: number }>(
      'SELECT COUNT(*) AS due_to_tbc FROM interview WHERE status = 20 AND status_reason_reject IN (31,32,33,34,35)'
    );

    // Due to GPS checks
    const gpsChecksResult = await executeAnalyticsQueryOne<{ due_to_gps_checks: number }>(
      'SELECT COUNT(*) AS due_to_gps_checks FROM interview WHERE status = 20 AND status_reason_reject IN (26,27)'
    );

    // Interviews without phone numbers
    const withoutPhoneResult = await executeAnalyticsQueryOne<{ interviews_without_phone: number }>(
      'SELECT COUNT(*) AS interviews_without_phone FROM interview WHERE (mobile_no = \'\' OR mobile_no IS NULL) AND status = 20'
    );

    const statusBreakdown = {
      gps_check_pending: gpsCheckPendingResult?.gps_check_pending || 0,
      under_qc: underQcResult?.under_qc || 0,
      due_to_auto_checks: autoChecksResult?.due_to_auto_checks || 0,
      due_to_tbc: tbcResult?.due_to_tbc || 0,
      due_to_gps_checks: gpsChecksResult?.due_to_gps_checks || 0,
      interviews_without_phone: withoutPhoneResult?.interviews_without_phone || 0,
    };

    logger.info('Status breakdown retrieved successfully', { userId: req.user?.id });

    return ResponseHelper.success(res, statusBreakdown, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
  } catch (error) {
    logger.error('Error fetching status breakdown:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/ac-progress:
 *   get:
 *     summary: Get Assembly Constituency progress (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: min_sample_per_ac
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Minimum sample per AC to consider as started
 *       - in: query
 *         name: ac_sample
 *         schema:
 *           type: integer
 *           default: 150
 *         description: Target sample per AC to consider as completed
 *     responses:
 *       200:
 *         description: AC progress retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ACProgress'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getACProgress = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { min_sample_per_ac = 10, ac_sample = 150 } = req.query;
    
    logger.info('Fetching AC progress', { 
      userId: req.user?.id, 
      minSamplePerAC: min_sample_per_ac, 
      acSample: ac_sample 
    });

    // ACs yet to start
    const acsYetToStartResult = await executeAnalyticsQueryOne<{ acs_yet_to_start: number }>(
      `SELECT COUNT(*) AS acs_yet_to_start FROM (
        SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) < ?
      ) t`,
      [min_sample_per_ac]
    );

    // ACs in progress
    const acsInProgressResult = await executeAnalyticsQueryOne<{ acs_in_progress: number }>(
      `SELECT COUNT(*) AS acs_in_progress FROM (
        SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) >= ? AND COUNT(*) < ?
      ) t`,
      [min_sample_per_ac, ac_sample]
    );

    // ACs completed
    const acsCompletedResult = await executeAnalyticsQueryOne<{ acs_completed: number }>(
      `SELECT COUNT(*) AS acs_completed FROM (
        SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) >= ?
      ) t`,
      [ac_sample]
    );

    const acProgress = {
      acs_yet_to_start: acsYetToStartResult?.acs_yet_to_start || 0,
      acs_in_progress: acsInProgressResult?.acs_in_progress || 0,
      acs_completed: acsCompletedResult?.acs_completed || 0,
      min_sample_per_ac: Number(min_sample_per_ac),
      ac_sample: Number(ac_sample),
    };

    logger.info('AC progress retrieved successfully', { userId: req.user?.id });

    return ResponseHelper.success(res, acProgress, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
  } catch (error) {
    logger.error('Error fetching AC progress:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/polling-stations:
 *   get:
 *     summary: Get polling stations progress (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ps_sample
 *         schema:
 *           type: integer
 *           default: 15
 *         description: Target sample per polling station
 *     responses:
 *       200:
 *         description: Polling stations progress retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PollingStations'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getPollingStationsProgress = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { ps_sample = 15 } = req.query;
    
    logger.info('Fetching polling stations progress', { 
      userId: req.user?.id, 
      psSample: ps_sample 
    });

    // Total polling stations sampled
    const totalSampledResult = await executeAnalyticsQueryOne<{ total_polling_stations_sampled: number }>(
      `SELECT COUNT(DISTINCT CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,''))) AS total_polling_stations_sampled 
       FROM interview WHERE status != 0`
    );

    // Polling stations in progress
    const inProgressResult = await executeAnalyticsQueryOne<{ polling_stations_in_progress: number }>(
      `SELECT COUNT(DISTINCT CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,''))) AS polling_stations_in_progress 
       FROM interview WHERE status = 10 
       GROUP BY CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,'')) 
       HAVING COUNT(*) < ?`,
      [ps_sample]
    );

    // Polling stations completed
    const completedResult = await executeAnalyticsQueryOne<{ polling_stations_completed: number }>(
      `SELECT COUNT(DISTINCT CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,''))) AS polling_stations_completed 
       FROM interview WHERE status = 10 
       GROUP BY CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,'')) 
       HAVING COUNT(*) >= ?`,
      [ps_sample]
    );

    // Calculate polling stations yet to start (this would need total polling stations to be sampled from survey_setting)
    const totalToBeSampled = 4674; // This should come from survey_setting table
    const pollingStationsYetToStart = totalToBeSampled - (totalSampledResult?.total_polling_stations_sampled || 0);

    const pollingStations = {
      total_polling_stations_sampled: totalSampledResult?.total_polling_stations_sampled || 0,
      polling_stations_yet_to_start: pollingStationsYetToStart,
      polling_stations_in_progress: inProgressResult?.polling_stations_in_progress || 0,
      polling_stations_completed: completedResult?.polling_stations_completed || 0,
      ps_sample: Number(ps_sample),
    };

    logger.info('Polling stations progress retrieved successfully', { userId: req.user?.id });

    return ResponseHelper.success(res, pollingStations, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
  } catch (error) {
    logger.error('Error fetching polling stations progress:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/survey-dates:
 *   get:
 *     summary: Get survey start and end dates (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Survey dates retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SurveyDates'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSurveyDates = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching survey dates', { userId: req.user?.id });

    // Get survey start date
    const startDateResult = await executeAnalyticsQueryOne<{ survey_start_date: string }>(
      'SELECT survey_start_date FROM survey_setting LIMIT 1'
    );

    // Get survey end date
    const endDateResult = await executeAnalyticsQueryOne<{ survey_end_date: string }>(
      'SELECT survey_end_date FROM survey_setting LIMIT 1'
    );

    // Calculate total days pending
    const totalDaysPending = startDateResult?.survey_start_date && endDateResult?.survey_end_date
      ? Math.ceil((new Date(endDateResult.survey_end_date).getTime() - new Date(startDateResult.survey_start_date).getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    const surveyDates = {
      survey_start_date: startDateResult?.survey_start_date || null,
      survey_end_date: endDateResult?.survey_end_date || null,
      total_no_of_days: totalDaysPending,
    };

    logger.info('Survey dates retrieved successfully', { userId: req.user?.id });

    return ResponseHelper.success(res, surveyDates, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
  } catch (error) {
    logger.error('Error fetching survey dates:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/sample-statistics:
 *   get:
 *     summary: Get sample statistics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sample statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SampleStatistics'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSampleStatistics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching sample statistics', { userId: req.user?.id });

    // Get total sample to be achieved
    const totalSampleResult = await executeAnalyticsQueryOne<{ total_sample_to_be_achieved: number }>(
      'SELECT SUM(ac_sample) AS total_sample_to_be_achieved FROM survey_setting'
    );

    // Get total interviews conducted
    const totalInterviewsResult = await executeAnalyticsQueryOne<{ total_interviews_conducted: number }>(
      'SELECT COUNT(*) AS total_interviews_conducted FROM interview WHERE status != 0'
    );

    // Get total valid interviews
    const validInterviewsResult = await executeAnalyticsQueryOne<{ total_valid_interviews: number }>(
      'SELECT COUNT(*) AS total_valid_interviews FROM interview WHERE status = 10'
    );

    // Calculate balance sample to be achieved
    const balanceSample = (totalSampleResult?.total_sample_to_be_achieved || 0) - (validInterviewsResult?.total_valid_interviews || 0);

    const sampleStatistics = {
      total_sample_to_be_achieved: totalSampleResult?.total_sample_to_be_achieved || 0,
      total_interviews_conducted: totalInterviewsResult?.total_interviews_conducted || 0,
      total_valid_interviews: validInterviewsResult?.total_valid_interviews || 0,
      balance_sample_to_be_achieved: balanceSample,
    };

    logger.info('Sample statistics retrieved successfully', { userId: req.user?.id });

    return ResponseHelper.success(res, sampleStatistics, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
  } catch (error) {
    logger.error('Error fetching sample statistics:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/broadcast/logdetail:
 *   get:
 *     summary: Get broadcast log details for today (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Broadcast log details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       voice_broadcast_announcement_id:
 *                         type: integer
 *                       broadcast_log_id:
 *                         type: integer
 *                       server_id:
 *                         type: string
 *                       api_plan_id:
 *                         type: integer
 *                       api_announcement_id:
 *                         type: integer
 *                       api_contact_number:
 *                         type: string
 *                       api_unique_id:
 *                         type: string
 *                       api_system_api_uniqueid:
 *                         type: string
 *                       api_status:
 *                         type: string
 *                       api_desc:
 *                         type: string
 *                       call_status:
 *                         type: string
 *                       call_report:
 *                         type: string
 *                       call_duration:
 *                         type: string
 *                       call_time_start:
 *                         type: string
 *                       call_time_connect:
 *                         type: string
 *                       call_time_end:
 *                         type: string
 *                       call_dtmf:
 *                         type: string
 *                       call_currentRetryCount:
 *                         type: integer
 *                       call_ivrExecuteFlow:
 *                         type: string
 *                       api_fetch_response:
 *                         type: string
 *                       log_date:
 *                         type: string
 *                         format: date
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       created_by:
 *                         type: string
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                       updated_by:
 *                         type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getBroadcastLogDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching broadcast log details', { 
      userId: req.user?.id 
    });

    // SQL query to get broadcast log details for today
    const query = `
      SELECT *
      FROM broadcast_log_detail
      WHERE log_date = CURDATE()
      ORDER BY created_at DESC
    `;

    // Execute query using the analytics database
    const broadcastLogDetails = await executeAnalyticsQuery(query, []);

    logger.info('Broadcast log details retrieved successfully', { 
      userId: req.user?.id, 
      count: broadcastLogDetails.length 
    });

    return ResponseHelper.success(res, broadcastLogDetails as any, 'Broadcast log details retrieved successfully');
  } catch (error) {
    logger.error('Error fetching broadcast log details:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/broadcast/index:
 *   get:
 *     summary: Get broadcast logs for today (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: broadcastlogsearch-broadcast_title
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by broadcast title (optional)
 *       - in: query
 *         name: broadcastlogsearch-id
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by broadcast ID (optional)
 *       - in: query
 *         name: BroadcastLogSearch[broadcast_date]
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by broadcast date (optional)
 *     responses:
 *       200:
 *         description: Broadcast logs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       voice_broadcast_announcement_id:
 *                         type: integer
 *                       broadcast_title:
 *                         type: string
 *                       api_plan_id:
 *                         type: integer
 *                       api_announcement_id:
 *                         type: integer
 *                       api_caller_id:
 *                         type: string
 *                       api_status:
 *                         type: string
 *                       api_code:
 *                         type: string
 *                       api_desc:
 *                         type: string
 *                       response_fetched:
 *                         type: string
 *                       response_result:
 *                         type: string
 *                       broadcast_date:
 *                         type: string
 *                         format: date
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       created_by:
 *                         type: string
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                       updated_by:
 *                         type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getBroadcastIndex = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 'broadcastlogsearch-broadcast_title': broadcastTitle, 'broadcastlogsearch-id': broadcastId, 'BroadcastLogSearch[broadcast_date]': broadcastDate } = req.query;

    logger.info('Fetching broadcast logs', { 
      userId: req.user?.id, 
      broadcastTitle, 
      broadcastId, 
      broadcastDate 
    });

    // Build the query with optional filters
    let query = 'SELECT * FROM broadcast_log WHERE 1=1';
    const params: any[] = [];

    // Add date filter - default to today if no date specified
    if (broadcastDate) {
      query += ' AND broadcast_date = ?';
      params.push(broadcastDate);
    } else {
      query += ' AND broadcast_date = CURDATE()';
    }

    // Add optional filters
    if (broadcastTitle) {
      query += ' AND broadcast_title LIKE ?';
      params.push(`%${broadcastTitle}%`);
    }

    if (broadcastId) {
      query += ' AND id = ?';
      params.push(broadcastId);
    }

    // Add ordering
    query += ' ORDER BY created_at DESC';

    // Execute query using the analytics database
    const broadcastLogs = await executeAnalyticsQuery(query, params);

    logger.info('Broadcast logs retrieved successfully', { 
      userId: req.user?.id, 
      count: broadcastLogs.length 
    });

    return ResponseHelper.success(res, broadcastLogs as any, 'Broadcast logs retrieved successfully');
  } catch (error) {
    logger.error('Error fetching broadcast logs:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/master-ac:
 *   get:
 *     summary: Get AC (Assembly Constituency) list (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by agency ID (optional)
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by AC code (optional)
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
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: string
 *                         description: Assembly Constituency code
 *                       ac_name:
 *                         type: string
 *                         description: Assembly Constituency name
 *                       agency_id:
 *                         type: string
 *                         description: Agency ID
 *                       agency_name:
 *                         type: string
 *                         description: Agency name
 *                       sampleachived:
 *                         type: number
 *                         description: Total interviews conducted (sum of nonweight)
 *                       valid_underqc_achived:
 *                         type: number
 *                         description: Valid interviews under QC (status IN 10,30,40,50,60,70,80)
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getACList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id, ac_code } = req.query;

    logger.info('Fetching AC list', { 
      userId: req.user?.id, 
      agency_id, 
      ac_code 
    });

    // Build the query with specific fields and calculated values from interview table
    let query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        ma.agency_id,
        a.agency_name,
        CAST(COALESCE(SUM(i.nonweight), 0) AS UNSIGNED) as sampleachived,
        CAST(COALESCE(SUM(CASE WHEN i.status IN (10, 30, 40, 50, 60, 70, 80) THEN i.nonweight ELSE 0 END), 0) AS UNSIGNED) as valid_underqc_achived
      FROM master_ac ma
      LEFT JOIN agency a ON ma.agency_id = a.id
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
    `;
    const params: any[] = [];

    // Add optional filters
    if (agency_id) {
      query += ' AND ma.agency_id = ?';
      params.push(agency_id);
    }

    if (ac_code) {
      query += ' AND ma.ac_code = ?';
      params.push(ac_code);
    }

    // Add grouping and ordering
    query += ' GROUP BY ma.ac_code, ma.ac_name, ma.agency_id, a.agency_name ORDER BY ma.ac_code ASC';

    // Execute query using the analytics database
    const acList = await executeAnalyticsQuery(query, params);

    logger.info('AC list retrieved successfully', { 
      userId: req.user?.id, 
      count: acList.length 
    });

    return ResponseHelper.success(res, acList as any, 'AC list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching AC list:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/master-agency:
 *   get:
 *     summary: Get Agency list (PRIMARY USED IN PMT DASHBOARD)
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
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Agency ID
 *                       agency_name:
 *                         type: string
 *                         description: Agency name
 *                       user_id:
 *                         type: integer
 *                         description: User ID
 *                       username:
 *                         type: string
 *                         description: Username
 *                       qa_id:
 *                         type: integer
 *                         description: QA ID
 *                       status:
 *                         type: integer
 *                         description: Status (1=Active, 0=Inactive)
 *                       show_second_level_column:
 *                         type: integer
 *                         description: Show second level column flag
 *                       data_send_for_reqc:
 *                         type: integer
 *                         description: Data send for Re-QC flag
 *                       qc_agency_id:
 *                         type: integer
 *                         description: QC Agency ID
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         description: Created timestamp
 *                       created_by:
 *                         type: string
 *                         description: Created by user
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                         description: Updated timestamp
 *                       updated_by:
 *                         type: string
 *                         description: Updated by user
 *                       account:
 *                         type: integer
 *                         description: Total AC count
 *                       totalinterview:
 *                         type: integer
 *                         description: Total interviews conducted
 *                       totalinterviewvalid:
 *                         type: integer
 *                         description: Valid interviews count
 *                       totalinterviewreject:
 *                         type: integer
 *                         description: Rejected interviews count
 *                       totalinterviewunderqc:
 *                         type: integer
 *                         description: Under QC interviews count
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

    // Build the query with calculated values from related tables
    let query = `
      SELECT 
        a.id,
        a.agency_name,
        a.user_id,
        a.username,
        a.qa_id,
        a.status,
        a.show_second_level_column,
        a.data_send_for_reqc,
        a.qc_agency_id,
        a.created_at,
        a.created_by,
        a.updated_at,
        a.updated_by,
        CAST(COALESCE(COUNT(DISTINCT ma.ac_code), 0) AS UNSIGNED) as account,
        CAST(COALESCE(COUNT(i.server_id), 0) AS UNSIGNED) as totalinterview,
        CAST(COALESCE(SUM(CASE WHEN i.status = 10 THEN 1 ELSE 0 END), 0) AS UNSIGNED) as totalinterviewvalid,
        CAST(COALESCE(SUM(CASE WHEN i.status IN (20, 25) THEN 1 ELSE 0 END), 0) AS UNSIGNED) as totalinterviewreject,
        CAST(COALESCE(SUM(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 ELSE 0 END), 0) AS UNSIGNED) as totalinterviewunderqc
      FROM agency a
      LEFT JOIN master_ac ma ON a.id = ma.agency_id
      LEFT JOIN interview i ON a.id = i.agency_id
      GROUP BY a.id, a.agency_name, a.user_id, a.username, a.qa_id, a.status, 
               a.show_second_level_column, a.data_send_for_reqc, a.qc_agency_id, 
               a.created_at, a.created_by, a.updated_at, a.updated_by
      ORDER BY a.id ASC
    `;

    // Execute query using the analytics database
    const agencyList = await executeAnalyticsQuery(query, []);

    logger.info('Agency list retrieved successfully', { 
      userId: req.user?.id, 
      count: agencyList.length 
    });

    return ResponseHelper.success(res, agencyList as any, 'Agency list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching agency list:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/interview-statistics:
 *   get:
 *     summary: Get interview statistics on Acency List Page for dashboard (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_interview:
 *                       type: integer
 *                       description: Total interviews count
 *                     total_interview_formatted:
 *                       type: string
 *                       description: Total interviews count with number formatting
 *                     valid_interview:
 *                       type: integer
 *                       description: Valid interviews count
 *                     valid_interview_formatted:
 *                       type: string
 *                       description: Valid interviews count with number formatting
 *                     reject_interview:
 *                       type: integer
 *                       description: Rejected interviews count
 *                     reject_interview_formatted:
 *                       type: string
 *                       description: Rejected interviews count with number formatting
 *                     under_qc_interview:
 *                       type: integer
 *                       description: Under QC interviews count
 *                     under_qc_interview_formatted:
 *                       type: string
 *                       description: Under QC interviews count with number formatting
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewStatistics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching interview statistics', { 
      userId: req.user?.id 
    });

    // Build the query to get all interview statistics
    let query = `
      SELECT 
        CAST(COALESCE(COUNT(server_id), 0) AS UNSIGNED) as total_interview,
        CAST(COALESCE(SUM(CASE WHEN status = 10 THEN 1 ELSE 0 END), 0) AS UNSIGNED) as valid_interview,
        CAST(COALESCE(SUM(CASE WHEN status IN (20, 25) THEN 1 ELSE 0 END), 0) AS UNSIGNED) as reject_interview,
        CAST(COALESCE(SUM(CASE WHEN status IN (30, 40, 50, 60, 70, 80) THEN 1 ELSE 0 END), 0) AS UNSIGNED) as under_qc_interview
      FROM interview
    `;

    // Execute query using the analytics database
    const result = await executeAnalyticsQuery(query, []);
    const statistics = result[0] as {
      total_interview: number;
      valid_interview: number;
      reject_interview: number;
      under_qc_interview: number;
    };

    // Format numbers with comma separators (matching Yii2 numberformat function)
    const formatNumber = (num: number): string => {
      if (!num) return '0';
      const numStr = num.toString();
      const len = numStr.length;
      let formatted = '';
      const reversed = numStr.split('').reverse().join('');
      
      for (let i = 0; i < len; i++) {
        if ((i === 3 || (i > 3 && (i - 1) % 2 === 0)) && i !== len) {
          formatted += ',';
        }
        formatted += reversed[i];
      }
      
      return formatted.split('').reverse().join('');
    };

    const response = {
      total_interview: statistics.total_interview,
      total_interview_formatted: formatNumber(statistics.total_interview),
      valid_interview: statistics.valid_interview,
      valid_interview_formatted: formatNumber(statistics.valid_interview),
      reject_interview: statistics.reject_interview,
      reject_interview_formatted: formatNumber(statistics.reject_interview),
      under_qc_interview: statistics.under_qc_interview,
      under_qc_interview_formatted: formatNumber(statistics.under_qc_interview)
    };

    logger.info('Interview statistics retrieved successfully', { 
      userId: req.user?.id, 
      statistics: response
    });

    return ResponseHelper.success(res, response, 'Interview statistics retrieved successfully');
  } catch (error) {
    logger.error('Error fetching interview statistics:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting:
 *   get:
 *     summary: Get project settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Project settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       form_id:
 *                         type: integer
 *                         description: Form ID
 *                       audio_qc_form_id:
 *                         type: integer
 *                         description: Audio QC Form ID
 *                       project_name:
 *                         type: string
 *                         description: Project name
 *                       qc_theme:
 *                         type: string
 *                         description: QC theme
 *                       client_theme:
 *                         type: string
 *                         description: Client theme
 *                       pmt_theme:
 *                         type: string
 *                         description: PMT theme
 *                       quality_theme:
 *                         type: string
 *                         description: Quality theme
 *                       total_sample:
 *                         type: integer
 *                         description: Total sample size
 *                       ac_sample:
 *                         type: integer
 *                         description: AC sample size
 *                       pollingstation_sample:
 *                         type: integer
 *                         description: Polling station sample size
 *                       pollingstation_overdraft_limit:
 *                         type: integer
 *                         description: Polling station overdraft limit
 *                       enumerator_sample:
 *                         type: integer
 *                         description: Enumerator sample size
 *                       survey_start_date:
 *                         type: string
 *                         format: date
 *                         description: Survey start date
 *                       survey_end_date:
 *                         type: string
 *                         format: date
 *                         description: Survey end date
 *                       pm_ids:
 *                         type: string
 *                         description: PM IDs (comma-separated)
 *                       instance_loi:
 *                         type: integer
 *                         description: Instance LOI
 *                       instance_audio1:
 *                         type: integer
 *                         description: Instance audio 1
 *                       instance_audio2:
 *                         type: integer
 *                         description: Instance audio 2
 *                       instance_audio3:
 *                         type: integer
 *                         description: Instance audio 3
 *                       quality_check_type:
 *                         type: string
 *                         description: Quality check type
 *                       crontab_id:
 *                         type: integer
 *                         description: Crontab ID
 *                       overachive_gender_male:
 *                         type: integer
 *                         description: Overachieve gender male
 *                       overachive_gender_female:
 *                         type: integer
 *                         description: Overachieve gender female
 *                       overachive_age_18_24:
 *                         type: integer
 *                         description: Overachieve age 18-24
 *                       overachive_age_25_34:
 *                         type: integer
 *                         description: Overachieve age 25-34
 *                       overachive_age_35_50:
 *                         type: integer
 *                         description: Overachieve age 35-50
 *                       overachive_age_50_above:
 *                         type: integer
 *                         description: Overachieve age 50+
 *                       female_quota:
 *                         type: integer
 *                         description: Female quota
 *                       ps_cricle_radius:
 *                         type: integer
 *                         description: PS circle radius
 *                       voice_broadcast_announcement_id:
 *                         type: integer
 *                         description: Voice broadcast announcement ID
 *                       audio_re_qc_form_id:
 *                         type: integer
 *                         description: Audio Re-QC form ID
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                         description: Updated timestamp
 *                       updated_by:
 *                         type: string
 *                         description: Updated by user
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getProjectSetting = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching project settings', { 
      userId: req.user?.id 
    });

    // Build the query to get all project settings
    let query = `
      SELECT 
        id,
        form_id,
        audio_qc_form_id,
        project_name,
        qc_theme,
        client_theme,
        pmt_theme,
        quality_theme,
        total_sample,
        ac_sample,
        pollingstation_sample,
        pollingstation_overdraft_limit,
        enumerator_sample,
        survey_start_date,
        survey_end_date,
        pm_ids,
        instance_loi,
        instance_audio1,
        instance_audio2,
        instance_audio3,
        quality_check_type,
        crontab_id,
        overachive_gender_male,
        overachive_gender_female,
        overachive_age_18_24,
        overachive_age_25_34,
        overachive_age_35_50,
        overachive_age_50_above,
        female_quota,
        ps_cricle_radius,
        voice_broadcast_announcement_id,
        audio_re_qc_form_id,
        updated_at,
        updated_by
      FROM survey_setting
      ORDER BY updated_at DESC
    `;

    // Execute query using the analytics database
    const settings = await executeAnalyticsQuery(query, []);

    // Process pm_ids to convert from string to array if needed
    const processedSettings = settings.map((setting: any) => {
      if (setting.pm_ids && typeof setting.pm_ids === 'string') {
        // Convert comma-separated string to array
        setting.pm_ids = setting.pm_ids.split(',').map((id: string) => parseInt(id.trim())).filter((id: number) => !isNaN(id));
      }
      return setting;
    });

    logger.info('Project settings retrieved successfully', { 
      userId: req.user?.id, 
      count: processedSettings.length 
    });

    return ResponseHelper.success(res, processedSettings as any, 'Project settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching project settings:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/instance:
 *   get:
 *     summary: Get instance settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Instance settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       instance_loi:
 *                         type: integer
 *                         description: Instance LOI (Length of Interview)
 *                       instance_audio1:
 *                         type: integer
 *                         description: Instance audio 1
 *                       instance_audio2:
 *                         type: integer
 *                         description: Instance audio 2
 *                       instance_audio3:
 *                         type: integer
 *                         description: Instance audio 3
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInstanceSetting = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching instance settings', { 
      userId: req.user?.id 
    });

    // Build the query to get only instance-related fields
    let query = `
      SELECT 
        id,
        instance_loi,
        instance_audio1,
        instance_audio2,
        instance_audio3
      FROM survey_setting
      ORDER BY updated_at DESC
    `;

    // Execute query using the analytics database
    const instanceSettings = await executeAnalyticsQuery(query, []);

    logger.info('Instance settings retrieved successfully', { 
      userId: req.user?.id, 
      count: instanceSettings.length 
    });

    return ResponseHelper.success(res, instanceSettings as any, 'Instance settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching instance settings:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/sample:
 *   get:
 *     summary: Get sample size settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sample size settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       total_sample:
 *                         type: integer
 *                         description: Total sample size
 *                       ac_sample:
 *                         type: integer
 *                         description: AC sample size
 *                       pollingstation_sample:
 *                         type: integer
 *                         description: Polling station sample size
 *                       pollingstation_overdraft_limit:
 *                         type: integer
 *                         description: Polling station overdraft limit
 *                       enumerator_sample:
 *                         type: integer
 *                         description: Enumerator sample size
 *                       female_quota:
 *                         type: integer
 *                         description: Female quota
 *                       ps_cricle_radius:
 *                         type: integer
 *                         description: PS circle radius
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSampleSizeSetting = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching sample size settings', { 
      userId: req.user?.id 
    });

    // Build the query to get only sample size related fields
    let query = `
      SELECT 
        id,
        total_sample,
        ac_sample,
        pollingstation_sample,
        pollingstation_overdraft_limit,
        enumerator_sample,
        female_quota,
        ps_cricle_radius
      FROM survey_setting
      ORDER BY updated_at DESC
    `;

    // Execute query using the analytics database
    const sampleSettings = await executeAnalyticsQuery(query, []);

    logger.info('Sample size settings retrieved successfully', { 
      userId: req.user?.id, 
      count: sampleSettings.length 
    });

    return ResponseHelper.success(res, sampleSettings as any, 'Sample size settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching sample size settings:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/dates:
 *   get:
 *     summary: Get survey dates settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Survey dates settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       survey_start_date:
 *                         type: string
 *                         format: date
 *                         description: Survey start date
 *                       survey_end_date:
 *                         type: string
 *                         format: date
 *                         description: Survey end date
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSurveyDatesSetting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching survey dates settings');

    // Build the query to get only survey dates related fields
    let query = `
      SELECT 
        id,
        survey_start_date,
        survey_end_date
      FROM survey_setting
      ORDER BY updated_at DESC
    `;

    // Execute query using the analytics database
    const surveyDatesSettings = await executeAnalyticsQuery(query, []);

    logger.info('Survey dates settings retrieved successfully', { 
      count: surveyDatesSettings.length 
    });

    return ResponseHelper.success(res, surveyDatesSettings as any, 'Survey dates settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching survey dates settings:', { error });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/theme:
 *   get:
 *     summary: Get project themes settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Project themes settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       qc_theme:
 *                         type: string
 *                         description: QC theme
 *                       client_theme:
 *                         type: string
 *                         description: Client theme
 *                       pmt_theme:
 *                         type: string
 *                         description: PMT theme
 *                       quality_theme:
 *                         type: string
 *                         description: Quality theme
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getProjectThemeSetting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching project themes settings');

    // Build the query to get only project themes related fields
    let query = `
      SELECT 
        id,
        qc_theme,
        client_theme,
        pmt_theme,
        quality_theme
      FROM survey_setting
      ORDER BY updated_at DESC
    `;

    // Execute query using the analytics database
    const projectThemeSettings = await executeAnalyticsQuery(query, []);

    logger.info('Project themes settings retrieved successfully', { 
      count: projectThemeSettings.length 
    });

    return ResponseHelper.success(res, projectThemeSettings as any, 'Project themes settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching project themes settings:', { error });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/questiontype:
 *   get:
 *     summary: Get question type for SPSS file settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Question type settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       json_data:
 *                         type: string
 *                         description: Question type JSON data for SPSS file
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQuestionTypeSetting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching question type settings');

    // Read from question_type.json file (similar to PHP implementation)
    const fs = require('fs');
    const path = require('path');
    
    // Define the file path (adjust based on your file structure)
    const questionTypeFilePath = path.join(process.cwd(), 'downloads', 'question_type.json');
    
    let jsonData = '';
    let updatedAt = null;
    
    // Check if file exists and read it
    if (fs.existsSync(questionTypeFilePath)) {
      try {
        const fileContent = fs.readFileSync(questionTypeFilePath, 'utf8');
        const parsedData = JSON.parse(fileContent);
        jsonData = JSON.stringify(parsedData, null, 2); // Pretty print like PHP
        updatedAt = fs.statSync(questionTypeFilePath).mtime.toISOString();
      } catch (fileError) {
        logger.error('Error reading question type file:', { error: fileError });
        jsonData = '{}'; // Return empty JSON if file is corrupted
      }
    } else {
      logger.warn('Question type file not found:', { path: questionTypeFilePath });
      jsonData = '{}'; // Return empty JSON if file doesn't exist
    }

    // Return response in the format: {id, json_data}
    // The json_data should contain the actual survey data, not just field definitions
    const response = {
      id: 1, // Static ID since it's file-based
      json_data: jsonData
    };

    logger.info('Question type settings retrieved successfully', { 
      fileExists: fs.existsSync(questionTypeFilePath),
      dataLength: jsonData.length
    });

    return ResponseHelper.success(res, [response], 'Question type settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching question type settings:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    // Return a more specific error response
    return ResponseHelper.error(res, `File error: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
  }
};

/**
 * @swagger
 * /api/progress/default/rejectreport:
 *   get:
 *     summary: Get reject report data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Agency ID for filtering (optional, defaults to module params)
 *       - in: query
 *         name: report_days
 *         required: false
 *         schema:
 *           type: integer
 *         description: Number of report days (optional filter)
 *       - in: query
 *         name: server_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Server ID (optional filter)
 *       - in: query
 *         name: mobile_no
 *         required: false
 *         schema:
 *           type: string
 *         description: Mobile number (optional filter)
 *       - in: query
 *         name: qualityreportstatus
 *         required: false
 *         schema:
 *           type: string
 *         description: Quality report status (optional filter)
 *     responses:
 *       200:
 *         description: Reject report data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       sr_no:
 *                         type: integer
 *                         description: Serial number
 *                       server_id:
 *                         type: string
 *                         description: Server ID
 *                       ac_display:
 *                         type: string
 *                         description: AC name with code (e.g., "Patna West(AC001)")
 *                       ps_display:
 *                         type: string
 *                         description: Polling Station name with number
 *                       interview_date:
 *                         type: string
 *                         description: Interview date
 *                       interviewer_id:
 *                         type: string
 *                         description: Interviewer ID
 *                       total_duration:
 *                         type: string
 *                         description: Interview duration in HH:MM:SS format
 *                       respondent_name:
 *                         type: string
 *                         description: Respondent name
 *                       mobile_display:
 *                         type: string
 *                         description: Mobile number (only shown if status_reason_reject == 22)
 *                       status_reason_reject:
 *                         type: string
 *                         description: Status reason reject code
 *                       audio_qc_id_display:
 *                         type: string
 *                         description: Audio QC ID (only shown if status_reason_reject == 25 or 36)
 *                       audio1_status:
 *                         type: string
 *                         description: Audio1 status
 *                       audio_qc_status:
 *                         type: string
 *                         description: Audio QC status
 *                       audioreqcstatus:
 *                         type: string
 *                         description: Audio re-QC status
 *                       audio_play_button:
 *                         type: string
 *                         description: HTML for audio play button (if applicable)
 *                       gps_map_button:
 *                         type: string
 *                         description: HTML for GPS map button (if applicable)
 *                       raw_data:
 *                         type: object
 *                         description: Raw data for reference
 *                         properties:
 *                           ac_code:
 *                             type: string
 *                           polling_station_no:
 *                             type: string
 *                           mobile_no:
 *                             type: string
 *                           audio_qc_id:
 *                             type: string
 *                           audio1:
 *                             type: string
 *                           gps_lat:
 *                             type: string
 *                           gps_lng:
 *                             type: string
 *                           gps:
 *                             type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getRejectReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { agency_id, report_days, server_id, mobile_no, qualityreportstatus } = req.query;

    // Module parameters (similar to Yii2 module params)
    const module = {
      params: {
        agency_id: 42 // Default agency_id from module params
      }
    };

    // Use agency_id from query params or fallback to module params
    const agencyId = agency_id || module.params.agency_id;

    logger.info('Fetching reject report data', { 
      agency_id: agencyId, 
      report_days, 
      server_id, 
      mobile_no, 
      qualityreportstatus 
    });

    // Build the base query with fields matching Yii2 view
    let query = `
      SELECT 
        i.server_id,
        i.ac_code,
        i.polling_station_no,
        i.interview_date,
        i.interviewer_id,
        i.total_duration,
        i.respondent_name,
        i.mobile_no,
        i.status_reason_reject,
        i.audio_qc_id,
        i.audio1_status,
        i.audio_qc_status,
        i.qc_recheck_status_audio as audioreqcstatus,
        inst.audio1,
        i.gps_lat,
        i.gps_lng,
        i.gps,
        ma.ac_name,
        mps.polling_station_name
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.polling_station_no = mps.polling_station_no
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE i.agency_id = ?
    `;

    const params: any[] = [agencyId];

    // Add optional filters
    if (report_days) {
      query += ' AND report_days = ?';
      params.push(report_days);
    }

    if (server_id) {
      query += ' AND i.server_id = ?';
      params.push(server_id);
    }

    if (mobile_no) {
      query += ' AND i.mobile_no = ?';
      params.push(mobile_no);
    }

    if (qualityreportstatus) {
      query += ' AND i.qualityreportstatus = ?';
      params.push(qualityreportstatus);
    }

    // Add ordering
    query += ' ORDER BY i.interview_date DESC';

    // Execute query using the analytics database
    const rawData = await executeAnalyticsQuery(query, params);

    // Process data to match Yii2 view format
    const rejectReportData = rawData.map((item: any, index: number) => {
      // Format AC name like Yii2: ac_name(ac_code) or just ac_code
      const acDisplay = item.ac_name ? `${item.ac_name}(${item.ac_code})` : item.ac_code;
      
      // Format PS code based on report_level logic (defaulting to simple polling_station_no for now)
      const psDisplay = item.polling_station_name ? `${item.polling_station_name}(${item.polling_station_no})` : item.polling_station_no;
      
      // Format mobile number - only show if status_reason_reject == 22
      const mobileDisplay = item.status_reason_reject == 22 ? item.mobile_no : '';
      
      // Format audio QC ID - only show if status_reason_reject == 25 or 36
      const audioQcIdDisplay = (item.status_reason_reject == 25 || item.status_reason_reject == 36) ? item.audio_qc_id : '';
      
      // Convert seconds to human readable format (similar to seconds2human)
      const formatDuration = (seconds: number) => {
        if (!seconds) return '00:00:00';
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      };
      
      // Audio play button logic
      const audioPlayButton = (item.status_reason_reject == 25 || item.status_reason_reject == 36) && item.audio1 ? 
        `<a href="#" class="popupButton btn btn-info" data-audio-url="${item.server_id}">Play Audio</a>` : '';
      
      // GPS map button logic
      const gpsMapButton = (item.status_reason_reject == 26 || item.status_reason_reject == 27 || item.status_reason_reject == 50) ?
        `<button class="btn btn-sm btn-info popupButton" data-gps-url="${item.server_id}" title="GPS Map"><i class="fa fa-map"></i></button>` : '';

      return {
        sr_no: index + 1,
        server_id: item.server_id,
        ac_display: acDisplay,
        ps_display: psDisplay,
        interview_date: item.interview_date,
        interviewer_id: item.interviewer_id,
        total_duration: formatDuration(item.total_duration),
        respondent_name: item.respondent_name,
        mobile_display: mobileDisplay,
        status_reason_reject: item.status_reason_reject,
        audio_qc_id_display: audioQcIdDisplay,
        audio1_status: item.audio1_status,
        audio_qc_status: item.audio_qc_status,
        audioreqcstatus: item.audioreqcstatus,
        audio_play_button: audioPlayButton,
        gps_map_button: gpsMapButton,
        // Raw data for reference
        raw_data: {
          ac_code: item.ac_code,
          polling_station_no: item.polling_station_no,
          mobile_no: item.mobile_no,
          audio_qc_id: item.audio_qc_id,
          audio1: item.audio1,
          gps_lat: item.gps_lat,
          gps_lng: item.gps_lng,
          gps: item.gps
        }
      };
    });

    logger.info('Reject report data retrieved successfully', { 
      count: rejectReportData.length,
      agency_id 
    });

    return ResponseHelper.success(res, rejectReportData as any, 'Reject report data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching reject report data:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return ResponseHelper.error(res, `Database error: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
  }
};

/**
 * @swagger
 * /api/reportdays:
 *   get:
 *     summary: Get report days options
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Report days options retrieved successfully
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
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getReportDays = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reportDays = {
      'all': 'All',
      'today': 'Today',
      'yesterday': 'Yesterday',
      'dby': 'Day Before Yesterday',
      'l3': 'Last 3 Days',
      'l7': 'Last 7 Days',
      'l15': 'Last 15 Days',
      'currentmonth': 'Current Month',
      'custom': 'Custom Date'
    };

    logger.info('Report days options retrieved successfully');

    return ResponseHelper.success(res, reportDays as any, 'Report days options retrieved successfully');
  } catch (error) {
    logger.error('Error fetching report days options:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch report days options', 500);
  }
};

/**
 * @swagger
 * /api/reportlevel:
 *   get:
 *     summary: Get report level options
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Report level options retrieved successfully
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
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getReportLevel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reportLevel = {
      0: 'All',
      'ac': 'Ac Level',
      'interviewer': 'Interviewer Level',
      'polingstation': 'Poling Station Level'
    };

    logger.info('Report level options retrieved successfully');

    return ResponseHelper.success(res, reportLevel as any, 'Report level options retrieved successfully');
  } catch (error) {
    logger.error('Error fetching report level options:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch report level options', 500);
  }
};

/**
 * @swagger
 * /api/qualityreportstatuslist:
 *   get:
 *     summary: Get quality report status list options
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Quality report status list options retrieved successfully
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
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getQualityReportStatusList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const qualityReportStatusList = {
      'autorejectstatus': 'System Fail',
      'shortinterviewstatus': 'System Fail : Short Interview',
      'duplicatemobilenumberstatus': 'System Fail: Duplicate Mobile Number',
      'noaudionomobilestatus': 'System Fail: No Auido',
      'gpsrejectedstatus': 'GPS Check Fail',
      'autorejectedstatus': 'Audio QC Fail',
      'rtastatus': 'N+W+RTA Rejected (Manually)'
    };

    logger.info('Quality report status list options retrieved successfully');

    return ResponseHelper.success(res, qualityReportStatusList as any, 'Quality report status list options retrieved successfully');
  } catch (error) {
    logger.error('Error fetching quality report status list options:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch quality report status list options', 500);
  }
};

/**
 * @swagger
 * /api/interviewerslist:
 *   get:
 *     summary: Get interviewers list
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *         description: Report days filter
 *     responses:
 *       200:
 *         description: Interviewers list retrieved successfully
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
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getInterviewersList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { report_days } = req.query;

    // First, let's check if there's any data in the interview table
    const testQuery = `SELECT COUNT(*) as total FROM interview WHERE agency_id = ?`;
    const testResults = await executeAnalyticsQuery(testQuery, [4]);
    logger.info('Interview table test query', { 
      totalRecords: (testResults[0] as any)?.total,
      agency_id: 4
    });

    // Get AC codes from master_ac table (matching Yii2 logic exactly)
    // Based on MasterAc model: ac_code is array type, has agency_id field
    const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
    const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [4]);
    const acCodes = acCodesResults.map((row: any) => row.ac_code);
    
    logger.info('AC codes found for interviewers', { 
      acCodesCount: acCodes.length,
      sampleAcCodes: acCodes.slice(0, 5),
      agency_id: 4
    });

    // Build query exactly like Yii2 - no report_level filter
    let query = `
      SELECT DISTINCT i.interviewer_id
      FROM interview i
      WHERE i.agency_id = ?
    `;

    const params: any[] = [4]; // Default agency_id

    // Add report days filter if provided (matching Yii2 reportdaysquery)
    if (report_days) {
      query += ' AND i.report_days = ?';
      params.push(report_days);
    }

    // Add AC code filter exactly like Yii2: andWhere(['IN', 'ac_code', $ac_codes])
    if (acCodes.length > 0) {
      const placeholders = acCodes.map(() => '?').join(',');
      query += ` AND i.ac_code IN (${placeholders})`;
      params.push(...acCodes);
    }

    logger.info('Final query for interviewers', { 
      query,
      params: params.slice(0, 5), // Log first 5 params to avoid huge logs
      totalParams: params.length
    });

    // Execute query using the analytics database
    const results = await executeAnalyticsQuery(query, params);

    logger.info('Interviewers query executed', { 
      resultCount: results.length,
      sampleResults: results.slice(0, 3)
    });

    // Convert to key-value mapping like Yii2 ArrayHelper::map
    const interviewersMap: { [key: string]: string } = {};
    results.forEach((item: any) => {
      if (item.interviewer_id) {
        interviewersMap[item.interviewer_id] = item.interviewer_id;
      }
    });

    logger.info('Interviewers list retrieved successfully', { 
      count: Object.keys(interviewersMap).length,
      report_days,
      interviewersMap
    });

    return ResponseHelper.success(res, interviewersMap as any, 'Interviewers list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching interviewers list:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch interviewers list', 500);
  }
};


/**
 * @swagger
 * /api/supervisorlist:
 *   get:
 *     summary: Get supervisors list
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *         description: Report days filter
 *     responses:
 *       200:
 *         description: Supervisors list retrieved successfully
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
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getSupervisorList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { report_days } = req.query;

    // Get AC codes from master_ac table (matching Yii2 logic exactly)
    // Based on MasterAc model: ac_code is array type, has agency_id field
    const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
    const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [4]);
    const acCodes = acCodesResults.map((row: any) => row.ac_code);
    
    logger.info('AC codes found for supervisors', { 
      acCodesCount: acCodes.length,
      sampleAcCodes: acCodes.slice(0, 5),
      agency_id: 4
    });

    // Build query exactly like Yii2 - no report_level filter
    let query = `
      SELECT DISTINCT i.supervisor_id
      FROM interview i
      WHERE i.agency_id = ?
    `;

    const params: any[] = [4]; // Default agency_id

    // Add report days filter if provided (matching Yii2 reportdaysquery)
    if (report_days) {
      query += ' AND i.report_days = ?';
      params.push(report_days);
    }

    // Add AC code filter exactly like Yii2: andWhere(['IN', 'ac_code', $ac_codes])
    if (acCodes.length > 0) {
      const placeholders = acCodes.map(() => '?').join(',');
      query += ` AND i.ac_code IN (${placeholders})`;
      params.push(...acCodes);
    }

    logger.info('Final query for supervisors', { 
      query,
      params: params.slice(0, 5), // Log first 5 params to avoid huge logs
      totalParams: params.length
    });

    // Execute query using the analytics database
    const results = await executeAnalyticsQuery(query, params);

    logger.info('Supervisors query executed', { 
      resultCount: results.length,
      sampleResults: results.slice(0, 3)
    });

    // Convert to key-value mapping like Yii2 ArrayHelper::map
    const supervisorsMap: { [key: string]: string } = {};
    results.forEach((item: any) => {
      if (item.supervisor_id) {
        supervisorsMap[item.supervisor_id] = item.supervisor_id;
      }
    });

    logger.info('Supervisors list retrieved successfully', { 
      count: Object.keys(supervisorsMap).length,
      report_days 
    });

    return ResponseHelper.success(res, supervisorsMap as any, 'Supervisors list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching supervisors list:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch supervisors list', 500);
  }
};
