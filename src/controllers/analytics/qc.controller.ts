import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { executeAnalyticsQueryOne, executeAnalyticsQuery } from '@/database/analytics';

/**
 * QC Controller
 * PRIMARY USED IN PMT DASHBOARD - Quality Control and Re-QC reports
 */

/**
 * @swagger
 * /api/qc/fail-report:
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
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code for filtering
 *         example: 1
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: string
 *         description: Polling Station code for filtering
 *         example: "PS001"
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID for filtering
 *         example: "INT001"
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for filtering (YYYY-MM-DD)
 *         example: "2025-01-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for filtering (YYYY-MM-DD)
 *         example: "2025-12-31"
 *     responses:
 *       200:
 *         description: QC Fail Report retrieved successfully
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
 *                     qc_fail_report:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           row_label:
 *                             type: string
 *                           audio1_status:
 *                             type: integer
 *                           completed_interviews:
 *                             type: integer
 *                           passed:
 *                             type: integer
 *                           rejected:
 *                             type: integer
 *                           rejected_at_qc_audio_status:
 *                             type: integer
 *                           reject_on_not_matched_logic:
 *                             type: integer
 *                           reject_on_gender:
 *                             type: integer
 *                           reject_on_caste:
 *                             type: integer
 *                           reject_on_2025_pref_party:
 *                             type: integer
 *                           reject_on_2020_ae_party:
 *                             type: integer
 *                           reject_on_2024_pe_party:
 *                             type: integer
 *                           no_audio:
 *                             type: integer
 *                     grand_total:
 *                       type: object
 *                       properties:
 *                         completed_interviews:
 *                           type: integer
 *                         passed:
 *                           type: integer
 *                         rejected:
 *                           type: integer
 *                         rejected_at_qc_audio_status:
 *                           type: integer
 *                         reject_on_not_matched_logic:
 *                           type: integer
 *                         reject_on_gender:
 *                           type: integer
 *                         reject_on_caste:
 *                           type: integer
 *                         reject_on_2025_pref_party:
 *                           type: integer
 *                         reject_on_2020_ae_party:
 *                           type: integer
 *                         reject_on_2024_pe_party:
 *                           type: integer
 *                         no_audio:
 *                           type: integer
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQCFailReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 
      agency_id, 
      ac_code, 
      ps_code, 
      interviewer_id, 
      start_date, 
      end_date 
    } = req.query;
    
    const agencyId = agency_id ? parseInt(agency_id as string) : 1;

    logger.info('Fetching QC Fail Report', { 
      userId: req.user?.id, 
      agencyId,
      ac_code,
      ps_code,
      interviewer_id,
      start_date,
      end_date
    });

    const qcData = await getQCFailReportData(agencyId, {
      ac_code: ac_code ? parseInt(ac_code as string) : undefined,
      ps_code: ps_code as string,
      interviewer_id: interviewer_id as string,
      start_date: start_date as string,
      end_date: end_date as string
    });

    return ResponseHelper.success(res, qcData, 'QC Fail Report retrieved successfully');

  } catch (error) {
    logger.error('QC Fail Report error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc/re-qc-fail-report:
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
    const { 
      agency_id, 
      ac_code, 
      ps_code, 
      interviewer_id, 
      start_date, 
      end_date 
    } = req.query;
    
    const agencyId = agency_id ? parseInt(agency_id as string) : 1;

    logger.info('Fetching Re-QC Fail Report', { 
      userId: req.user?.id, 
      agencyId,
      ac_code,
      ps_code,
      interviewer_id,
      start_date,
      end_date
    });

    const reqcData = await getReQCFailReportData(agencyId, {
      ac_code: ac_code ? parseInt(ac_code as string) : undefined,
      ps_code: ps_code as string,
      interviewer_id: interviewer_id as string,
      start_date: start_date as string,
      end_date: end_date as string
    });

    return ResponseHelper.success(res, reqcData, 'Re-QC Fail Report retrieved successfully');

  } catch (error) {
    logger.error('Re-QC Fail Report error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc/combined-report:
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
    const { 
      agency_id, 
      ac_code, 
      ps_code, 
      interviewer_id, 
      start_date, 
      end_date 
    } = req.query;
    
    const agencyId = agency_id ? parseInt(agency_id as string) : 1;

    logger.info('Fetching Combined QC Report', { 
      userId: req.user?.id, 
      agencyId,
      ac_code,
      ps_code,
      interviewer_id,
      start_date,
      end_date
    });

    const filters = {
      ac_code: ac_code ? parseInt(ac_code as string) : undefined,
      ps_code: ps_code as string,
      interviewer_id: interviewer_id as string,
      start_date: start_date as string,
      end_date: end_date as string
    };

    // Get QC Fail Report data
    const qcData = await getQCFailReportData(agencyId, filters);
    
    // Get Re-QC Fail Report data  
    const reqcData = await getReQCFailReportData(agencyId, filters);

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
async function getQCFailReportData(agencyId: number, filters: {
  ac_code?: number;
  ps_code?: string;
  interviewer_id?: string;
  start_date?: string;
  end_date?: string;
} = {}) {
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

  // Build WHERE clause with filters
  let whereClause = 'WHERE agency_id = ?';
  const queryParams: any[] = [agencyId];

  if (filters.ac_code) {
    whereClause += ' AND ac_code = ?';
    queryParams.push(filters.ac_code);
  }

  if (filters.ps_code) {
    whereClause += ' AND ps_code = ?';
    queryParams.push(filters.ps_code);
  }

  if (filters.interviewer_id) {
    whereClause += ' AND interviewer_id = ?';
    queryParams.push(filters.interviewer_id);
  }

  if (filters.start_date) {
    whereClause += ' AND interview_date >= ?';
    queryParams.push(filters.start_date);
  }

  if (filters.end_date) {
    whereClause += ' AND interview_date <= ?';
    queryParams.push(filters.end_date);
  }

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
    
    // Get completed interviews for this audio status from database
    // Using exact SQL query from your specification
    const completedQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2
    `;
    const completedResult = await executeAnalyticsQueryOne<{count: number}>(
      completedQuery, 
      [agencyId, statusNum]
    );

    // Get passed interviews for this audio status from database
    // Using exact SQL query from your specification
    const passedQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 1
    `;
    const passedResult = await executeAnalyticsQueryOne<{count: number}>(
      passedQuery, 
      [agencyId, statusNum]
    );

    // Get rejected interviews from database
    // Using exact SQL query from your specification
    const rejectedQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2
    `;
    const rejectedResult = await executeAnalyticsQueryOne<{count: number}>(
      rejectedQuery, 
      [agencyId, statusNum]
    );

    // Get rejection breakdown by level from database
    const rejectionBreakdown: Record<string, number> = {};
    
    // For now, set all rejection levels to 0 as we don't have specific rejection level columns
    // This can be updated when the database schema includes rejection level details
    rejectionBreakdown.rejection_level_1 = 0;
    rejectionBreakdown.rejection_level_2 = 0;
    rejectionBreakdown.rejection_level_3 = 0;
    rejectionBreakdown.rejection_level_4 = 0;
    rejectionBreakdown.rejection_level_5 = 0;
    rejectionBreakdown.rejection_level_6 = 0;
    rejectionBreakdown.rejection_level_7 = 0;

    // Get no audio count from database
    // Using exact SQL query from your specification
    const noAudioQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND audio1_status = ? AND audio_qc = 2 AND audio_qc_status = 2 AND audio = 0
    `;
    const noAudioResult = await executeAnalyticsQueryOne<{count: number}>(
      noAudioQuery, 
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

    // Update grand totals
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
async function getReQCFailReportData(agencyId: number, filters: {
  ac_code?: number;
  ps_code?: string;
  interviewer_id?: string;
  start_date?: string;
  end_date?: string;
} = {}) {
  const audioReQCOptions = {
    1: "Survey conversation can be heard",
    2: "Complete Audio blank",
    3: "Irrelevant conversation",
    4: "Gender Mismatch"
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

  for (const [qc_recheck_audio_value, audio_reqc_status_label] of Object.entries(audioReQCOptions)) {
    const valueNum = parseInt(qc_recheck_audio_value);
    
    // Get Re-QC completed interviews using exact SQL query from specification
    const completedQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2
    `;
    const completedResult = await executeAnalyticsQueryOne<{count: number}>(
      completedQuery, 
      [agencyId, valueNum]
    );

    // Get Re-QC passed interviews using exact SQL query from specification
    const passedQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 1
    `;
    const passedResult = await executeAnalyticsQueryOne<{count: number}>(
      passedQuery, 
      [agencyId, valueNum]
    );

    // Get Re-QC rejected interviews using exact SQL query from specification
    const rejectedQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2
    `;
    const rejectedResult = await executeAnalyticsQueryOne<{count: number}>(
      rejectedQuery, 
      [agencyId, valueNum]
    );

    // Get Re-QC no audio rejected using exact SQL query from specification
    const noAudioQuery = `
      SELECT COUNT(server_id) as count 
      FROM interview 
      WHERE agency_id = ? AND qc_recheck_audio_value = ? AND qc_recheck_audio = 2 AND qc_recheck_status_audio = 2 AND audio = 0
    `;
    const noAudioResult = await executeAnalyticsQueryOne<{count: number}>(
      noAudioQuery, 
      [agencyId, valueNum]
    );

    const completedInterviews = completedResult?.count || 0;
    const passed = passedResult?.count || 0;
    const rejected = rejectedResult?.count || 0;
    const noAudio = noAudioResult?.count || 0;

    const rowData = {
      row_label: audio_reqc_status_label,
      audio1_status: valueNum,
      completed_interviews: completedInterviews,
      passed,
      rejected,
      rejected_at_reqc_audio_status: 0, // Set to 0 as we don't have specific rejection level columns
      reject_on_not_matched_logic: 0,
      reject_on_gender: 0,
      reject_on_caste: 0,
      reject_on_2025_pref_party: 0,
      reject_on_2020_ae_party: 0,
      reject_on_2024_pe_party: 0,
      no_audio: noAudio
    };

    reqcFailReport.push(rowData);

    // Update grand totals
    grandTotal.completed_interviews += completedInterviews;
    grandTotal.passed += passed;
    grandTotal.rejected += rejected;
    grandTotal.no_audio += noAudio;
  }

  return {
    reqc_fail_report: reqcFailReport,
    grand_total: grandTotal
  };
}
