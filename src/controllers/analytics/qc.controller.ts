import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { executeAnalyticsQueryOne } from '@/database/analytics';

/**
 * QC Controller
 * PRIMARY USED IN PMT DASHBOARD - Quality Control and Re-QC reports
 */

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

    const qcData = await getQCFailReportData(agencyId);

    return ResponseHelper.success(res, qcData, 'QC Fail Report retrieved successfully');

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

    const reqcData = await getReQCFailReportData(agencyId);

    return ResponseHelper.success(res, reqcData, 'Re-QC Fail Report retrieved successfully');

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
 *         description: Combined QC Report retrieved successfully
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
    7: "Reject on 2024 PE party"
  };

  const reqcFailReport = [];
  const grandTotal = {
    completed_interviews: 0,
    passed: 0,
    rejected: 0,
    rejected_at_reqc_audio_status: 0,
    reject_on_not_matched_logic: 0,
    reject_on_gender: 0,
    reject_on_caste: 0,
    reject_on_2025_pref_party: 0,
    reject_on_2020_ae_party: 0,
    reject_on_2024_pe_party: 0,
    no_audio: 0
  };

  for (const [audio1_status, audio1_status_label] of Object.entries(audioReqcOptions)) {
    const statusNum = parseInt(audio1_status);
    
    const completedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_reqc = 2`,
      [agencyId, statusNum]
    );

    const passedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_reqc = 2 AND audio_reqc_status = 1`,
      [agencyId, statusNum]
    );

    const rejectedResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_reqc = 2 AND audio_reqc_status = 2`,
      [agencyId, statusNum]
    );

    const rejectionBreakdown: Record<string, number> = {};
    for (const levelKey of Object.keys(reqcRejectionLevelOptions)) {
      const levelResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(server_id) as count 
         FROM interview 
         WHERE agency_id = ? AND audio1_status = ? AND audio_reqc = 2 AND audio_reqc_status = 2 AND audio_reqc_rejection_level = ?`,
        [agencyId, statusNum, parseInt(levelKey)]
      );
      rejectionBreakdown[`rejection_level_${levelKey}`] = levelResult?.count || 0;
    }

    const noAudioResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(server_id) as count 
       FROM interview 
       WHERE agency_id = ? AND audio1_status = ? AND audio_reqc = 2 AND audio_reqc_status = 2 AND audio = 0`,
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
      rejected_at_reqc_audio_status: rejectionBreakdown.rejection_level_1,
      reject_on_not_matched_logic: rejectionBreakdown.rejection_level_2,
      reject_on_gender: rejectionBreakdown.rejection_level_3,
      reject_on_caste: rejectionBreakdown.rejection_level_4,
      reject_on_2025_pref_party: rejectionBreakdown.rejection_level_5,
      reject_on_2020_ae_party: rejectionBreakdown.rejection_level_6,
      reject_on_2024_pe_party: rejectionBreakdown.rejection_level_7,
      no_audio: noAudio
    };

    reqcFailReport.push(rowData);

    grandTotal.completed_interviews += completedInterviews;
    grandTotal.passed += passed;
    grandTotal.rejected += rejected;
    grandTotal.no_audio += noAudio;

    grandTotal.rejected_at_reqc_audio_status += rejectionBreakdown.rejection_level_1;
    grandTotal.reject_on_not_matched_logic += rejectionBreakdown.rejection_level_2;
    grandTotal.reject_on_gender += rejectionBreakdown.rejection_level_3;
    grandTotal.reject_on_caste += rejectionBreakdown.rejection_level_4;
    grandTotal.reject_on_2025_pref_party += rejectionBreakdown.rejection_level_5;
    grandTotal.reject_on_2020_ae_party += rejectionBreakdown.rejection_level_6;
    grandTotal.reject_on_2024_pe_party += rejectionBreakdown.rejection_level_7;
  }

  return {
    reqc_fail_report: reqcFailReport,
    grand_total: grandTotal
  };
}
