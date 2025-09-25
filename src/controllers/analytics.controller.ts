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
 * /api/dashboard/qc-fail-report:
 *   get:
 *     summary: Get QC Fail Report statistics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID for filtering
 *         example: 1
 *     responses:
 *       200:
 *         description: QC Fail Report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/QCFailReport'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQCFailReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id } = req.query;
    const agencyId = agency_id ? parseInt(agency_id as string) : 1;

    logger.info('Fetching QC Fail Report', { userId: req.user?.id, agencyId });

    // Audio QC Status Options - Updated to match your expected format
    const audioQCOptions = {
      1: "Survey Conversation can be heard",
      2: "No Conversation", 
      3: "Irrelevant Conversation",
      4: "Can hear the interviewer more than the respondent",
      5: "Interviewer acting as respondent",
      6: "The interviewer is asking questions mechanically",
      7: "Inconclusive",
      8: "Pre Recorded Audios"
    };

    // Rejection Level Options - Updated to match your expected format
    const rejectionLevelOptions = {
      1: "Rejected at qc_audio_status",
      2: "Reject on Not Matched Logic", 
      3: "Reject on Gender",
      4: "Reject on Caste",
      5: "Reject on 2025 Pref party",
      6: "Reject on 2020 AE party",
      7: "Reject on 2024 PE party"
    };

    const qcFailReport = [];
    const grandTotal = {
      completed_interviews: 0,
      passed: 0,
      rejected: 0,
      rejected_at_qc_audio_status: 0,
      reject_on_not_matched_logic: 0,
      reject_on_gender: 0,
      reject_on_caste: 0,
      reject_on_2025_pref_party: 0,
      reject_on_2020_ae_party: 0,
      reject_on_2024_pe_party: 0,
      no_audio: 0
    };

    // Process each audio QC status
    for (const [audio1_status, audio1_status_label] of Object.entries(audioQCOptions)) {
      const statusNum = parseInt(audio1_status);
      
      // Get completed interviews count
      const completedResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2`,
        [agencyId, statusNum]
      );

      // Get passed interviews count
      const passedResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 1`,
        [agencyId, statusNum]
      );

      // Get rejected interviews count
      const rejectedResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2`,
        [agencyId, statusNum]
      );

      // Get rejection breakdown by level
      const rejectionBreakdown: Record<string, number> = {};
      for (const levelKey of Object.keys(rejectionLevelOptions)) {
        const levelResult = await executeAnalyticsQueryOne<{ count: number }>(
          `SELECT COUNT(server_id) as count 
           FROM interview 
           WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2 AND audio_qc_rejection_level = ?`,
          [agencyId, statusNum, parseInt(levelKey)]
        );
        rejectionBreakdown[`rejection_level_${levelKey}`] = levelResult?.count || 0;
      }

      // Get no audio rejected count
      const noAudioResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2 AND audio = 0`,
        [agencyId, statusNum]
      );

      const completedInterviews = completedResult?.count || 0;
      const passed = passedResult?.count || 0;
      const rejected = rejectedResult?.count || 0;
      const noAudio = noAudioResult?.count || 0;

      const rowData = {
        row_label: audio1_status_label,
        audio1_status: statusNum,
        completed_interviews: completedInterviews,
        passed,
        rejected,
        rejected_at_qc_audio_status: rejectionBreakdown.rejection_level_1,
        reject_on_not_matched_logic: rejectionBreakdown.rejection_level_2,
        reject_on_gender: rejectionBreakdown.rejection_level_3,
        reject_on_caste: rejectionBreakdown.rejection_level_4,
        reject_on_2025_pref_party: rejectionBreakdown.rejection_level_5,
        reject_on_2020_ae_party: rejectionBreakdown.rejection_level_6,
        reject_on_2024_pe_party: rejectionBreakdown.rejection_level_7,
        no_audio: noAudio
      };

      qcFailReport.push(rowData);

      // Add to grand total
      grandTotal.completed_interviews += completedInterviews;
      grandTotal.passed += passed;
      grandTotal.rejected += rejected;
      grandTotal.no_audio += noAudio;

      // Add rejection breakdown to grand total
      grandTotal.rejected_at_qc_audio_status += rejectionBreakdown.rejection_level_1;
      grandTotal.reject_on_not_matched_logic += rejectionBreakdown.rejection_level_2;
      grandTotal.reject_on_gender += rejectionBreakdown.rejection_level_3;
      grandTotal.reject_on_caste += rejectionBreakdown.rejection_level_4;
      grandTotal.reject_on_2025_pref_party += rejectionBreakdown.rejection_level_5;
      grandTotal.reject_on_2020_ae_party += rejectionBreakdown.rejection_level_6;
      grandTotal.reject_on_2024_pe_party += rejectionBreakdown.rejection_level_7;
    }

    const responseData = {
      qc_fail_report: qcFailReport,
      grand_total: grandTotal
    };

    return ResponseHelper.success(res, responseData, 'QC Fail Report retrieved successfully');

  } catch (error) {
    logger.error('QC Fail Report error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/reqc-fail-report:
 *   get:
 *     summary: Get Re-QC Fail Report statistics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID for filtering
 *         example: 1
 *     responses:
 *       200:
 *         description: Re-QC Fail Report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReQCFailReport'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getReQCFailReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id } = req.query;
    const agencyId = agency_id ? parseInt(agency_id as string) : 1;

    logger.info('Fetching Re-QC Fail Report', { userId: req.user?.id, agencyId });

    // Audio Re-QC Status Options - Updated to match your expected format
    const audioReqcOptions = {
      1: "Survey conversation can be heard",
      2: "No Conversation",
      3: "Irrelevant conversation", 
      4: "Can hear the interviewer more than the respondent",
      5: "Interviewer acting as respondent",
      6: "The interviewer is asking questions mechanically"
    };

    // Re-QC Rejection Level Options - Updated to match your expected format
    const reqcRejectionLevelOptions = {
      1: "Rejected at re_qc_audio_status",
      2: "Reject on Not Matched Logic",
      3: "Reject on Gender", 
      4: "Reject on Caste",
      5: "Reject on 2025 Pref party",
      6: "Reject on 2020 AE party",
      7: "Reject on 2024 PE party",
      8: "Reject on Not Asked Logic more than 4"
    };

    const reqcFailReport = [];
    const grandTotal = {
      completed_interviews: 0,
      passed: 0,
      rejected: 0,
      rejected_at_qc_audio_status: 0,
      reject_on_not_matched_logic: 0,
      reject_on_gender: 0,
      reject_on_caste: 0,
      reject_on_2025_pref_party: 0,
      reject_on_2020_ae_party: 0,
      reject_on_2024_pe_party: 0,
      reject_on_not_asked_logic_more_than_4: 0,
      no_audio: 0
    };

    // Process each audio Re-QC status
    for (const [qc_recheck_audio_value, qc_recheck_audio_value_label] of Object.entries(audioReqcOptions)) {
      const valueNum = parseInt(qc_recheck_audio_value);
      
      // Get completed Re-QC interviews count
      const completedResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2`,
        [agencyId, valueNum]
      );

      // Get passed Re-QC interviews count
      const passedResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 1`,
        [agencyId, valueNum]
      );

      // Get rejected Re-QC interviews count
      const rejectedResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2`,
        [agencyId, valueNum]
      );

      // Get rejection breakdown by level
      const rejectionBreakdown: Record<string, number> = {};
      for (const levelKey of Object.keys(reqcRejectionLevelOptions)) {
        const levelResult = await executeAnalyticsQueryOne<{ count: number }>(
          `SELECT COUNT(server_id) as count 
           FROM interview 
           WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2 AND re_audio_qc_rejection_level = ?`,
          [agencyId, valueNum, parseInt(levelKey)]
        );
        rejectionBreakdown[`rejection_level_${levelKey}`] = levelResult?.count || 0;
      }

      // Get no audio rejected count
      const noAudioResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2 AND audio = 0`,
        [agencyId, valueNum]
      );

      const completedInterviews = completedResult?.count || 0;
      const passed = passedResult?.count || 0;
      const rejected = rejectedResult?.count || 0;
      const noAudio = noAudioResult?.count || 0;

      const rowData = {
        row_label: qc_recheck_audio_value_label,
        qc_recheck_audio_value: valueNum,
        completed_interviews: completedInterviews,
        passed,
        rejected,
        rejected_at_qc_audio_status: rejectionBreakdown.rejection_level_1,
        reject_on_not_matched_logic: rejectionBreakdown.rejection_level_2,
        reject_on_gender: rejectionBreakdown.rejection_level_3,
        reject_on_caste: rejectionBreakdown.rejection_level_4,
        reject_on_2025_pref_party: rejectionBreakdown.rejection_level_5,
        reject_on_2020_ae_party: rejectionBreakdown.rejection_level_6,
        reject_on_2024_pe_party: rejectionBreakdown.rejection_level_7,
        reject_on_not_asked_logic_more_than_4: rejectionBreakdown.rejection_level_8,
        no_audio: noAudio
      };

      reqcFailReport.push(rowData);

      // Add to grand total
      grandTotal.completed_interviews += completedInterviews;
      grandTotal.passed += passed;
      grandTotal.rejected += rejected;
      grandTotal.no_audio += noAudio;

      // Add rejection breakdown to grand total
      grandTotal.rejected_at_qc_audio_status += rejectionBreakdown.rejection_level_1;
      grandTotal.reject_on_not_matched_logic += rejectionBreakdown.rejection_level_2;
      grandTotal.reject_on_gender += rejectionBreakdown.rejection_level_3;
      grandTotal.reject_on_caste += rejectionBreakdown.rejection_level_4;
      grandTotal.reject_on_2025_pref_party += rejectionBreakdown.rejection_level_5;
      grandTotal.reject_on_2020_ae_party += rejectionBreakdown.rejection_level_6;
      grandTotal.reject_on_2024_pe_party += rejectionBreakdown.rejection_level_7;
      grandTotal.reject_on_not_asked_logic_more_than_4 += rejectionBreakdown.rejection_level_8;
    }

    const responseData = {
      reqc_fail_report: reqcFailReport,
      grand_total: grandTotal
    };

    return ResponseHelper.success(res, responseData, 'Re-QC Fail Report retrieved successfully');

  } catch (error) {
    logger.error('Re-QC Fail Report error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/combined-qc-report:
 *   get:
 *     summary: Get combined QC and Re-QC Fail Report statistics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID for filtering
 *         example: 1
 *     responses:
 *       200:
 *         description: Combined QC reports retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CombinedQCReport'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getCombinedQCReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id } = req.query;
    const agencyId = agency_id ? parseInt(agency_id as string) : 1;

    logger.info('Fetching Combined QC Report', { userId: req.user?.id, agencyId });

    // Get QC Fail Report data
    const qcData = await getQCFailReportData(agencyId);
    
    // Get Re-QC Fail Report data  
    const reqcData = await getReQCFailReportData(agencyId);

    // Calculate summary statistics
    const totalQcInterviews = qcData.grand_total.completed_interviews;
    const totalReqcInterviews = reqcData.grand_total.completed_interviews;
    const totalInterviews = totalQcInterviews + totalReqcInterviews;
    
    const totalPassed = qcData.grand_total.passed + reqcData.grand_total.passed;
    const overallPassRate = totalInterviews > 0 ? Math.round((totalPassed / totalInterviews) * 100 * 10) / 10 : 0;
    const overallRejectRate = Math.round((100 - overallPassRate) * 10) / 10;

    const summary = {
      total_qc_interviews: totalQcInterviews,
      total_reqc_interviews: totalReqcInterviews,
      overall_pass_rate: overallPassRate,
      overall_reject_rate: overallRejectRate
    };

    const responseData = {
      qc_fail_report: qcData,
      reqc_fail_report: reqcData,
      summary
    };

    return ResponseHelper.success(res, responseData, 'Combined QC Report retrieved successfully');

  } catch (error) {
    logger.error('Combined QC Report error', { error, userId: req.user?.id });
    next(error);
  }
};

// Helper function to get QC Fail Report data
async function getQCFailReportData(agencyId: number) {
  const audioQCOptions = {
    1: "Survey Conversation can be heard",
    2: "No Conversation", 
    3: "Irrelevant Conversation",
    4: "Can hear the interviewer more than the respondent",
    5: "Interviewer acting as respondent",
    6: "The interviewer is asking questions mechanically",
    7: "Inconclusive",
    8: "Pre Recorded Audios"
  };

  const rejectionLevelOptions = {
    1: "Rejected at qc_audio_status",
    2: "Reject on Not Matched Logic", 
    3: "Reject on Gender",
    4: "Reject on Caste",
    5: "Reject on 2025 Pref party",
    6: "Reject on 2020 AE party",
    7: "Reject on 2024 PE party"
  };

  const qcFailReport = [];
  const grandTotal = {
    completed_interviews: 0,
    passed: 0,
    rejected: 0,
    rejected_at_qc_audio_status: 0,
    reject_on_not_matched_logic: 0,
    reject_on_gender: 0,
    reject_on_caste: 0,
    reject_on_2025_pref_party: 0,
    reject_on_2020_ae_party: 0,
    reject_on_2024_pe_party: 0,
    no_audio: 0
  };

  for (const [audio1_status, audio1_status_label] of Object.entries(audioQCOptions)) {
    const statusNum = parseInt(audio1_status);
    
    const completedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2`,
      [agencyId, statusNum]
    );

    const passedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 1`,
      [agencyId, statusNum]
    );

    const rejectedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2`,
      [agencyId, statusNum]
    );

    const rejectionBreakdown: Record<string, number> = {};
    for (const levelKey of Object.keys(rejectionLevelOptions)) {
      const levelResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2 AND audio_qc_rejection_level = ?`,
        [agencyId, statusNum, parseInt(levelKey)]
      );
      rejectionBreakdown[`rejection_level_${levelKey}`] = levelResult?.count || 0;
    }

    const noAudioResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2 AND audio = 0`,
      [agencyId, statusNum]
    );

    const completedInterviews = completedResult?.count || 0;
    const passed = passedResult?.count || 0;
    const rejected = rejectedResult?.count || 0;
    const noAudio = noAudioResult?.count || 0;

    const rowData = {
      row_label: audio1_status_label,
      audio1_status: statusNum,
      completed_interviews: completedInterviews,
      passed,
      rejected,
      rejected_at_qc_audio_status: rejectionBreakdown.rejection_level_1,
      reject_on_not_matched_logic: rejectionBreakdown.rejection_level_2,
      reject_on_gender: rejectionBreakdown.rejection_level_3,
      reject_on_caste: rejectionBreakdown.rejection_level_4,
      reject_on_2025_pref_party: rejectionBreakdown.rejection_level_5,
      reject_on_2020_ae_party: rejectionBreakdown.rejection_level_6,
      reject_on_2024_pe_party: rejectionBreakdown.rejection_level_7,
      no_audio: noAudio
    };

    qcFailReport.push(rowData);

    grandTotal.completed_interviews += completedInterviews;
    grandTotal.passed += passed;
    grandTotal.rejected += rejected;
    grandTotal.no_audio += noAudio;

    grandTotal.rejected_at_qc_audio_status += rejectionBreakdown.rejection_level_1;
    grandTotal.reject_on_not_matched_logic += rejectionBreakdown.rejection_level_2;
    grandTotal.reject_on_gender += rejectionBreakdown.rejection_level_3;
    grandTotal.reject_on_caste += rejectionBreakdown.rejection_level_4;
    grandTotal.reject_on_2025_pref_party += rejectionBreakdown.rejection_level_5;
    grandTotal.reject_on_2020_ae_party += rejectionBreakdown.rejection_level_6;
    grandTotal.reject_on_2024_pe_party += rejectionBreakdown.rejection_level_7;
  }

  return {
    qc_fail_report: qcFailReport,
    grand_total: grandTotal
  };
}

// Helper function to get Re-QC Fail Report data
async function getReQCFailReportData(agencyId: number) {
  const audioReqcOptions = {
    1: "Survey conversation can be heard",
    2: "No Conversation",
    3: "Irrelevant conversation", 
    4: "Can hear the interviewer more than the respondent",
    5: "Interviewer acting as respondent",
    6: "The interviewer is asking questions mechanically"
  };

  const reqcRejectionLevelOptions = {
    1: "Rejected at re_qc_audio_status",
    2: "Reject on Not Matched Logic",
    3: "Reject on Gender", 
    4: "Reject on Caste",
    5: "Reject on 2025 Pref party",
    6: "Reject on 2020 AE party",
    7: "Reject on 2024 PE party",
    8: "Reject on Not Asked Logic more than 4"
  };

  const reqcFailReport = [];
  const grandTotal = {
    completed_interviews: 0,
    passed: 0,
    rejected: 0,
    rejected_at_qc_audio_status: 0,
    reject_on_not_matched_logic: 0,
    reject_on_gender: 0,
    reject_on_caste: 0,
    reject_on_2025_pref_party: 0,
    reject_on_2020_ae_party: 0,
    reject_on_2024_pe_party: 0,
    reject_on_not_asked_logic_more_than_4: 0,
    no_audio: 0
  };

  for (const [qc_recheck_audio_value, qc_recheck_audio_value_label] of Object.entries(audioReqcOptions)) {
    const valueNum = parseInt(qc_recheck_audio_value);
    
    const completedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2`,
      [agencyId, valueNum]
    );

    const passedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 1`,
      [agencyId, valueNum]
    );

    const rejectedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2`,
      [agencyId, valueNum]
    );

    const rejectionBreakdown: Record<string, number> = {};
    for (const levelKey of Object.keys(reqcRejectionLevelOptions)) {
      const levelResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2 AND re_audio_qc_rejection_level = ?`,
        [agencyId, valueNum, parseInt(levelKey)]
      );
      rejectionBreakdown[`rejection_level_${levelKey}`] = levelResult?.count || 0;
    }

    const noAudioResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2 AND audio = 0`,
      [agencyId, valueNum]
    );

    const completedInterviews = completedResult?.count || 0;
    const passed = passedResult?.count || 0;
    const rejected = rejectedResult?.count || 0;
    const noAudio = noAudioResult?.count || 0;

    const rowData = {
      row_label: qc_recheck_audio_value_label,
      qc_recheck_audio_value: valueNum,
      completed_interviews: completedInterviews,
      passed,
      rejected,
      rejected_at_qc_audio_status: rejectionBreakdown.rejection_level_1,
      reject_on_not_matched_logic: rejectionBreakdown.rejection_level_2,
      reject_on_gender: rejectionBreakdown.rejection_level_3,
      reject_on_caste: rejectionBreakdown.rejection_level_4,
      reject_on_2025_pref_party: rejectionBreakdown.rejection_level_5,
      reject_on_2020_ae_party: rejectionBreakdown.rejection_level_6,
      reject_on_2024_pe_party: rejectionBreakdown.rejection_level_7,
      reject_on_not_asked_logic_more_than_4: rejectionBreakdown.rejection_level_8,
      no_audio: noAudio
    };

    reqcFailReport.push(rowData);

    grandTotal.completed_interviews += completedInterviews;
    grandTotal.passed += passed;
    grandTotal.rejected += rejected;
    grandTotal.no_audio += noAudio;

    grandTotal.rejected_at_qc_audio_status += rejectionBreakdown.rejection_level_1;
    grandTotal.reject_on_not_matched_logic += rejectionBreakdown.rejection_level_2;
    grandTotal.reject_on_gender += rejectionBreakdown.rejection_level_3;
    grandTotal.reject_on_caste += rejectionBreakdown.rejection_level_4;
    grandTotal.reject_on_2025_pref_party += rejectionBreakdown.rejection_level_5;
    grandTotal.reject_on_2020_ae_party += rejectionBreakdown.rejection_level_6;
    grandTotal.reject_on_2024_pe_party += rejectionBreakdown.rejection_level_7;
    grandTotal.reject_on_not_asked_logic_more_than_4 += rejectionBreakdown.rejection_level_8;
  }

  return {
    reqc_fail_report: reqcFailReport,
    grand_total: grandTotal
  };
}

/**
 * @swagger
 * /api/dashboard/gps-map:
 *   get:
 *     summary: Get GPS Map data for visualization (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *         description: Filter by interview date (e.g., "2024-01-15")
 *         example: "2024-01-15"
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 123
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling Station code
 *         example: 456
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID
 *         example: "INT001"
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Interview status
 *         example: 10
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Server ID
 *         example: 789
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 2000
 *         description: Maximum number of records to return
 *         example: 1000
 *     responses:
 *       200:
 *         description: GPS Map data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GPSMapData'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getGPSMapData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 
      interview_date, 
      ac_code, 
      ps_code, 
      interviewer_id, 
      status, 
      server_id, 
      agency_id = 1,
      limit = 2000 
    } = req.query;

    logger.info('Fetching GPS Map data', { 
      userId: req.user?.id, 
      interview_date, 
      ac_code, 
      ps_code, 
      interviewer_id, 
      status, 
      server_id, 
      agency_id 
    });

    // Build WHERE conditions
    let whereConditions = ['agency_id = ?'];
    let queryParams: any[] = [agency_id];

    if (interview_date) {
      whereConditions.push('interview_date LIKE ?');
      queryParams.push(`%${interview_date}%`);
    }

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (ps_code) {
      whereConditions.push('ps_code = ?');
      queryParams.push(parseInt(ps_code as string));
    }

    if (interviewer_id) {
      whereConditions.push('interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (status) {
      whereConditions.push('status = ?');
      queryParams.push(parseInt(status as string));
    }

    if (server_id) {
      whereConditions.push('server_id = ?');
      queryParams.push(parseInt(server_id as string));
    }

    const whereClause = whereConditions.join(' AND ');

    // Get GPS data
    const gpsData = await executeAnalyticsQuery<{
      server_id: number;
      gps: string;
      status: number;
      app_instance_id: number;
      start_time: string;
    }>(
      `SELECT server_id, gps, status, app_instance_id, start_time 
       FROM interview 
       WHERE ${whereClause}
       ORDER BY app_instance_id ASC 
       LIMIT ?`,
      [...queryParams, parseInt(limit as string)]
    );

    // Get total count
    const totalCountResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM interview WHERE ${whereClause}`,
      queryParams
    );

    const totalCount = totalCountResult?.count || 0;
    const filteredCount = gpsData.length;

    const responseData = {
      gps_data: gpsData,
      total_count: totalCount,
      filtered_count: filteredCount,
      pagination: {
        limit: parseInt(limit as string),
        offset: 0,
        has_more: filteredCount >= parseInt(limit as string)
      }
    };

    return ResponseHelper.success(res, responseData, 'GPS Map data retrieved successfully');

  } catch (error) {
    logger.error('GPS Map data error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/gps-map/interview-detail:
 *   get:
 *     summary: Get detailed interview information for GPS map (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *         example: 12345
 *         required: true
 *       - in: query
 *         name: f_id
 *         schema:
 *           type: integer
 *         description: Form ID
 *         example: 33
 *     responses:
 *       200:
 *         description: Interview details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewDetail'
 *       404:
 *         description: Interview not found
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
export const getInterviewDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { server_id, f_id } = req.query;

    if (!server_id) {
      return ResponseHelper.error(res, 'Server ID is required', 400);
    }

    logger.info('Fetching interview detail', { 
      userId: req.user?.id, 
      server_id, 
      f_id 
    });

    // Get interview details with joins
    const interviewDetail = await executeAnalyticsQueryOne<{
      server_id: number;
      interviewer_id: string;
      supervisor_id: string;
      interview_date: string;
      start_time: string;
      end_time: string;
      total_duration: number;
      status: number;
      gps: string;
      gps_lat: number;
      gps_lng: number;
      gps_accuracy: number;
      respondent_name: string;
      mobile_no: string;
      age: number;
      gender: string;
      ac_code: number;
      ac_name: string;
      district_code: string;
      pc_code: string;
      ps_code: number;
      polling_station_name: string;
      ps_gps_lat: number;
      ps_gps_lng: number;
      enumerator_name: string;
      enumerator_email: string;
      photo_ps: number;
      photo_selfie: number;
      gps_qc: number;
      audio_qc: number;
      tele_qc: number;
    }>(
      `SELECT 
        i.server_id,
        i.interviewer_id,
        i.supervisor_id,
        i.interview_date,
        i.start_time,
        i.end_time,
        i.total_duration,
        i.status,
        i.gps,
        i.gps_lat,
        i.gps_lng,
        i.gps_accuracy,
        i.respondent_name,
        i.mobile_no,
        i.age,
        i.gender,
        i.ac_code,
        ma.ac_name,
        ma.district_code,
        ma.pc_code,
        i.ps_code,
        mps.polling_station_name,
        mps.gps_lat as ps_gps_lat,
        mps.gps_lng as ps_gps_lng,
        u.username as enumerator_name,
        u.email as enumerator_email,
        i.photo_ps,
        i.photo_selfie,
        i.gps_qc,
        i.audio_qc,
        i.tele_qc
      FROM interview i
      LEFT JOIN user u ON i.user_id = u.id
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no 
        AND i.ac_code = mps.ac_code
      WHERE i.server_id = ?`,
      [parseInt(server_id as string)]
    );

    if (!interviewDetail) {
      return ResponseHelper.error(res, `No interview found with server_id: ${server_id}`, 404);
    }

    // Calculate distance from polling station
    let distanceFromPs = 0;
    if (interviewDetail.gps_lat && interviewDetail.gps_lng && 
        interviewDetail.ps_gps_lat && interviewDetail.ps_gps_lng) {
      distanceFromPs = calculateDistance(
        interviewDetail.gps_lat, 
        interviewDetail.gps_lng,
        interviewDetail.ps_gps_lat, 
        interviewDetail.ps_gps_lng
      );
    }

    // Get status value
    const statusValue = getStatusValue(interviewDetail.status);

    // Prepare response data
    const responseData = {
      server_id: interviewDetail.server_id,
      interviewer_id: interviewDetail.interviewer_id,
      supervisor_id: interviewDetail.supervisor_id,
      interview_date: interviewDetail.interview_date,
      start_time: interviewDetail.start_time,
      end_time: interviewDetail.end_time,
      total_duration: interviewDetail.total_duration,
      status: interviewDetail.status,
      status_value: statusValue,
      gps: interviewDetail.gps,
      gps_lat: interviewDetail.gps_lat,
      gps_lng: interviewDetail.gps_lng,
      gps_accuracy: interviewDetail.gps_accuracy,
      respondent_name: interviewDetail.respondent_name,
      mobile_no: interviewDetail.mobile_no,
      age: interviewDetail.age,
      gender: interviewDetail.gender,
      ac_code: interviewDetail.ac_code,
      ac_name: interviewDetail.ac_name,
      district_code: interviewDetail.district_code,
      pc_code: interviewDetail.pc_code,
      ps_code: interviewDetail.ps_code,
      polling_station_name: interviewDetail.polling_station_name,
      ps_gps_lat: interviewDetail.ps_gps_lat,
      ps_gps_lng: interviewDetail.ps_gps_lng,
      distance_from_ps: distanceFromPs,
      enumerator_name: interviewDetail.enumerator_name,
      enumerator_email: interviewDetail.enumerator_email,
      photos: {
        polling_station: interviewDetail.photo_ps === 1,
        selfie: interviewDetail.photo_selfie === 1
      },
      qc_status: {
        gps_qc: getQCStatus(interviewDetail.gps_qc),
        audio_qc: getQCStatus(interviewDetail.audio_qc),
        tele_qc: getQCStatus(interviewDetail.tele_qc)
      }
    };

    return ResponseHelper.success(res, responseData, 'Interview details retrieved successfully');

  } catch (error) {
    logger.error('Interview detail error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/gps-map/polling-stations:
 *   get:
 *     summary: Get polling station data for GPS map (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 123
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling Station code
 *         example: 456
 *     responses:
 *       200:
 *         description: Polling station data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PollingStationData'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getPollingStationData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { ac_code, ps_code } = req.query;

    logger.info('Fetching polling station data', { 
      userId: req.user?.id, 
      ac_code, 
      ps_code 
    });

    // Build WHERE conditions
    let whereConditions = [
      'gps_lat IS NOT NULL',
      'gps_lng IS NOT NULL',
      'gps_lat != ""',
      'gps_lng != ""'
    ];
    let queryParams: any[] = [];

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (ps_code) {
      whereConditions.push('polling_station_no = ?');
      queryParams.push(parseInt(ps_code as string));
    }

    const whereClause = whereConditions.join(' AND ');

    // Get polling station data
    const pollingStations = await executeAnalyticsQuery<{
      polling_station_no: number;
      polling_station_name: string;
      gps_lat: number;
      gps_lng: number;
      gps: string;
      ac_code: number;
    }>(
      `SELECT 
        polling_station_no,
        polling_station_name,
        gps_lat,
        gps_lng,
        CONCAT(gps_lat, ',', gps_lng) as gps,
        ac_code
      FROM master_polling_station
      WHERE ${whereClause}
      ORDER BY polling_station_no ASC`,
      queryParams
    );

    const responseData = {
      polling_stations: pollingStations,
      total_count: pollingStations.length
    };

    return ResponseHelper.success(res, responseData, 'Polling station data retrieved successfully');

  } catch (error) {
    logger.error('Polling station data error', { error, userId: req.user?.id });
    next(error);
  }
};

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
 * /api/dashboard/gps-map/filter-options:
 *   get:
 *     summary: Get filter options for GPS map interface (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID
 *         example: 1
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code for filtering
 *         example: 123
 *     responses:
 *       200:
 *         description: Filter options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FilterOptions'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getFilterOptions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id = 1, ac_code } = req.query;

    logger.info('Fetching filter options', { 
      userId: req.user?.id, 
      agency_id, 
      ac_code 
    });

    // Get interview dates
    const interviewDates = await executeAnalyticsQuery<{ interview_date: string }>(
      `SELECT DISTINCT interview_date
       FROM interview
       WHERE agency_id = ? AND interview_date IS NOT NULL
       ORDER BY interview_date DESC`,
      [parseInt(agency_id as string)]
    );

    // Get AC codes
    const acCodes = await executeAnalyticsQuery<{ ac_code: number; ac_name: string }>(
      `SELECT ac_code, ac_name
       FROM master_ac
       WHERE ac_code != 0 AND agency_id = ?
       ORDER BY ac_name ASC`,
      [parseInt(agency_id as string)]
    );

    // Get interviewer IDs
    let interviewerIds: { interviewer_id: string }[] = [];
    if (ac_code) {
      interviewerIds = await executeAnalyticsQuery<{ interviewer_id: string }>(
        `SELECT DISTINCT interviewer_id
         FROM interview
         WHERE ac_code = ? AND interviewer_id IS NOT NULL
         ORDER BY interviewer_id ASC`,
        [parseInt(ac_code as string)]
      );
    }

    // Get polling stations
    let pollingStations: { ps_code: number; ps_name: string }[] = [];
    if (ac_code) {
      pollingStations = await executeAnalyticsQuery<{ ps_code: number; ps_name: string }>(
        `SELECT polling_station_no as ps_code, polling_station_name as ps_name
         FROM master_polling_station
         WHERE ac_code = ?
         ORDER BY polling_station_no ASC`,
        [parseInt(ac_code as string)]
      );
    }

    // Status options
    const statusOptions = [
      { value: 0, label: 'Invalid' },
      { value: 10, label: 'Valid' },
      { value: 20, label: 'Rejected' },
      { value: 30, label: 'GPS Check Pending' },
      { value: 40, label: 'Under QC' },
      { value: 50, label: 'GPS Check Passed' },
      { value: 60, label: 'QC Completed' },
      { value: 70, label: 'Under Re-QC' },
      { value: 80, label: 'Re-QC Completed' }
    ];

    const responseData = {
      interview_dates: interviewDates.map(item => item.interview_date),
      ac_codes: acCodes,
      interviewer_ids: interviewerIds.map(item => item.interviewer_id),
      polling_stations: pollingStations,
      status_options: statusOptions
    };

    return ResponseHelper.success(res, responseData, 'Filter options retrieved successfully');

  } catch (error) {
    logger.error('Filter options error', { error, userId: req.user?.id });
    next(error);
  }
};

// Helper function to calculate distance between two GPS coordinates
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return Math.round(distance * 1000) / 1000; // Return distance in meters
}

// Helper function to get status value
function getStatusValue(status: number): string {
  const statusMap: Record<number, string> = {
    0: 'Invalid',
    10: 'Valid',
    20: 'Rejected',
    30: 'GPS Check Pending',
    40: 'Under QC',
    50: 'GPS Check Passed',
    60: 'QC Completed',
    70: 'Under Re-QC',
    80: 'Re-QC Completed'
  };
  return statusMap[status] || 'Unknown';
}

// Helper function to get QC status
function getQCStatus(qcStatus: number): string {
  const qcStatusMap: Record<number, string> = {
    0: 'Not Required',
    1: 'Pass',
    2: 'Fail',
    3: 'Pending'
  };
  return qcStatusMap[qcStatus] || 'Unknown';
}

/**
 * @swagger
 * /api/dashboard/interview-detail:
 *   get:
 *     summary: Get interview detail data with filtering (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Server ID for filtering
 *         example: 12345
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *         description: Interview date for filtering
 *         example: "2024-01-15"
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 123
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling Station code
 *         example: 456
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID
 *         example: "INT001"
 *       - in: query
 *         name: device_id
 *         schema:
 *           type: string
 *         description: Device ID
 *         example: "DEV001"
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Interview status
 *         example: 10
 *       - in: query
 *         name: audio_qc_status
 *         schema:
 *           type: integer
 *         description: Audio QC status
 *         example: 1
 *       - in: query
 *         name: mobile_no
 *         schema:
 *           type: string
 *         description: Mobile number
 *         example: "9876543210"
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID
 *         example: 1
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of records per page
 *         example: 50
 *     responses:
 *       200:
 *         description: Interview detail data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewDetailData'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewDetailData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 
      server_id,
      interview_date,
      ac_code,
      ps_code,
      interviewer_id,
      device_id,
      status,
      audio_qc_status,
      mobile_no,
      agency_id, // Make optional - don't set default
      page = 1,
      limit = 50
    } = req.query;

    logger.info('Fetching interview detail data', { 
      userId: req.user?.id, 
      server_id,
      interview_date,
      ac_code,
      ps_code,
      interviewer_id,
      device_id,
      status,
      audio_qc_status,
      mobile_no,
      agency_id,
      page,
      limit
    });

    // Build WHERE conditions for filtering
    let whereConditions: string[] = [];
    let queryParams: any[] = [];

    // Add filters if provided
    if (agency_id) {
      whereConditions.push('agency_id = ?');
      queryParams.push(agency_id);
    }

    if (server_id) {
      whereConditions.push('server_id = ?');
      queryParams.push(parseInt(server_id as string));
    }

    if (interview_date) {
      whereConditions.push('interview_date LIKE ?');
      queryParams.push(`%${interview_date}%`);
    }

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (ps_code) {
      whereConditions.push('ps_code = ?');
      queryParams.push(ps_code as string);
    }

    if (interviewer_id) {
      whereConditions.push('interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (device_id) {
      whereConditions.push('device_id LIKE ?');
      queryParams.push(`%${device_id}%`);
    }

    if (status) {
      whereConditions.push('status = ?');
      queryParams.push(parseInt(status as string));
    }

    if (audio_qc_status) {
      whereConditions.push('audio_qc_status = ?');
      queryParams.push(parseInt(audio_qc_status as string));
    }

    if (mobile_no) {
      whereConditions.push('mobile_no LIKE ?');
      queryParams.push(`%${mobile_no}%`);
    }

    // Ultra-simple test first
    try {
      const testQuery = `SELECT server_id, interview_date, ac_code, ps_code, interviewer_id, device_id, status, audio_qc_status, mobile_no, respondent_name, gender FROM interview LIMIT 3`;
      const testResult = await executeAnalyticsQuery<any>(testQuery, []);
      logger.info('Simple test query successful', { count: testResult.length });
      
      if (testResult.length > 0) {
        const interview = testResult[0];
        const responseData = {
          interviews: [{
            ServerID: interview.server_id,
            InterviewDate: interview.interview_date,
            ACName: `AC ${interview.ac_code}`,
            PSName: `PS ${interview.ps_code}`,
            DeviceID: interview.device_id,
            InterviewerID: interview.interviewer_id,
            AudioQC: interview.audio_qc_status === 1 ? 'Pass' : 'Fail',
            AudioFailReason: 'Test reason',
            Outcome: interview.status === 10 ? 'Pass' : 'Fail',
            Status: interview.status === 10 ? 'Valid' : 'Invalid',
            Gender: interview.gender === 1 ? 'Male' : interview.gender === 2 ? 'Female' : 'Other',
            PlayAudio: "",
            GPSMap: ""
          }],
          pagination: {
            current_page: parseInt(page as string),
            per_page: parseInt(limit as string),
            total_records: 1,
            total_pages: 1,
            has_next_page: false,
            has_prev_page: false
          }
        };
        
        return ResponseHelper.success(res, responseData, 'Interview detail data retrieved successfully');
      }
    } catch (queryError) {
      logger.error('Simple test query failed', { error: queryError });
      return ResponseHelper.error(res, `Database query failed: ${queryError.message}`, 500);
    }
  } catch (error) {
    logger.error('Interview detail data error', { error, userId: req.user?.id });
    return ResponseHelper.error(res, 'Failed to fetch interview detail data', 500);
  }
};

/**
 * @swagger
 * /api/dashboard/master-polling-station:
 *   get:
 *     summary: Get Master Polling Station Data
 *     description: Retrieve master polling station data with filtering and pagination
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: string
 *         description: Filter by Assembly Constituency code
 *       - in: query
 *         name: polling_station_name
 *         schema:
 *           type: string
 *         description: Search by polling station name
 *       - in: query
 *         name: polling_station_code
 *         schema:
 *           type: string
 *         description: Search by polling station number
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of records per page
 *     responses:
 *       200:
 *         description: Master polling station data retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export const getMasterPollingStationData = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { 
      agency_id, 
      ac_code, 
      polling_station_name, 
      polling_station_code,
      page = '1', 
      limit = '50' 
    } = req.query;

    logger.info('Master Polling Station data request', { 
      agency_id, 
      ac_code, 
      polling_station_name, 
      polling_station_code,
      page, 
      limit,
      userId: req.user?.id 
    });

    // Build WHERE conditions for filtering
    const whereConditions: string[] = [];
    const queryParams: any[] = [];

    if (ac_code) {
      whereConditions.push('mps.ac_code = ?');
      queryParams.push(ac_code as string);
    }

    if (polling_station_name) {
      whereConditions.push('mps.polling_station_name LIKE ?');
      queryParams.push(`%${polling_station_name}%`);
    }

    if (polling_station_code) {
      whereConditions.push('mps.polling_station_no LIKE ?');
      queryParams.push(`%${polling_station_code}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Fetch real data from master_polling_station table - simplified query
    const mainQuery = `SELECT 
      mps.id,
      mps.pc_code,
      mps.ac_code,
      mps.polling_station_no,
      mps.polling_station_name,
      mps.polling_station_name_l2,
      mps.gps_lng,
      mps.gps_lat,
      mps.gps,
      mps.booth_no,
      mps.valid_interview,
      mps.valid_interview_limit,
      mps.gps_qc_required,
      mps.audio_qc_user_id,
      ma.ac_name
    FROM master_polling_station mps
    LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
    ${whereClause}
    ORDER BY mps.ac_code ASC, mps.polling_station_no ASC
    LIMIT ${parseInt(limit as string)} OFFSET ${offset}`;

    const mainParams = [...queryParams];
    
    logger.info('Master polling station query debug', { 
      query: mainQuery, 
      params: mainParams, 
      whereClause,
      queryParamsLength: queryParams.length,
      limitValue: parseInt(limit as string),
      offsetValue: offset
    });
    
    logger.info('Master polling station query', { 
      query: mainQuery, 
      params: mainParams, 
      whereClause 
    });
    
    const pollingStationData = await executeAnalyticsQuery<any>(mainQuery, mainParams);
    logger.info('Master polling station query successful', { count: pollingStationData.length });

    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) as count 
     FROM master_polling_station mps
     LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
     ${whereClause}`;

    const totalCountResult = await executeAnalyticsQueryOne<{ count: number }>(countQuery, queryParams);
    const totalCount = totalCountResult?.count || 0;
    const totalPages = Math.ceil(totalCount / parseInt(limit as string));

    // Format GPS coordinates
    const formatGPS = (gps: string): string => {
      if (!gps) return '';
      // If GPS is in "lat,lng" format, return as is
      if (gps.includes(',')) return gps;
      // If GPS is in "lng,lat" format, convert to "lat,lng"
      const coords = gps.split(',');
      if (coords.length === 2) {
        return `${coords[1]},${coords[0]}`;
      }
      return gps;
    };

    const responseData = {
      polling_stations: pollingStationData.map((station, index) => ({
        serial_number: index + 1,
        id: station.id,
        pc_code: station.pc_code || 0,
        ac_code: station.ac_code,
        ac_name: station.ac_name || `AC ${station.ac_code}`,
        polling_station_no: station.polling_station_no,
        polling_station_name: station.polling_station_name,
        polling_station_name_l2: station.polling_station_name_l2 || '',
        gps_lng: station.gps_lng || '',
        gps_lat: station.gps_lat || '',
        gps: station.gps || '',
        booth_no: station.booth_no || 0,
        valid_interview: station.valid_interview || 0,
        valid_interview_limit: station.valid_interview_limit || 0,
        gps_qc_required: station.gps_qc_required || 0,
        audio_qc_user_id: station.audio_qc_user_id || 0
      })),
      pagination: {
        current_page: parseInt(page as string),
        per_page: parseInt(limit as string),
        total_records: totalCount,
        total_pages: totalPages,
        has_next_page: parseInt(page as string) < totalPages,
        has_prev_page: parseInt(page as string) > 1
      }
    };

    return ResponseHelper.success(res, responseData, 'Master polling station data retrieved successfully');
  } catch (error) {
    logger.error('Master polling station data error', { error, userId: req.user?.id });
    return ResponseHelper.error(res, 'Failed to fetch master polling station data', 500);
  }
};

/**
 * @swagger
 * /api/dashboard/interview-detail/filter-options:
 *   get:
 *     summary: Get filter options for interview detail interface (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID
 *         example: 1
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code for filtering
 *         example: 123
 *     responses:
 *       200:
 *         description: Filter options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewFilterOptions'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewFilterOptions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id = 1, ac_code } = req.query;

    logger.info('Fetching interview filter options', { 
      userId: req.user?.id, 
      agency_id, 
      ac_code 
    });

    // Get interview dates
    const interviewDates = await executeAnalyticsQuery<{ interview_date: string }>(
      `SELECT DISTINCT interview_date
       FROM interview
       WHERE agency_id = ? AND interview_date IS NOT NULL
       ORDER BY interview_date DESC`,
      [parseInt(agency_id as string)]
    );

    // Get AC codes
    const acCodes = await executeAnalyticsQuery<{ ac_code: number; ac_name: string }>(
      `SELECT DISTINCT i.ac_code, ma.ac_name
       FROM interview i
       LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
       WHERE i.agency_id = ? AND i.ac_code != 0
       ORDER BY ma.ac_name ASC`,
      [parseInt(agency_id as string)]
    );

    // Get interviewer IDs
    let interviewerIds: { interviewer_id: string }[] = [];
    if (ac_code) {
      interviewerIds = await executeAnalyticsQuery<{ interviewer_id: string }>(
        `SELECT DISTINCT interviewer_id
         FROM interview
         WHERE agency_id = ? AND ac_code = ? AND interviewer_id IS NOT NULL
         ORDER BY interviewer_id ASC`,
        [parseInt(agency_id as string), parseInt(ac_code as string)]
      );
    }

    // Get polling stations
    let pollingStations: { ps_code: number; ps_name: string }[] = [];
    if (ac_code) {
      pollingStations = await executeAnalyticsQuery<{ ps_code: number; ps_name: string }>(
        `SELECT DISTINCT i.ps_code, mps.polling_station_name as ps_name
         FROM interview i
         LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no 
           AND i.ac_code = mps.ac_code
         WHERE i.agency_id = ? AND i.ac_code = ?
         ORDER BY i.ps_code ASC`,
        [parseInt(agency_id as string), parseInt(ac_code as string)]
      );
    }

    // Status options
    const statusOptions = [
      { value: 0, label: 'Invalid' },
      { value: 10, label: 'Valid' },
      { value: 20, label: 'Rejected' },
      { value: 30, label: 'GPS Check Pending' },
      { value: 40, label: 'Under QC' },
      { value: 50, label: 'GPS Check Passed' },
      { value: 60, label: 'QC Completed' },
      { value: 70, label: 'Under Re-QC' },
      { value: 80, label: 'Re-QC Completed' }
    ];

    // Audio QC Status options
    const audioQcStatusOptions = [
      { value: 0, label: 'Not Required' },
      { value: 1, label: 'Survey Conversation can be heard' },
      { value: 2, label: 'Complete Blank Audios' },
      { value: 3, label: 'Irrelevant Audios' },
      { value: 4, label: 'Only the Interviewer voice can be heard' },
      { value: 5, label: 'Interviewer acting as respondent' },
      { value: 6, label: 'Only Background voice' },
      { value: 7, label: 'Inconclusive' },
      { value: 8, label: 'Pre Recorded Audios' }
    ];

    const responseData = {
      interview_dates: interviewDates.map(item => item.interview_date),
      ac_codes: acCodes,
      interviewer_ids: interviewerIds.map(item => item.interviewer_id),
      polling_stations: pollingStations,
      status_options: statusOptions,
      audio_qc_status_options: audioQcStatusOptions
    };

    return ResponseHelper.success(res, responseData, 'Interview filter options retrieved successfully');

  } catch (error) {
    logger.error('Interview filter options error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/interview-detail/audio-files:
 *   get:
 *     summary: Get audio files for a specific interview (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *         example: 12345
 *         required: true
 *     responses:
 *       200:
 *         description: Audio files retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AudioFiles'
 *       404:
 *         description: Interview not found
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
export const getInterviewAudioFiles = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { server_id } = req.query;

    if (!server_id) {
      return ResponseHelper.error(res, 'Server ID is required', 400);
    }

    logger.info('Fetching interview audio files', { 
      userId: req.user?.id, 
      server_id 
    });

    // Get audio files from instance table
    const audioFiles = await executeAnalyticsQueryOne<{
      audio1: string;
    }>(
      `SELECT audio1
       FROM instance
       WHERE server_id = ?`,
      [parseInt(server_id as string)]
    );

    if (!audioFiles) {
      return ResponseHelper.error(res, `No audio files found for server_id: ${server_id}`, 404);
    }

    // Parse audio files
    const audio1Files = audioFiles.audio1 ? audioFiles.audio1.split(',').filter(file => file.trim()) : [];

    const responseData = {
      server_id: parseInt(server_id as string),
      audio_files: {
        audio1: audio1Files
      },
      total_files: audio1Files.length
    };

    return ResponseHelper.success(res, responseData, 'Audio files retrieved successfully');

  } catch (error) {
    logger.error('Interview audio files error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/interview-detail/gps-data:
 *   get:
 *     summary: Get GPS data for a specific interview (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *         example: 12345
 *         required: true
 *     responses:
 *       200:
 *         description: GPS data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GPSData'
 *       404:
 *         description: Interview not found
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
export const getInterviewGPSData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { server_id } = req.query;

    if (!server_id) {
      return ResponseHelper.error(res, 'Server ID is required', 400);
    }

    logger.info('Fetching interview GPS data', { 
      userId: req.user?.id, 
      server_id 
    });

    // Get GPS data
    const gpsData = await executeAnalyticsQueryOne<{
      server_id: number;
      gps: string;
      gps_lat: number;
      gps_lng: number;
      gps_accuracy: number;
      status: number;
      app_instance_id: number;
      start_time: string;
      interview_date: string;
      ac_code: number;
      ps_code: number;
      interviewer_id: string;
    }>(
      `SELECT 
        server_id, 
        gps, 
        gps_lat, 
        gps_lng, 
        gps_accuracy, 
        status, 
        app_instance_id, 
        start_time,
        interview_date,
        ac_code,
        ps_code,
        interviewer_id
      FROM interview 
      WHERE server_id = ?`,
      [parseInt(server_id as string)]
    );

    if (!gpsData) {
      return ResponseHelper.error(res, `No GPS data found for server_id: ${server_id}`, 404);
    }

    // Get status value and marker color
    const statusValue = getStatusValue(gpsData.status);
    const markerColor = getMarkerColor(gpsData.status);

    const responseData = {
      server_id: gpsData.server_id,
      gps: gpsData.gps,
      gps_lat: gpsData.gps_lat,
      gps_lng: gpsData.gps_lng,
      gps_accuracy: gpsData.gps_accuracy,
      status: gpsData.status,
      status_value: statusValue,
      marker_color: markerColor,
      app_instance_id: gpsData.app_instance_id,
      start_time: gpsData.start_time,
      interview_date: gpsData.interview_date,
      ac_code: gpsData.ac_code,
      ps_code: gpsData.ps_code,
      interviewer_id: gpsData.interviewer_id
    };

    return ResponseHelper.success(res, responseData, 'GPS data retrieved successfully');

  } catch (error) {
    logger.error('Interview GPS data error', { error, userId: req.user?.id });
    next(error);
  }
};

// Helper function to get marker color based on status
function getMarkerColor(status: number): string {
  if (status === 10 || status === 30 || status === 40 || status === 50 || status === 60) {
    return 'green'; // Valid/QC Pending
  } else if (status === 20 || status === 11 || status === 12) {
    return 'red'; // Rejected
  } else {
    return 'blue'; // Other statuses
  }
}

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
    const totalPopulation = Object.values(summary.religion_groups).reduce((sum, group: any) => sum + group.population, 0);
    const totalSample = Object.values(summary.religion_groups).reduce((sum, group: any) => sum + group.sample, 0);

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
    const totalPopulation = Object.values(summary.social_categories).reduce((sum, group: any) => sum + group.population, 0);
    const totalSample = Object.values(summary.social_categories).reduce((sum, group: any) => sum + group.sample, 0);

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
 *           enum: [all, today, yesterday, day before yesterday, last 3 days, last 7 days, last 15 days, currentmonth, custom]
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
 *           enum: [ac, pc, polingstations, interviewer]
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: string
 *         description: Required for polingstations and interviewer levels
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
    if ((level === 'polingstations' || level === 'interviewer') && !ac_code) {
      return ResponseHelper.error(res, 'ac_code is required for polingstations and interviewer levels', 400);
    }

    const dateFilter = buildDateFilter(report_days as string);

    let query: string;
    let results: any[];

    // Build query based on level and type
    if (level === 'ac') {
      if (type === 'progress') {
        query = `
          SELECT 
            ac_code, 
            ac_name,
            pc_name,
            sc,
            muslim,
            300 as target_sample,
            (SELECT count(DISTINCT(interviewer_id)) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as interviewer,
            (SELECT count(DISTINCT(concat(ac_code, ps_code))) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as pscovered,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as total_interview,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (20, 25)) as invalid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 20) as reject_auto,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status = 25) as reject,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (30)) as interview_gps_pending,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code and status IN (60, 70)) as under_qc,
            (SELECT ROUND((count(CASE WHEN gender = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as female_per,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as without_phone_per,
            (SELECT ROUND((count(CASE WHEN social_category BETWEEN 1 AND 1000 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as sc_category_per,
            (SELECT ROUND((count(CASE WHEN religion = 2 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as muslim_category_per,
            (SELECT ROUND((count(CASE WHEN age BETWEEN 18 AND 24 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as age_18_24_per,
            (SELECT ROUND((count(CASE WHEN age >= 51 AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = record_table.ac_code) as age_50_above_per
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
    } else if (level === 'pc') {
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
    } else if (level === 'polingstations') {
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
          FROM master_polling_station as record_table
          WHERE ac_code = ${ac_code}
          ORDER BY ps_code
        `;
      }
    } else if (level === 'interviewer') {
      if (type === 'progress') {
        query = `
          SELECT 
            interviewer_id,
            1 as no_of_ac,
            (SELECT count(DISTINCT(concat(ac_code, ps_code))) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as pscovered,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (20, 25)) as invalid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (30)) as interview_gps_pending,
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
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (10, 30, 40, 50, 60, 70, 80)) as valid,
            (SELECT ROUND((count(CASE WHEN (mobile_no = '' OR mobile_no IS NULL) AND status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(server_id)), 1) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id) as valid_without_phone_per,
            (SELECT count(server_id) FROM interview WHERE ${dateFilter} and ac_code = ${ac_code} and interviewer_id = record_table.interviewer_id and status IN (60, 70)) as assign_to_audioqc,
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
      // Add calculated fields for progress report
      const constituencies = results.map((row, index) => {
        const count_after_termination_and_rejection = row.total_interview - (row.invalid + row.reject_auto);
        const failed = row.reject - row.reject_auto;
        const interview_gps_reject = 0; // This would need to be calculated based on GPS rejection status codes
        
        if (level === 'ac') {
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
            interview_gps_reject,
            valid: row.valid,
            failed,
            under_qc: row.under_qc || 0,
            female_per: row.female_per,
            without_phone_per: row.without_phone_per,
            sc: row.sc,
            sc_category_per: row.sc_category_per,
            muslim: row.muslim,
            muslim_category_per: row.muslim_category_per,
            age_18_24_per: row.age_18_24_per,
            age_50_above_per: row.age_50_above_per
          };
        } else if (level === 'pc') {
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
            counts_after_invalid_and_auto_reject: count_after_termination_and_rejection,
            valid: row.valid,
            reject: row.reject,
            under_qc: row.under_qc || 0,
            female_per: row.female_per,
            without_phone_per: row.without_phone_per,
            sc_category_per: row.sc_category_per,
            muslim_category_per: row.muslim_category_per,
            age_18_24_per: row.age_18_24_per,
            age_50_above_per: row.age_50_above_per
          };
        } else if (level === 'polingstations') {
          return {
            sr_no: index + 1,
            polling_station_name: `${row.ps_code}. ${row.ps_name} (${row.ac_code}_${row.ps_code})`,
            polling_station_no: `${row.ac_code}_${row.ps_code}`,
            ac_name: `${row.ac_name} (${row.ac_code})`,
            ac_code: row.ac_code.toString(),
            target_sample: row.target_sample,
            interviewer: row.interviewer,
            total_interview: row.total_interview,
            invalid: row.invalid,
            reject_auto: row.reject_auto,
            counts_after_invalid_and_auto_reject: count_after_termination_and_rejection,
            valid: row.valid,
            reject: row.reject,
            under_qc: row.under_qc || 0,
            female_per: row.female_per,
            without_phone_per: row.without_phone_per,
            sc_category_per: row.sc_category_per,
            muslim_category_per: row.muslim_category_per,
            age_18_24_per: row.age_18_24_per,
            age_50_above_per: row.age_50_above_per
          };
        } else if (level === 'interviewer') {
          return {
            sr_no: index + 1,
            interviewer_id: row.interviewer_id.toString(),
            no_of_ac: row.no_of_ac,
            pscovered: row.pscovered,
            total_interview: row.total_interview,
            invalid: row.invalid,
            reject_auto: row.reject_auto,
            counts_after_invalid_and_auto_reject: count_after_termination_and_rejection,
            valid: row.valid,
            reject: row.reject,
            under_qc: row.under_qc || 0,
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
      
      responseData = constituencies;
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
        if (level === 'ac') {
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
            reject_qc_audio_5: row.reject_qc_audio_5,
            reject_rta: row.reject_rta
          };
        } else if (level === 'pc') {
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
        } else if (level === 'polingstations') {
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
        } else if (level === 'interviewer') {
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

    return ResponseHelper.success(res, responseData, 'Progress report retrieved successfully');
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
 *                   type: object
 *                   properties:
 *                     ac_list:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: string
 *                           ac_name:
 *                             type: string
 *                           acnameandcode:
 *                             type: string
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
      ORDER BY ac_name ASC
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: string;
      ac_name: string;
      acnameandcode: string;
    }>(query);

    const responseData = {
      ac_list: results
    };

    logger.info('AC list for dropdown retrieved successfully', { 
      userId: req.user?.id,
      totalACs: results.length
    });

    return ResponseHelper.success(res, responseData, 'AC list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching AC list for dropdown:', { error, userId: req.user?.id });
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
 *                 data:
 *                   type: object
 *                   properties:
 *                     agencies:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           serial_number:
 *                             type: integer
 *                             description: Serial number
 *                           id:
 *                             type: integer
 *                             description: Agency ID
 *                           agency_name:
 *                             type: string
 *                             description: Agency name
 *                           user_id:
 *                             type: integer
 *                             description: User ID
 *                           username:
 *                             type: string
 *                             description: Username
 *                           qa_id:
 *                             type: integer
 *                             description: QA ID
 *                           status:
 *                             type: integer
 *                             description: Status (1=Active, 0=Inactive)
 *                           show_second_level_column:
 *                             type: integer
 *                             description: Show second level column flag
 *                           data_send_for_reqc:
 *                             type: integer
 *                             description: Data send for Re-QC flag
 *                           qc_agency_id:
 *                             type: integer
 *                             description: QC Agency ID
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                             description: Creation timestamp
 *                           created_by:
 *                             type: integer
 *                             description: Created by user ID
 *                           updated_at:
 *                             type: string
 *                             format: date-time
 *                             description: Last update timestamp
 *                           updated_by:
 *                             type: integer
 *                             description: Updated by user ID
 *                           account:
 *                             type: integer
 *                             description: Account count
 *                           totalinterview:
 *                             type: integer
 *                             description: Total interviews count
 *                           totalinterviewvalid:
 *                             type: integer
 *                             description: Valid interviews count
 *                           totalinterviewreject:
 *                             type: integer
 *                             description: Rejected interviews count
 *                           totalinterviewunderqc:
 *                             type: integer
 *                             description: Under QC interviews count
 *                     total_agencies:
 *                       type: integer
 *                       description: Total number of agencies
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

    const results = await executeAnalyticsQuery<any>(query);

    const responseData = {
      agencies: results.map((row, index) => ({
        serial_number: index + 1,
        id: row.id,
        agency_name: row.agency_name,
        user_id: row.user_id,
        username: row.username,
        qa_id: row.qa_id,
        status: row.status,
        show_second_level_column: row.show_second_level_column,
        data_send_for_reqc: row.data_send_for_reqc,
        qc_agency_id: row.qc_agency_id,
        created_at: row.created_at,
        created_by: row.created_by,
        updated_at: row.updated_at,
        updated_by: row.updated_by,
        account: row.account,
        totalinterview: row.totalinterview,
        totalinterviewvalid: row.totalinterviewvalid,
        totalinterviewreject: row.totalinterviewreject,
        totalinterviewunderqc: row.totalinterviewunderqc
      })),
      total_agencies: results.length
    };

    logger.info('Agency list retrieved successfully', { 
      userId: req.user?.id,
      totalAgencies: results.length
    });

    return ResponseHelper.success(res, responseData, 'Agency list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching agency list:', { error, userId: req.user?.id });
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
      SELECT COUNT(*) as total_ac_count 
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

// ==================== BROADCAST ENDPOINTS ====================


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
 *               $ref: '#/components/schemas/BroadcastLogDetail'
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

    const query = `
      SELECT 
        id,
        broadcast_id,
        message,
        sent_at,
        status,
        created_at
      FROM broadcast_log
      WHERE DATE(created_at) = CURDATE()
      ORDER BY created_at DESC
    `;

    const results = await executeAnalyticsQuery<any>(query);

    const responseData = {
      broadcast_logs: results,
      total_logs: results.length,
      date: new Date().toISOString().split('T')[0]
    };

    logger.info('Broadcast log details retrieved successfully', { 
      userId: req.user?.id,
      totalLogs: results.length
    });

    return ResponseHelper.success(res, responseData, 'Broadcast log details retrieved successfully');
  } catch (error) {
    logger.error('Error fetching broadcast log details:', { error, userId: req.user?.id });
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
