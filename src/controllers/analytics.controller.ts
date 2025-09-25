import { Response, NextFunction } from 'express';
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

    return ResponseHelper.success(res, overview, 'Dashboard overview retrieved successfully');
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

    return ResponseHelper.success(res, statusBreakdown, 'Status breakdown retrieved successfully');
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

    return ResponseHelper.success(res, acProgress, 'AC progress retrieved successfully');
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

    return ResponseHelper.success(res, pollingStations, 'Polling stations progress retrieved successfully');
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

    return ResponseHelper.success(res, surveyDates, 'Survey dates retrieved successfully');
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

    return ResponseHelper.success(res, sampleStatistics, 'Sample statistics retrieved successfully');
  } catch (error) {
    logger.error('Error fetching sample statistics:', { error, userId: req.user?.id });
    next(error);
  }
};

// ==================== DEMOGRAPHIC ENDPOINTS ====================

/**
 * @swagger
 * /api/progress/demographic/genderwise:
 *   get:
 *     summary: Get gender-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gender-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GenderWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getGenderWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching gender-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        ma.male_min_sample,
        ma.female_min_sample,
        COUNT(CASE WHEN i.gender = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as male_covered,
        COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as female_covered,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name, ma.male_min_sample, ma.female_min_sample
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      male_min_sample: number;
      female_min_sample: number;
      male_covered: number;
      female_covered: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_sample_achieved += row.sample_achieved;
      acc.total_male_quota += row.male_min_sample;
      acc.total_female_quota += row.female_min_sample;
      acc.total_male_covered += row.male_covered;
      acc.total_female_covered += row.female_covered;
      return acc;
    }, {
      total_sample_achieved: 0,
      total_male_quota: 0,
      total_female_quota: 0,
      total_male_covered: 0,
      total_female_covered: 0,
      total_male_balance: 0,
      total_female_balance: 0
    });

    summary.total_male_balance = summary.total_male_quota - summary.total_male_covered;
    summary.total_female_balance = summary.total_female_quota - summary.total_female_covered;

    // Format constituencies data
    const constituencies = results.map(row => ({
      ac_code: row.ac_code,
      ac_name: row.ac_name,
      sample_achieved: row.sample_achieved,
      male: {
        quota: row.male_min_sample,
        covered: row.male_covered,
        balance: row.male_min_sample - row.male_covered
      },
      female: {
        quota: row.female_min_sample,
        covered: row.female_covered,
        balance: row.female_min_sample - row.female_covered
      }
    }));

    const response = {
      summary,
      constituencies
    };

    logger.info('Gender-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: constituencies.length,
      totalSample: summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Gender-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching gender-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/progress/demographic/agewise:
 *   get:
 *     summary: Get age-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Age-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AgeWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getAgeWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching age-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        ma.age_18_24_min_sample,
        ma.age_25_34_min_sample,
        ma.age_35_50_min_sample,
        ma.age_50_above_min_sample,
        COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_18_24_covered,
        COUNT(CASE WHEN i.age BETWEEN 25 AND 34 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_25_34_covered,
        COUNT(CASE WHEN i.age BETWEEN 35 AND 50 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_35_50_covered,
        COUNT(CASE WHEN i.age >= 51 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_50_above_covered,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name, ma.age_18_24_min_sample, ma.age_25_34_min_sample, ma.age_35_50_min_sample, ma.age_50_above_min_sample
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      age_18_24_min_sample: number;
      age_25_34_min_sample: number;
      age_35_50_min_sample: number;
      age_50_above_min_sample: number;
      age_18_24_covered: number;
      age_25_34_covered: number;
      age_35_50_covered: number;
      age_50_above_covered: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_sample_achieved += row.sample_achieved;
      acc.age_groups['18_24'].quota += row.age_18_24_min_sample;
      acc.age_groups['18_24'].covered += row.age_18_24_covered;
      acc.age_groups['25_34'].quota += row.age_25_34_min_sample;
      acc.age_groups['25_34'].covered += row.age_25_34_covered;
      acc.age_groups['35_50'].quota += row.age_35_50_min_sample;
      acc.age_groups['35_50'].covered += row.age_35_50_covered;
      acc.age_groups['50_above'].quota += row.age_50_above_min_sample;
      acc.age_groups['50_above'].covered += row.age_50_above_covered;
      return acc;
    }, {
      total_sample_achieved: 0,
      age_groups: {
        '18_24': { quota: 0, covered: 0, balance: 0 },
        '25_34': { quota: 0, covered: 0, balance: 0 },
        '35_50': { quota: 0, covered: 0, balance: 0 },
        '50_above': { quota: 0, covered: 0, balance: 0 }
      }
    });

    // Calculate balances
    Object.keys(summary.age_groups).forEach(key => {
      const group = summary.age_groups[key as keyof typeof summary.age_groups];
      group.balance = group.quota - group.covered;
    });

    // Format constituencies data
    const constituencies = results.map(row => ({
      ac_code: row.ac_code,
      ac_name: row.ac_name,
      sample_achieved: row.sample_achieved,
      age_groups: {
        '18_24': {
          quota: row.age_18_24_min_sample,
          covered: row.age_18_24_covered,
          balance: row.age_18_24_min_sample - row.age_18_24_covered
        },
        '25_34': {
          quota: row.age_25_34_min_sample,
          covered: row.age_25_34_covered,
          balance: row.age_25_34_min_sample - row.age_25_34_covered
        },
        '35_50': {
          quota: row.age_35_50_min_sample,
          covered: row.age_35_50_covered,
          balance: row.age_35_50_min_sample - row.age_35_50_covered
        },
        '50_above': {
          quota: row.age_50_above_min_sample,
          covered: row.age_50_above_covered,
          balance: row.age_50_above_min_sample - row.age_50_above_covered
        }
      }
    }));

    const response = {
      summary,
      constituencies
    };

    logger.info('Age-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: constituencies.length,
      totalSample: summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Age-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching age-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};


/**
 * @swagger
 * /api/progress/demographic/religionwise:
 *   get:
 *     summary: Get religion-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Religion-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReligionWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getReligionWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching religion-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        ma.hindu,
        ma.muslim,
        ma.christian,
        (ma.religion_others + ma.religion_not_stated + ma.sikh + ma.buddhist + ma.jain) as others,
        COUNT(CASE WHEN i.religion = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as hindu_sample,
        COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as muslim_sample,
        COUNT(CASE WHEN i.religion = 3 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as christian_sample,
        COUNT(CASE WHEN i.religion >= 4 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as others_sample,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name, ma.hindu, ma.muslim, ma.christian, ma.religion_others, ma.religion_not_stated, ma.sikh, ma.buddhist, ma.jain
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      hindu: number;
      muslim: number;
      christian: number;
      others: number;
      hindu_sample: number;
      muslim_sample: number;
      christian_sample: number;
      others_sample: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_sample_achieved += row.sample_achieved;
      acc.religion_groups.hindu.population += row.hindu;
      acc.religion_groups.hindu.sample += row.hindu_sample;
      acc.religion_groups.muslim.population += row.muslim;
      acc.religion_groups.muslim.sample += row.muslim_sample;
      acc.religion_groups.christian.population += row.christian;
      acc.religion_groups.christian.sample += row.christian_sample;
      acc.religion_groups.others.population += row.others;
      acc.religion_groups.others.sample += row.others_sample;
      return acc;
    }, {
      total_sample_achieved: 0,
      religion_groups: {
        hindu: { population: 0, sample: 0, difference: 0 },
        muslim: { population: 0, sample: 0, difference: 0 },
        christian: { population: 0, sample: 0, difference: 0 },
        others: { population: 0, sample: 0, difference: 0 }
      }
    });

    // Calculate differences (population vs sample percentages)
    const totalPopulation = Object.values(summary.religion_groups).reduce((sum, group) => sum + group.population, 0);
    const totalSample = Object.values(summary.religion_groups).reduce((sum, group) => sum + group.sample, 0);

    Object.keys(summary.religion_groups).forEach(key => {
      const group = summary.religion_groups[key as keyof typeof summary.religion_groups];
      if (totalPopulation > 0) {
        group.population = (group.population / totalPopulation) * 100;
      }
      if (totalSample > 0) {
        group.sample = (group.sample / totalSample) * 100;
      }
      group.difference = group.population - group.sample;
    });

    // Format constituencies data
    const constituencies = results.map(row => {
      const totalConstituencySample = row.hindu_sample + row.muslim_sample + row.christian_sample + row.others_sample;
      const totalConstituencyPopulation = row.hindu + row.muslim + row.christian + row.others;

      return {
        ac_code: row.ac_code,
        ac_name: row.ac_name,
        sample_achieved: row.sample_achieved,
        hindu: {
          population: totalConstituencyPopulation > 0 ? (row.hindu / totalConstituencyPopulation) * 100 : 0,
          sample_percentage: totalConstituencySample > 0 ? (row.hindu_sample / totalConstituencySample) * 100 : 0,
          difference: 0
        },
        muslim: {
          population: totalConstituencyPopulation > 0 ? (row.muslim / totalConstituencyPopulation) * 100 : 0,
          sample_percentage: totalConstituencySample > 0 ? (row.muslim_sample / totalConstituencySample) * 100 : 0,
          difference: 0
        },
        christian: {
          population: totalConstituencyPopulation > 0 ? (row.christian / totalConstituencyPopulation) * 100 : 0,
          sample_percentage: totalConstituencySample > 0 ? (row.christian_sample / totalConstituencySample) * 100 : 0,
          difference: 0
        },
        others: {
          population: totalConstituencyPopulation > 0 ? (row.others / totalConstituencyPopulation) * 100 : 0,
          sample_percentage: totalConstituencySample > 0 ? (row.others_sample / totalConstituencySample) * 100 : 0,
          difference: 0
        }
      };
    });

    // Calculate differences for constituencies
    constituencies.forEach(constituency => {
      constituency.hindu.difference = constituency.hindu.population - constituency.hindu.sample_percentage;
      constituency.muslim.difference = constituency.muslim.population - constituency.muslim.sample_percentage;
      constituency.christian.difference = constituency.christian.population - constituency.christian.sample_percentage;
      constituency.others.difference = constituency.others.population - constituency.others.sample_percentage;
    });

    const response = {
      summary,
      constituencies
    };

    logger.info('Religion-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: constituencies.length,
      totalSample: summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Religion-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching religion-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/progress/demographic/socialcategorywise:
 *   get:
 *     summary: Get social category-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Social category-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SocialCategoryWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSocialCategoryWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching social category-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        ma.sc,
        ma.st,
        ma.general_obc,
        COUNT(CASE WHEN i.social_category BETWEEN 1 AND 1000 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sc_sample,
        COUNT(CASE WHEN i.social_category BETWEEN 1001 AND 1200 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as st_sample,
        COUNT(CASE WHEN i.social_category BETWEEN 2001 AND 2200 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as general_obc_sample,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name, ma.sc, ma.st, ma.general_obc
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      sc: number;
      st: number;
      general_obc: number;
      sc_sample: number;
      st_sample: number;
      general_obc_sample: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_sample_achieved += row.sample_achieved;
      acc.social_categories.sc.population += row.sc;
      acc.social_categories.sc.sample += row.sc_sample;
      acc.social_categories.st.population += row.st;
      acc.social_categories.st.sample += row.st_sample;
      acc.social_categories.general_obc.population += row.general_obc;
      acc.social_categories.general_obc.sample += row.general_obc_sample;
      return acc;
    }, {
      total_sample_achieved: 0,
      social_categories: {
        sc: { population: 0, sample: 0, difference: 0 },
        st: { population: 0, sample: 0, difference: 0 },
        general_obc: { population: 0, sample: 0, difference: 0 }
      }
    });

    // Calculate differences (population vs sample percentages)
    const totalPopulation = Object.values(summary.social_categories).reduce((sum, group) => sum + group.population, 0);
    const totalSample = Object.values(summary.social_categories).reduce((sum, group) => sum + group.sample, 0);

    Object.keys(summary.social_categories).forEach(key => {
      const group = summary.social_categories[key as keyof typeof summary.social_categories];
      if (totalPopulation > 0) {
        group.population = (group.population / totalPopulation) * 100;
      }
      if (totalSample > 0) {
        group.sample = (group.sample / totalSample) * 100;
      }
      group.difference = group.population - group.sample;
    });

    // Format constituencies data
    const constituencies = results.map(row => {
      const totalConstituencySample = row.sc_sample + row.st_sample + row.general_obc_sample;
      const totalConstituencyPopulation = row.sc + row.st + row.general_obc;

      return {
        ac_code: row.ac_code,
        ac_name: row.ac_name,
        sample_achieved: row.sample_achieved,
        social_categories: {
          sc: {
            population: totalConstituencyPopulation > 0 ? (row.sc / totalConstituencyPopulation) * 100 : 0,
            sample_percentage: totalConstituencySample > 0 ? (row.sc_sample / totalConstituencySample) * 100 : 0,
            difference: 0
          },
          st: {
            population: totalConstituencyPopulation > 0 ? (row.st / totalConstituencyPopulation) * 100 : 0,
            sample_percentage: totalConstituencySample > 0 ? (row.st_sample / totalConstituencySample) * 100 : 0,
            difference: 0
          },
          general_obc: {
            population: totalConstituencyPopulation > 0 ? (row.general_obc / totalConstituencyPopulation) * 100 : 0,
            sample_percentage: totalConstituencySample > 0 ? (row.general_obc_sample / totalConstituencySample) * 100 : 0,
            difference: 0
          }
        }
      };
    });

    // Calculate differences for constituencies
    constituencies.forEach(constituency => {
      constituency.social_categories.sc.difference = constituency.social_categories.sc.population - constituency.social_categories.sc.sample_percentage;
      constituency.social_categories.st.difference = constituency.social_categories.st.population - constituency.social_categories.st.sample_percentage;
      constituency.social_categories.general_obc.difference = constituency.social_categories.general_obc.population - constituency.social_categories.general_obc.sample_percentage;
    });

    const response = {
      summary,
      constituencies
    };

    logger.info('Social category-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: constituencies.length,
      totalSample: summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Social category-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching social category-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/progress/demographic/castewise:
 *   get:
 *     summary: Get caste-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Caste-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CasteWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getCasteWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching caste-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        mac.caste_name,
        mac.caste_code,
        mac.minsample,
        mac.rank,
        COUNT(CASE WHEN i.caste = mac.caste_code AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as caste_covered,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
      FROM master_ac ma
      LEFT JOIN master_ac_caste mac ON ma.ac_code = mac.ac_code
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name, mac.caste_name, mac.caste_code, mac.minsample, mac.rank
      ORDER BY ma.ac_code, mac.rank
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      caste_name: string;
      caste_code: number;
      minsample: number;
      rank: number;
      caste_covered: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = {
      total_sample_achieved: results.reduce((sum, row) => sum + row.sample_achieved, 0),
      total_castes: new Set(results.map(row => row.caste_code)).size
    };

    // Group by constituency
    const constituenciesMap = new Map<number, {
      ac_code: number;
      ac_name: string;
      sample_achieved: number;
      castes: Array<{
        caste_name: string;
        caste_code: number;
        quota: number;
        covered: number;
        balance: number;
        rank: number;
      }>;
    }>();

    results.forEach(row => {
      if (!constituenciesMap.has(row.ac_code)) {
        constituenciesMap.set(row.ac_code, {
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          sample_achieved: row.sample_achieved,
          castes: []
        });
      }

      const constituency = constituenciesMap.get(row.ac_code)!;
      constituency.castes.push({
        caste_name: row.caste_name,
        caste_code: row.caste_code,
        quota: row.minsample,
        covered: row.caste_covered,
        balance: row.minsample - row.caste_covered,
        rank: row.rank
      });
    });

    const constituencies = Array.from(constituenciesMap.values());

    const response = {
      summary,
      constituencies
    };

    logger.info('Caste-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: constituencies.length,
      totalSample: summary.total_sample_achieved,
      totalCastes: summary.total_castes
    });

    return ResponseHelper.success(res, response, 'Caste-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching caste-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

// ==================== PROGRESS REPORT ENDPOINTS ====================

/**
 * Helper function to build date filter based on report_days parameter
 * Uses interview_date field as specified in the API documentation
 */
const buildDateFilter = (reportDays: string): string => {
  switch (reportDays) {
    case 'today':
      return `interview_date = CURDATE()`;
    case 'yesterday':
      return `interview_date = DATE_SUB(CURDATE(), INTERVAL 1 DAY)`;
    case 'l3':
      return `interview_date >= DATE_SUB(CURDATE(), INTERVAL 3 DAY)`;
    case 'l7':
      return `interview_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`;
    case 'l15':
      return `interview_date >= DATE_SUB(CURDATE(), INTERVAL 15 DAY)`;
    case 'currentmonth':
      return `interview_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01')`;
    case 'custom':
      return '1=1'; // Custom date handling would need additional parameters
    case 'all':
    default:
      return '1=1';
  }
};

/**
 * @swagger
 * /api/progress:
 *   get:
 *     summary: Get progress report data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_days
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, l3, l7, l15, currentmonth, custom]
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [progress, quality]
 *       - in: query
 *         name: level
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ac, pc, polingstation, interviewer]
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: string
 *         description: Required for polingstation and interviewer levels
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
    const { report_days, type, level, ac_code } = req.query;
    
    // Type assertion to fix TypeScript inference
    const levelType = level as 'ac' | 'pc' | 'polingstation' | 'interviewer';
    
    logger.info('Fetching progress report', { 
      userId: req.user?.id, 
      report_days, 
      type, 
      level, 
      ac_code 
    });

    // Validate required parameters
    if (!report_days || !type || !level) {
      return ResponseHelper.error(res, 'Missing required parameters: report_days, type, level', 400);
    }

    // Validate ac_code for specific levels
    if ((levelType === 'polingstation' || levelType === 'interviewer') && !ac_code) {
      return ResponseHelper.error(res, 'ac_code is required for polingstation and interviewer levels', 400);
    }

    const dateFilter = buildDateFilter(report_days as string);

    let query: string;
    let results: any[];

    // Build query based on level and type
    if (levelType === 'ac') {
      if (type === 'progress') {
        query = `
          SELECT 
            ac_code, 
            ac_name,
            district_name,
            pc_name,
            sc,
            muslim,
            COALESCE((SELECT ac_sample FROM survey_setting WHERE id = 1), 300) as target_sample,
            (SELECT count(DISTINCT(interviewer_id)) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as interviewer,
            (SELECT count(DISTINCT(concat(ac_code, ps_code))) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as pscovered,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 25) as invalid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 30) as interview_gps_pending,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 40) as interview_gps_completed,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 50) as interview_in_qc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 70) as interview_in_reqc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 80) as interview_in_reqc_complete,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 60) as interview_in_qc_complete,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 10) as valid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 and status_reason_reject IN (26,27)) as interview_gps_reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 and status_reason_reject IN (21,22,50,24)) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and gender = 2 and status IN (10,50,30,40,60,70,80)) as interview_female,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10,50,30,40,60,70,80)) as valid_with_qc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10,50,30,40,60,70,80) and (mobile_no='' OR mobile_no IS NULL)) as without_phone,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10,50,30,40,60,70,80) and social_category BETWEEN 1 AND 100) as sc_category,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10,50,30,40,60,70,80) and social_category BETWEEN 101 AND 200) as muslim_category,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10,50,30,40,60,70,80) and age between 18 and 24) as age_18_24,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10,50,30,40,60,70,80) and age >=50) as age_50_above
          FROM master_ac as record_table
          WHERE ac_code != 0
          ORDER BY ac_code
        `;
      } else {
        // Quality report for AC level
        query = `
          SELECT 
            ac_code, 
            ac_name,
            pc_name,
            200 as target_sample,
            (SELECT count(DISTINCT(interviewer_id)) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as interviewer,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as without_phone_per,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (60, 70)) as assign_to_audioqc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (60, 70)) as under_qc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 25) as failed,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 21) as reject_short,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 22) as reject_duplicatephone,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject IN (26, 27)) as reject_qc_audio,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 26) as reject_qc_audio_1,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 27) as reject_qc_audio_2,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 28) as reject_qc_audio_3,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 29) as reject_qc_audio_6,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 30) as reject_qc_audio_4,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject = 31) as reject_qc_audio_5,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20 AND status_reason_reject IN (31, 32, 33, 34, 35)) as reject_rta
          FROM master_ac as record_table
          WHERE ac_code != 0
          ORDER BY ac_code
        `;
      }
    } else if (levelType === 'pc') {
      if (type === 'progress') {
        query = `
          SELECT 
            pc_code, 
            pc_name,
            300 as target_sample,
            (SELECT count(DISTINCT(interviewer_id)) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as interviewer,
            (SELECT count(DISTINCT(concat(ac_code, ps_code))) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as pscovered,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status IN (20, 25)) as invalid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 25) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status IN (30)) as interview_gps_pending,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status IN (60, 70)) as under_qc,
            (SELECT ROUND((count(CASE WHEN gender = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as female_per,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as without_phone_per,
            (SELECT ROUND((count(CASE WHEN social_category BETWEEN 1 AND 1000 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as sc_category_per,
            (SELECT ROUND((count(CASE WHEN religion = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as muslim_category_per,
            (SELECT ROUND((count(CASE WHEN age BETWEEN 18 AND 24 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as age_18_24_per,
            (SELECT ROUND((count(CASE WHEN age >= 51 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as age_50_above_per
          FROM master_pc as record_table
          WHERE pc_code != 0
          ORDER BY pc_code
        `;
      } else {
        // Quality report for PC level
        query = `
          SELECT 
            pc_code, 
            pc_name,
            300 as target_sample,
            (SELECT count(DISTINCT(interviewer_id)) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as interviewer,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code) as valid_without_phone_per,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status IN (60, 70)) as assign_to_audioqc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status IN (60, 70)) as under_qc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 25) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 20 AND status_reason_reject = 21) as reject_short,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 20 AND status_reason_reject = 22) as reject_duplicatephone,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 20 AND status_reason_reject IN (26, 27)) as reject_qc_audio,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and pc_code = record_table.pc_code and status = 20 AND status_reason_reject IN (31, 32, 33, 34, 35)) as reject_rta
          FROM master_pc as record_table
          WHERE pc_code != 0
          ORDER BY pc_code
        `;
      }
    } else if (levelType === 'polingstation') {
      if (type === 'progress') {
        query = `
          SELECT 
            ps_code,
            ps_name,
            ac_name,
            ac_code,
            13 as target_sample,
            (SELECT count(DISTINCT(interviewer_id)) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as interviewer,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status IN (20, 25)) as invalid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 25) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status IN (30)) as interview_gps_pending,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status IN (60, 70)) as under_qc,
            (SELECT ROUND((count(CASE WHEN gender = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as female_per,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as without_phone_per,
            (SELECT ROUND((count(CASE WHEN social_category BETWEEN 1 AND 1000 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as sc_category_per,
            (SELECT ROUND((count(CASE WHEN religion = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as muslim_category_per,
            (SELECT ROUND((count(CASE WHEN age BETWEEN 18 AND 24 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as age_18_24_per,
            (SELECT ROUND((count(CASE WHEN age >= 51 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as age_50_above_per
          FROM master_polling_station as record_table
          WHERE ac_code = ${ac_code}
          ORDER BY ps_code
        `;
      } else {
        // Quality report for polling station level
        query = `
          SELECT 
            ps_code,
            ps_name,
            ac_name,
            ac_code,
            13 as target_sample,
            (SELECT count(DISTINCT(interviewer_id)) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as interviewer,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code) as valid_without_phone_per,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status IN (60, 70)) as assign_to_audioqc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status IN (60, 70)) as under_qc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 25) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 20 AND status_reason_reject = 21) as reject_short,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 20 AND status_reason_reject = 22) as reject_duplicatephone,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 20 AND status_reason_reject IN (26, 27)) as reject_qc_audio,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and ps_code = record_table.ps_code and status = 20 AND status_reason_reject IN (31, 32, 33, 34, 35)) as reject_rta
          FROM master_polling_station as record_table
          WHERE ac_code = ${ac_code}
          ORDER BY ps_code
        `;
      }
    } else if (levelType === 'interviewer') {
      if (type === 'progress') {
        query = `
          SELECT 
            interviewer_id,
            1 as no_of_ac,
            (SELECT count(DISTINCT(concat(ac_code, ps_code))) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as pscovered,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (20, 25)) as invalid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 25) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (30)) as interview_gps_pending,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (60, 70)) as under_qc,
            (SELECT ROUND((count(CASE WHEN gender = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as female_per,
            (SELECT DATEDIFF(CURDATE(), MIN(DATE(created_at))) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as no_of_day,
            (SELECT count(CASE WHEN audio_file IS NULL OR audio_file = '' THEN 1 END) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as without_audio,
            (SELECT ROUND(count(server_id) / DATEDIFF(CURDATE(), MIN(DATE(created_at))), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as average_per_day,
            (SELECT MIN(DAY(created_at)) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as min_achivement,
            (SELECT MAX(DAY(created_at)) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as max_achivement,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as without_phone_per,
            (SELECT ROUND((count(CASE WHEN social_category BETWEEN 1 AND 1000 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as sc_category_per,
            (SELECT ROUND((count(CASE WHEN religion = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as muslim_category_per,
            (SELECT ROUND((count(CASE WHEN age BETWEEN 18 AND 24 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as age_18_24_per,
            (SELECT ROUND((count(CASE WHEN age >= 51 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as age_50_above_per,
            (SELECT ROUND((count(CASE WHEN status = 25 THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as rejection_per
          FROM (SELECT DISTINCT interviewer_id FROM interview WHERE ${dateFilter} and ac_code = ${ac_code}) as record_table
          ORDER BY interviewer_id
        `;
      } else {
        // Quality report for interviewer level
        query = `
          SELECT 
            interviewer_id,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as valid_without_phone_per,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (60, 70)) as assign_to_audioqc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (60, 70)) as under_qc,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 25) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 21) as reject_short,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 22) as reject_duplicatephone,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject IN (26, 27)) as reject_qc_audio,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 26) as reject_qc_audio_1,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 27) as reject_qc_audio_2,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 28) as reject_qc_audio_3,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 29) as reject_qc_audio_6,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 30) as reject_qc_audio_4,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject = 31) as reject_qc_audio_5,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status = 20 AND status_reason_reject IN (31, 32, 33, 34, 35)) as reject_rta,
            (SELECT ROUND((count(CASE WHEN status = 25 THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as rejection_per
          FROM (SELECT DISTINCT interviewer_id FROM interview WHERE ${dateFilter} and ac_code = ${ac_code}) as record_table
          ORDER BY interviewer_id
        `;
      }
    } else {
      return ResponseHelper.error(res, 'Invalid level parameter', 400);
    }

    results = await executeAnalyticsQuery(query);

    // Format response based on type and level
    let responseData: any;
    
    if (type === 'progress') {
      // For progress reports, return data array directly
      responseData = results.map((row, index) => {
        if (levelType === 'ac') {
          // Calculate derived fields
          const count_after_termination_and_rejection = row.total_interview - (row.invalid + row.reject_auto);
          const failed = row.reject - row.reject_auto;
          const under_qc = row.interview_in_qc + row.interview_in_qc_complete + row.interview_in_reqc + row.interview_in_reqc_complete;
          const total_with_qc = row.interview_gps_pending + row.interview_gps_completed + row.valid + row.interview_in_qc + row.interview_in_reqc + row.interview_in_reqc_complete + row.interview_in_qc_complete;
          const female_per = total_with_qc > 0 ? Math.round((row.interview_female * 100 / total_with_qc) * 10) / 10 : 0;
          const without_phone_per = row.total_interview > 0 ? Math.round((row.without_phone * 100 / row.total_interview) * 10) / 10 : 0;
          const sc_category_per = row.valid_with_qc > 0 ? Math.round((row.sc_category * 100 / row.valid_with_qc) * 10) / 10 : 0;
          const muslim_category_per = row.valid_with_qc > 0 ? Math.round((row.muslim_category * 100 / row.valid_with_qc) * 10) / 10 : 0;
          const age_18_24_per = row.valid_with_qc > 0 ? Math.round((row.age_18_24 * 100 / row.valid_with_qc) * 10) / 10 : 0;
          const age_50_above_per = row.valid_with_qc > 0 ? Math.round((row.age_50_above * 100 / row.valid_with_qc) * 10) / 10 : 0;
          
          return {
            ac_code: row.ac_code.toString(),
            ac_name: row.ac_name,
            pc_name: row.pc_name,
            target_sample: row.target_sample,
            interviewer: row.interviewer,
            pscovered: row.pscovered,
            total_interview: row.total_interview,
            invalid: row.invalid,
            reject_auto: row.reject_auto,
            count_after_termination_and_rejection,
            interview_gps_pending: row.interview_gps_pending || 0,
            interview_gps_reject: row.interview_gps_reject || 0,
            valid: row.valid,
            failed,
            under_qc,
            female_per,
            without_phone_per,
            sc: row.sc,
            sc_category_per,
            muslim: row.muslim,
            muslim_category_per,
            age_18_24_per,
            age_50_above_per
          };
        } else if (levelType === 'pc') {
          return {
            sr_no: index + 1,
            pc_code: row.pc_code.toString(),
            pc_name: row.pc_name,
            target_sample: row.target_sample,
            interviewer: row.interviewer,
            pscovered: row.pscovered,
            total_interview: row.total_interview,
            invalid: row.invalid,
            reject_auto: row.reject_auto,
            counts_after_invalid_and_auto_reject: row.counts_after_invalid_and_auto_reject,
            valid: row.valid,
            reject: row.reject,
            under_qc: row.under_qc,
            female_per: row.female_per,
            without_phone_per: row.without_phone_per,
            sc_category_per: row.sc_category_per,
            muslim_category_per: row.muslim_category_per,
            age_18_24_per: row.age_18_24_per,
            age_50_above_per: row.age_50_above_per
          };
        } else if (levelType === 'polingstation') {
          return {
            sr_no: index + 1,
            polling_station_name: row.polling_station_name,
            polling_station_no: row.polling_station_no,
            ac_name: row.ac_name,
            ac_code: row.ac_code.toString(),
            target_sample: row.target_sample,
            interviewer: row.interviewer,
            total_interview: row.total_interview,
            invalid: row.invalid,
            reject_auto: row.reject_auto,
            counts_after_invalid_and_auto_reject: row.counts_after_invalid_and_auto_reject,
            valid: row.valid,
            reject: row.reject,
            under_qc: row.under_qc,
            female_per: row.female_per,
            without_phone_per: row.without_phone_per,
            sc_category_per: row.sc_category_per,
            muslim_category_per: row.muslim_category_per,
            age_18_24_per: row.age_18_24_per,
            age_50_above_per: row.age_50_above_per
          };
        } else if (levelType === 'interviewer') {
          return {
            sr_no: index + 1,
            interviewer_id: row.interviewer_id.toString(),
            no_of_ac: row.no_of_ac,
            pscovered: row.pscovered,
            total_interview: row.total_interview,
            invalid: row.invalid,
            reject_auto: row.reject_auto,
            counts_after_invalid_and_auto_reject: row.counts_after_invalid_and_auto_reject,
            valid: row.valid,
            reject: row.reject,
            under_qc: row.under_qc,
            female_per: row.female_per,
            no_of_day: row.no_of_day,
            without_audio: row.without_audio,
            average_per_day: row.average_per_day,
            min_achivement: row.min_achivement,
            max_achivement: row.max_achivement,
            without_phone_per: row.without_phone_per,
            sc_category_per: row.sc_category_per,
            muslim_category_per: row.muslim_category_per,
            age_18_24_per: row.age_18_24_per,
            age_50_above_per: row.age_50_above_per,
            rejection_per: row.rejection_per
          };
        }
      });
    } else {
      // Quality report response
      const audioQCOptions_auto = {
        "1": "Survey Conversation can be heard",
        "2": "No Conversation",
        "3": "Irrelevant Conversation",
        "6": "Interviewer acting as respondent",
        "4": "Can hear the interviewer more than the respondent",
        "5": "The interviewer is asking questions mechanically"
      };
      
      const data = results.map((row, index) => {
        if (levelType === 'ac') {
          return {
            ac_code: row.ac_code.toString(),
            ac_name: row.ac_name,
            pc_name: row.pc_name,
            target_sample: row.target_sample,
            interviewer: row.interviewer,
            total_interview: row.total_interview,
            valid: row.valid,
            without_phone_per: row.without_phone_per,
            assign_to_audioqc: row.assign_to_audioqc,
            under_qc: row.under_qc,
            failed: row.failed,
            reject_auto: row.reject_auto,
            reject_short: row.reject_short,
            reject_duplicatephone: row.reject_duplicatephone,
            reject_qc_audio: row.reject_qc_audio,
            reject_qc_audio_1: row.reject_qc_audio_1,
            reject_qc_audio_2: row.reject_qc_audio_2,
            reject_qc_audio_3: row.reject_qc_audio_3,
            reject_qc_audio_6: row.reject_qc_audio_6,
            reject_qc_audio_4: row.reject_qc_audio_4,
            reject_qc_audio_5: row.reject_qc_audio_5,
            reject_rta: row.reject_rta
          };
        } else if (levelType === 'pc') {
          return {
            sr_no: index + 1,
            pc_code: row.pc_code.toString(),
            pc_name: row.pc_name,
            target_sample: row.target_sample,
            interviewer: row.interviewer,
            total_interview: row.total_interview,
            valid: row.valid,
            valid_without_phone_per: row.valid_without_phone_per,
            assign_to_audioqc: row.assign_to_audioqc,
            under_qc: row.under_qc,
            reject: row.reject,
            reject_auto: row.reject_auto,
            reject_short: row.reject_short,
            reject_duplicatephone: row.reject_duplicatephone,
            reject_qc_audio: row.reject_qc_audio,
            reject_rta: row.reject_rta
          };
        } else if (levelType === 'polingstation') {
          return {
            sr_no: index + 1,
            polling_station_name: `${row.ps_code}. ${row.ps_name} (${row.ac_code}_${row.ps_code})`,
            polling_station_no: `${row.ac_code}_${row.ps_code}`,
            ac_name: `${row.ac_name} (${row.ac_code})`,
            ac_code: row.ac_code.toString(),
            target_sample: row.target_sample,
            interviewer: row.interviewer,
            total_interview: row.total_interview,
            valid: row.valid,
            valid_without_phone_per: row.valid_without_phone_per,
            assign_to_audioqc: row.assign_to_audioqc,
            under_qc: row.under_qc,
            reject: row.reject,
            reject_auto: row.reject_auto,
            reject_short: row.reject_short,
            reject_duplicatephone: row.reject_duplicatephone,
            reject_qc_audio: row.reject_qc_audio,
            reject_rta: row.reject_rta
          };
        } else if (levelType === 'interviewer') {
          return {
            sr_no: index + 1,
            interviewer_id: row.interviewer_id.toString(),
            total_interview: row.total_interview,
            valid: row.valid,
            valid_without_phone_per: row.valid_without_phone_per,
            assign_to_audioqc: row.assign_to_audioqc,
            under_qc: row.under_qc,
            reject: row.reject,
            reject_auto: row.reject_auto,
            reject_short: row.reject_short,
            reject_duplicatephone: row.reject_duplicatephone,
            reject_qc_audio: row.reject_qc_audio,
            reject_qc_audio_1: row.reject_qc_audio_1,
            reject_qc_audio_2: row.reject_qc_audio_2,
            reject_qc_audio_3: row.reject_qc_audio_3,
            reject_qc_audio_6: row.reject_qc_audio_6,
            reject_qc_audio_4: row.reject_qc_audio_4,
            reject_qc_audio_5: row.reject_qc_audio_5,
            reject_rta: row.reject_rta,
            rejection_per: row.rejection_per
          };
        }
      });
      
      responseData = {
        audioQCOptions_auto,
        data
      };
    }

    logger.info('Progress report retrieved successfully', { 
      userId: req.user?.id,
      totalRecords: results.length,
      reportType: type,
      reportLevel: level
    });

    // Return data array directly for progress reports, wrapped object for quality reports
    if (type === 'progress') {
      return res.json(responseData);
    } else {
      return ResponseHelper.success(res, responseData, 'Progress report retrieved successfully');
    }
  } catch (error) {
    logger.error('Error fetching progress report:', { error, userId: req.user?.id });
    next(error);
  }
};

// ==================== PC DEMOGRAPHIC ENDPOINTS ====================

/**
 * @swagger
 * /api/demographicpc/genderwise:
 *   get:
 *     summary: Get PC-level gender-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [PC Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gender-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PCGenderWiseDemographic'
 *       500:
 *         description: Server error
 */
export const getPCGenderWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PC gender-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        pc_code,
        pc_name,
        male_min_sample,
        female_min_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND gender = 1 AND status IN (10,30,40,50,60,70,80)) as male_covered,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND gender = 2 AND status IN (10,30,40,50,60,70,80)) as female_covered,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND status IN (10,30,40,50,60,70,80)) as sample_achieved
      FROM master_pc as record_table
      WHERE pc_code != 0
      ORDER BY pc_code
    `;

    const results = await executeAnalyticsQuery<{
      pc_code: number;
      pc_name: string;
      male_min_sample: number;
      female_min_sample: number;
      male_covered: number;
      female_covered: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = {
      total_sample_achieved: results.reduce((sum, row) => sum + row.sample_achieved, 0),
      total_male_quota: results.reduce((sum, row) => sum + row.male_min_sample, 0),
      total_male_covered: results.reduce((sum, row) => sum + row.male_covered, 0),
      total_male_balance: results.reduce((sum, row) => sum + (row.male_min_sample - row.male_covered), 0),
      total_female_quota: results.reduce((sum, row) => sum + row.female_min_sample, 0),
      total_female_covered: results.reduce((sum, row) => sum + row.female_covered, 0),
      total_female_balance: results.reduce((sum, row) => sum + (row.female_min_sample - row.female_covered), 0)
    };

    const constituencies = results.map(row => ({
      pc_name: row.pc_name,
      pc_code: row.pc_code,
      sample_achieved: row.sample_achieved,
      male: {
        quota: row.male_min_sample,
        covered: row.male_covered,
        balance: row.male_min_sample - row.male_covered
      },
      female: {
        quota: row.female_min_sample,
        covered: row.female_covered,
        balance: row.female_min_sample - row.female_covered
      }
    }));

    const responseData = {
      constituencies,
      summary,
      metadata: {
        generated_at: new Date().toISOString(),
        total_constituencies: results.length,
        report_type: "genderwise"
      }
    };

    logger.info('PC gender-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length
    });

    return ResponseHelper.success(res, responseData, 'PC gender-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PC gender-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographicpc/agewise:
 *   get:
 *     summary: Get PC-level age-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [PC Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Age-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PCAgeWiseDemographic'
 *       500:
 *         description: Server error
 */
export const getPCAgeWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PC age-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        pc_code,
        pc_name,
        age_18_24_min_sample,
        age_25_34_min_sample,
        age_35_50_min_sample,
        age_50_above_min_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND age BETWEEN 18 AND 24 AND status IN (10,30,40,50,60,70,80)) as age_18_24_covered,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND age BETWEEN 25 AND 34 AND status IN (10,30,40,50,60,70,80)) as age_25_34_covered,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND age BETWEEN 35 AND 50 AND status IN (10,30,40,50,60,70,80)) as age_35_50_covered,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND age >= 51 AND status IN (10,30,40,50,60,70,80)) as age_50_above_covered,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND status IN (10,30,40,50,60,70,80)) as sample_achieved
      FROM master_pc as record_table
      WHERE pc_code != 0
      ORDER BY pc_code
    `;

    const results = await executeAnalyticsQuery<{
      pc_code: number;
      pc_name: string;
      age_18_24_min_sample: number;
      age_25_34_min_sample: number;
      age_35_50_min_sample: number;
      age_50_above_min_sample: number;
      age_18_24_covered: number;
      age_25_34_covered: number;
      age_35_50_covered: number;
      age_50_above_covered: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = {
      total_sample_achieved: results.reduce((sum, row) => sum + row.sample_achieved, 0),
      total_18_24_min_sample: results.reduce((sum, row) => sum + row.age_18_24_min_sample, 0),
      total_18_24_achieved_sample: results.reduce((sum, row) => sum + row.age_18_24_covered, 0),
      total_18_24_balance: results.reduce((sum, row) => sum + (row.age_18_24_min_sample - row.age_18_24_covered), 0),
      total_25_34_min_sample: results.reduce((sum, row) => sum + row.age_25_34_min_sample, 0),
      total_25_34_achieved_sample: results.reduce((sum, row) => sum + row.age_25_34_covered, 0),
      total_25_34_balance: results.reduce((sum, row) => sum + (row.age_25_34_min_sample - row.age_25_34_covered), 0),
      total_35_50_min_sample: results.reduce((sum, row) => sum + row.age_35_50_min_sample, 0),
      total_35_50_achieved_sample: results.reduce((sum, row) => sum + row.age_35_50_covered, 0),
      total_35_50_balance: results.reduce((sum, row) => sum + (row.age_35_50_min_sample - row.age_35_50_covered), 0),
      total_50_above_min_sample: results.reduce((sum, row) => sum + row.age_50_above_min_sample, 0),
      total_50_above_achieved_sample: results.reduce((sum, row) => sum + row.age_50_above_covered, 0),
      total_50_above_balance: results.reduce((sum, row) => sum + (row.age_50_above_min_sample - row.age_50_above_covered), 0)
    };

    const constituencies = results.map(row => ({
      pc_name: row.pc_name,
      pc_code: row.pc_code,
      sample_achieved: row.sample_achieved,
      age_groups: {
        "18_24": {
          min_sample: row.age_18_24_min_sample,
          achieved_sample: row.age_18_24_covered,
          balance: row.age_18_24_min_sample - row.age_18_24_covered
        },
        "25_34": {
          min_sample: row.age_25_34_min_sample,
          achieved_sample: row.age_25_34_covered,
          balance: row.age_25_34_min_sample - row.age_25_34_covered
        },
        "35_50": {
          min_sample: row.age_35_50_min_sample,
          achieved_sample: row.age_35_50_covered,
          balance: row.age_35_50_min_sample - row.age_35_50_covered
        },
        "50_above": {
          min_sample: row.age_50_above_min_sample,
          achieved_sample: row.age_50_above_covered,
          balance: row.age_50_above_min_sample - row.age_50_above_covered
        }
      }
    }));

    const responseData = {
      constituencies,
      summary,
      metadata: {
        generated_at: new Date().toISOString(),
        total_constituencies: results.length,
        report_type: "agewise"
      }
    };

    logger.info('PC age-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length
    });

    return ResponseHelper.success(res, responseData, 'PC age-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PC age-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographicpc/localitywise:
 *   get:
 *     summary: Get PC-level locality-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [PC Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Locality-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PCLocalityWiseDemographic'
 *       500:
 *         description: Server error
 */
export const getPCLocalityWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PC locality-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        pc_code,
        pc_name,
        urban,
        rural,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND locality_type = 1 AND status IN (10,30,40,50,60,70,80)) as urban_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND locality_type = 2 AND status IN (10,30,40,50,60,70,80)) as rural_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND status IN (10,30,40,50,60,70,80)) as sample_achieved
      FROM master_pc as record_table
      WHERE pc_code != 0
      ORDER BY pc_code
    `;

    const results = await executeAnalyticsQuery<{
      pc_code: number;
      pc_name: string;
      urban: number;
      rural: number;
      urban_sample: number;
      rural_sample: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = {
      total_sample_achieved: results.reduce((sum, row) => sum + row.sample_achieved, 0),
      total_urban_population: results.reduce((sum, row) => sum + row.urban, 0),
      total_urban_sample: results.reduce((sum, row) => sum + row.urban_sample, 0),
      total_urban_difference: results.reduce((sum, row) => {
        const urban_percentage = (row.urban_sample * 100) / row.sample_achieved;
        return sum + (row.urban - urban_percentage);
      }, 0),
      total_rural_population: results.reduce((sum, row) => sum + row.rural, 0),
      total_rural_sample: results.reduce((sum, row) => sum + row.rural_sample, 0),
      total_rural_difference: results.reduce((sum, row) => {
        const rural_percentage = (row.rural_sample * 100) / row.sample_achieved;
        return sum + (row.rural - rural_percentage);
      }, 0)
    };

    const constituencies = results.map(row => {
      const urban_percentage = (row.urban_sample * 100) / row.sample_achieved;
      const rural_percentage = (row.rural_sample * 100) / row.sample_achieved;
      
      return {
        pc_name: row.pc_name,
        pc_code: row.pc_code,
        sample_achieved: row.sample_achieved,
        locality: {
          urban: {
            population: row.urban,
            sample: row.urban_sample,
            difference: row.urban - urban_percentage
          },
          rural: {
            population: row.rural,
            sample: row.rural_sample,
            difference: row.rural - rural_percentage
          }
        }
      };
    });

    const responseData = {
      constituencies,
      summary,
      metadata: {
        generated_at: new Date().toISOString(),
        total_constituencies: results.length,
        report_type: "localitywise"
      }
    };

    logger.info('PC locality-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length
    });

    return ResponseHelper.success(res, responseData, 'PC locality-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PC locality-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographicpc/religionwise:
 *   get:
 *     summary: Get PC-level religion-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [PC Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Religion-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PCReligionWiseDemographic'
 *       500:
 *         description: Server error
 */
export const getPCReligionWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PC religion-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        pc_code,
        pc_name,
        hindu,
        muslim,
        christian,
        (sikh + buddhist + religion_others) as others,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND religion = 1 AND status IN (10,30,40,50,60,70,80)) as hindu_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND religion = 2 AND status IN (10,30,40,50,60,70,80)) as muslim_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND religion = 3 AND status IN (10,30,40,50,60,70,80)) as christian_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND religion >= 4 AND status IN (10,30,40,50,60,70,80)) as others_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND status IN (10,30,40,50,60,70,80)) as sample_achieved
      FROM master_pc as record_table
      WHERE pc_code != 0
      ORDER BY pc_code
    `;

    const results = await executeAnalyticsQuery<{
      pc_code: number;
      pc_name: string;
      hindu: number;
      muslim: number;
      christian: number;
      others: number;
      hindu_sample: number;
      muslim_sample: number;
      christian_sample: number;
      others_sample: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = {
      total_sample_achieved: results.reduce((sum, row) => sum + row.sample_achieved, 0),
      total_hindu_population: results.reduce((sum, row) => sum + row.hindu, 0),
      total_hindu_sample: results.reduce((sum, row) => sum + row.hindu_sample, 0),
      total_hindu_difference: results.reduce((sum, row) => {
        const hindu_percentage = (row.hindu_sample * 100) / row.sample_achieved;
        return sum + (row.hindu - hindu_percentage);
      }, 0),
      total_muslim_population: results.reduce((sum, row) => sum + row.muslim, 0),
      total_muslim_sample: results.reduce((sum, row) => sum + row.muslim_sample, 0),
      total_muslim_difference: results.reduce((sum, row) => {
        const muslim_percentage = (row.muslim_sample * 100) / row.sample_achieved;
        return sum + (row.muslim - muslim_percentage);
      }, 0),
      total_christian_population: results.reduce((sum, row) => sum + row.christian, 0),
      total_christian_sample: results.reduce((sum, row) => sum + row.christian_sample, 0),
      total_christian_difference: results.reduce((sum, row) => {
        const christian_percentage = (row.christian_sample * 100) / row.sample_achieved;
        return sum + (row.christian - christian_percentage);
      }, 0),
      total_others_population: results.reduce((sum, row) => sum + row.others, 0),
      total_others_sample: results.reduce((sum, row) => sum + row.others_sample, 0),
      total_others_difference: results.reduce((sum, row) => {
        const others_percentage = (row.others_sample * 100) / row.sample_achieved;
        return sum + (row.others - others_percentage);
      }, 0)
    };

    const constituencies = results.map(row => {
      const hindu_percentage = (row.hindu_sample * 100) / row.sample_achieved;
      const muslim_percentage = (row.muslim_sample * 100) / row.sample_achieved;
      const christian_percentage = (row.christian_sample * 100) / row.sample_achieved;
      const others_percentage = (row.others_sample * 100) / row.sample_achieved;
      
      return {
        pc_name: row.pc_name,
        pc_code: row.pc_code,
        sample_achieved: row.sample_achieved,
        religion: {
          hindu: {
            population: row.hindu,
            sample: row.hindu_sample,
            difference: row.hindu - hindu_percentage
          },
          muslim: {
            population: row.muslim,
            sample: row.muslim_sample,
            difference: row.muslim - muslim_percentage
          },
          christian: {
            population: row.christian,
            sample: row.christian_sample,
            difference: row.christian - christian_percentage
          },
          others: {
            population: row.others,
            sample: row.others_sample,
            difference: row.others - others_percentage
          }
        }
      };
    });

    const responseData = {
      constituencies,
      summary,
      metadata: {
        generated_at: new Date().toISOString(),
        total_constituencies: results.length,
        report_type: "religionwise"
      }
    };

    logger.info('PC religion-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length
    });

    return ResponseHelper.success(res, responseData, 'PC religion-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PC religion-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographicpc/socialcategorywise:
 *   get:
 *     summary: Get PC-level social category-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [PC Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Social category-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PCSocialCategoryWiseDemographic'
 *       500:
 *         description: Server error
 */
export const getPCSocialCategoryWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PC social category-wise demographic data', { userId: req.user?.id });

    const query = `
      SELECT 
        pc_code,
        pc_name,
        sc,
        st,
        general,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND social_category BETWEEN 1 AND 100 AND status IN (10,30,40,50,60,70,80)) as sc_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND social_category BETWEEN 101 AND 200 AND status IN (10,30,40,50,60,70,80)) as st_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND social_category BETWEEN 201 AND 300 AND status IN (10,30,40,50,60,70,80)) as general_sample,
        (SELECT count(server_id) FROM interview WHERE pc_code = record_table.pc_code AND status IN (10,30,40,50,60,70,80)) as sample_achieved
      FROM master_pc as record_table
      WHERE pc_code != 0
      ORDER BY pc_code
    `;

    const results = await executeAnalyticsQuery<{
      pc_code: number;
      pc_name: string;
      sc: number;
      st: number;
      general: number;
      sc_sample: number;
      st_sample: number;
      general_sample: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = {
      total_sample_achieved: results.reduce((sum, row) => sum + row.sample_achieved, 0),
      total_sc_population: results.reduce((sum, row) => sum + row.sc, 0),
      total_sc_sample: results.reduce((sum, row) => sum + row.sc_sample, 0),
      total_sc_difference: results.reduce((sum, row) => {
        const sc_percentage = (row.sc_sample * 100) / row.sample_achieved;
        return sum + (row.sc - sc_percentage);
      }, 0),
      total_st_population: results.reduce((sum, row) => sum + row.st, 0),
      total_st_sample: results.reduce((sum, row) => sum + row.st_sample, 0),
      total_st_difference: results.reduce((sum, row) => {
        const st_percentage = (row.st_sample * 100) / row.sample_achieved;
        return sum + (row.st - st_percentage);
      }, 0),
      total_general_population: results.reduce((sum, row) => sum + row.general, 0),
      total_general_sample: results.reduce((sum, row) => sum + row.general_sample, 0),
      total_general_difference: results.reduce((sum, row) => {
        const general_percentage = (row.general_sample * 100) / row.sample_achieved;
        return sum + (row.general - general_percentage);
      }, 0)
    };

    const constituencies = results.map(row => {
      const sc_percentage = (row.sc_sample * 100) / row.sample_achieved;
      const st_percentage = (row.st_sample * 100) / row.sample_achieved;
      const general_percentage = (row.general_sample * 100) / row.sample_achieved;
      
      return {
        pc_name: row.pc_name,
        pc_code: row.pc_code,
        sample_achieved: row.sample_achieved,
        social_category: {
          sc: {
            population: row.sc,
            sample: row.sc_sample,
            difference: row.sc - sc_percentage
          },
          st: {
            population: row.st,
            sample: row.st_sample,
            difference: row.st - st_percentage
          },
          general: {
            population: row.general,
            sample: row.general_sample,
            difference: row.general - general_percentage
          }
        }
      };
    });

    const responseData = {
      constituencies,
      summary,
      metadata: {
        generated_at: new Date().toISOString(),
        total_constituencies: results.length,
        report_type: "socialcategorywise"
      }
    };

    logger.info('PC social category-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length
    });

    return ResponseHelper.success(res, responseData, 'PC social category-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PC social category-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};


// ==================== AC LIST ENDPOINT ====================

/**
 * @swagger
 * /api/ac-list:
 *   get:
 *     summary: Get AC list for dropdown (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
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
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: string
 *                       ac_name:
 *                         type: string
 *                       acnameandcode:
 *                         type: string
 *       500:
 *         description: Server error
 */
export const getACListForDropdown = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching AC list for dropdown', { userId: req.user?.id });

    const query = `
      SELECT 
        ac_code,
        ac_name,
        CONCAT(ac_name, ' (', ac_code, ')') as acnameandcode
      FROM master_ac 
      WHERE ac_code != 0
      ORDER BY ac_code ASC
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      acnameandcode: string;
    }>(query);

    const acList = results.map(row => ({
      ac_code: row.ac_code.toString(),
      ac_name: row.ac_name,
      acnameandcode: row.acnameandcode
    }));

    logger.info('AC list retrieved successfully', { 
      userId: req.user?.id,
      totalACs: acList.length
    });

    return ResponseHelper.success(res, acList, 'AC list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching AC list:', { error, userId: req.user?.id });
    next(error);
  }
};

// ==================== TEST ENDPOINTS (NO AUTH REQUIRED) ====================

/**
 * Test endpoint to verify demographic data queries work
 * This endpoint doesn't require authentication for testing purposes
 */
export const testDemographicQueries = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Testing demographic queries');

    // Test a simple query to verify database connection
    const testQuery = `
      SELECT 
        COUNT(*) as total_ac_count
      FROM master_ac 
      WHERE ac_code != 0
    `;

    const result = await executeAnalyticsQueryOne<{ total_ac_count: number }>(testQuery);

    const response = {
      message: 'Demographic queries test successful',
      database_connection: 'OK',
      total_ac_count: result?.total_ac_count || 0,
      timestamp: new Date().toISOString()
    };

    logger.info('Demographic queries test completed successfully');

    return ResponseHelper.success(res, response, 'Demographic queries test successful');
  } catch (error) {
    logger.error('Error testing demographic queries:', { error });
    next(error);
  }
};
