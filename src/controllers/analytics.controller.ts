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
      whereConditions.push('i.agency_id = ?');
      queryParams.push(agency_id);
    }

    if (server_id) {
      whereConditions.push('i.server_id = ?');
      queryParams.push(parseInt(server_id as string));
    }

    if (interview_date) {
      whereConditions.push('i.interview_date LIKE ?');
      queryParams.push(`%${interview_date}%`);
    }

    if (ac_code) {
      whereConditions.push('i.ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (ps_code) {
      whereConditions.push('i.ps_code = ?');
      queryParams.push(ps_code as string);
    }

    if (interviewer_id) {
      whereConditions.push('i.interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (device_id) {
      whereConditions.push('i.device_id LIKE ?');
      queryParams.push(`%${device_id}%`);
    }

    if (status) {
      whereConditions.push('i.status = ?');
      queryParams.push(parseInt(status as string));
    }

    if (audio_qc_status) {
      whereConditions.push('i.audio_qc_status = ?');
      queryParams.push(parseInt(audio_qc_status as string));
    }

    if (mobile_no) {
      whereConditions.push('i.mobile_no LIKE ?');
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
