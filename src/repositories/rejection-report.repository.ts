import { executeAnalyticsQuery } from '@/database/analytics';
import { 
  RejectionReportQueryParams, 
  RejectionReportResponse,
  RejectionInterviewRecord,
  RejectionDBResult,
  QualityFilterInfo,
  LevelFilterInfo,
  DateRangeInfo,
  RejectionSummary,
  REJECTION_STATUS,
  REJECTION_REASONS,
  QUALITY_REPORT_STATUS,
  AUDIO_QC_OPTIONS,
  AUDIO_QC_RECHECKING_OPTIONS,
  AUDIO_FAIL_REASONS
} from '@/interfaces/rejection-report.interfaces';

/**
 * Rejection Report Repository
 * Handles database operations for rejection report data
 * Based on rejection_report_api.md specifications
 */
export class RejectionReportRepository {

  /**
   * Get rejection report with filtering and pagination
   */
  async getRejectionReport(params: RejectionReportQueryParams, agencyId?: number | null, isPpmUser?: boolean): Promise<RejectionReportResponse> {
    const filters = params;

    // Build the main query
    let query = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.ac_code,
        i.ps_code,
        i.interviewer_id,
        i.supervisor_id,
        i.user_id,
        i.respondent_name,
        i.mobile_no,
        i.status,
        i.status_reason_reject,
        i.total_duration,
        i.audio_duration,
        i.audio_qc_id,
        i.audio1_status,
        i.qc_recheck_status_audio,
        i.audio_qc_rejection_level,
        i.qc_id,
        i.audio_qc_complete_date,
        i.audio_qc_status,
        i.qc_audio_status,
        i.qc_q2,
        i.qc_q3,
        i.qc_q4,
        i.qc_q5,
        i.qc_q6,
        i.qc_q7,
        i.qc_q8,
        i.qc_q9,
        i.agency_id,
        i.device_id,
        i.start_time,
        i.end_time,
        i.created_at,
        i.updated_at,
        -- Related data from joins
        ac.ac_name,
        ac.district_name,
        ac.pc_name,
        ps.polling_station_name as ps_name,
        a.agency_name,
        -- Audio data from instance table
        inst.audio1
      FROM interview i
      LEFT JOIN master_ac ac ON i.ac_code = ac.ac_code
      LEFT JOIN master_polling_station ps ON i.ac_code = ps.ac_code AND i.ps_code = ps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE i.status = ?
    `;

    // Use provided status or default to rejected status (20)
    const statusFilter = filters.status || REJECTION_STATUS.REJECT;
    const queryParams: any[] = [statusFilter];
    const whereConditions: string[] = [];

    // Apply date range filters
    this.applyDateRangeFilter(filters, whereConditions, queryParams);

    // Apply level-based filters
    this.applyLevelFilters(filters, whereConditions, queryParams);

    // Apply quality status filters
    if (filters.qualityreportstatus) {
      this.applyQualityStatusFilter(filters.qualityreportstatus, whereConditions, queryParams);
    }

    // Apply search filters
    if (filters.server_id !== undefined) {
      whereConditions.push('i.server_id = ?');
      queryParams.push(filters.server_id);
    }

    if (filters.mobile_no !== undefined) {
      whereConditions.push('i.mobile_no = ?');
      queryParams.push(filters.mobile_no);
    }

    // Apply audio fail reason filter
    if (filters.audio_fail_reason !== undefined) {
      this.applyAudioFailReasonFilter(filters.audio_fail_reason, whereConditions, queryParams);
    }

    // Add agency filter if provided - same approach as other components
    if (!isPpmUser && agencyId !== undefined && agencyId !== null) {
      whereConditions.push('i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ?)');
      queryParams.push(agencyId);
    }

    // Add WHERE conditions to query
    if (whereConditions.length > 0) {
      query += ' AND ' + whereConditions.join(' AND ');
    }

    // Add sorting
    query += ' ORDER BY i.interview_date DESC, i.server_id ASC';

    // Get total count first (without pagination)
    const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) as total FROM');
    const countResult = await executeAnalyticsQuery(countQuery, queryParams) as any[];
    const totalCount = countResult[0]?.total || 0;

    // Apply pagination
    const page = filters.page || 1;
    const perPage = Math.min(filters.per_page || 25, 1000); // Default 25, max 1000
    const offset = (page - 1) * perPage;
    
    query += ` LIMIT ${perPage} OFFSET ${offset}`;

    // Execute main query
    const results = await executeAnalyticsQuery(query, queryParams) as RejectionDBResult[];

    // Transform results
    const interviews = results.map(row => this.transformRejectionRecord(row));

    // Build response
    const totalPages = Math.ceil(totalCount / perPage);
    const response: RejectionReportResponse = {
      interviews,
      pagination: {
        current_page: page,
        per_page: perPage,
        total_count: totalCount,
        total_pages: totalPages
      },
      filters_applied: filters,
      sorting: {
        field: 'interview_date',
        direction: 'DESC'
      }
    };

    // Add quality filter info if applicable
    if (filters.qualityreportstatus) {
      response.quality_filter = this.getQualityFilterInfo(filters.qualityreportstatus);
    }

    // Add level filter info if applicable
    if (filters.report_level) {
      response.level_filter = this.getLevelFilterInfo(filters);
    }

    // Add date range info if custom dates
    if (filters.report_days === 'custom' && filters.custom_date && filters.custom_date_end) {
      response.date_range = this.getDateRangeInfo(filters.custom_date, filters.custom_date_end);
    }

    // Add summary for custom date ranges
    if (filters.report_days === 'custom') {
      response.summary = await this.getRejectionSummary(filters, agencyId, isPpmUser);
    }

    return response;
  }

  /**
   * Apply date range filters to the query
   */
  private applyDateRangeFilter(filters: RejectionReportQueryParams, whereConditions: string[], queryParams: any[]): void {
    const reportDays = filters.report_days || 'all';

    switch (reportDays) {
      case 'today':
        whereConditions.push('i.interview_date = CURDATE()');
        break;
      case 'yesterday':
        whereConditions.push('i.interview_date = DATE_SUB(CURDATE(), INTERVAL 1 DAY)');
        break;
      case 'dby':
        whereConditions.push('i.interview_date = DATE_SUB(CURDATE(), INTERVAL 2 DAY)');
        break;
      case 'l3':
        whereConditions.push('i.interview_date >= DATE_SUB(CURDATE(), INTERVAL 3 DAY)');
        whereConditions.push('i.interview_date < CURDATE()');
        break;
      case 'l7':
        whereConditions.push('i.interview_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)');
        whereConditions.push('i.interview_date < CURDATE()');
        break;
      case 'l15':
        whereConditions.push('i.interview_date >= DATE_SUB(CURDATE(), INTERVAL 15 DAY)');
        whereConditions.push('i.interview_date < CURDATE()');
        break;
      case 'currentmonth':
        whereConditions.push('i.interview_date >= DATE_FORMAT(CURDATE(), "%Y-%m-01")');
        whereConditions.push('i.interview_date < CURDATE()');
        break;
      case 'custom':
        if (filters.custom_date) {
          whereConditions.push('i.interview_date >= ?');
          queryParams.push(filters.custom_date);
        }
        if (filters.custom_date_end) {
          whereConditions.push('i.interview_date <= ?');
          queryParams.push(filters.custom_date_end);
        }
        break;
      case 'all':
      default:
        whereConditions.push('i.interview_date <= CURDATE()');
        break;
    }
  }

  /**
   * Apply level-based filters to the query
   * Note: Level filters are optional - if report_level is specified but no specific
   * ac_code or interviewer_id is provided, all data at that level will be shown
   */
  private applyLevelFilters(filters: RejectionReportQueryParams, whereConditions: string[], queryParams: any[]): void {
    if (!filters.report_level || filters.report_level === '0') {
      // No level filtering - show all data
      return;
    }

    switch (filters.report_level) {
      case 'ac':
        // If ac_code is provided, filter by specific AC
        // If not provided, show all ACs (no additional filter applied)
        if (filters.ac_code) {
          whereConditions.push('i.ac_code = ?');
          queryParams.push(filters.ac_code);
        }
        // No ac_code means show all ACs - no filter applied
        break;
      case 'polingstation':
        // If ac_code is provided, filter by specific AC for polling station level
        // If not provided, show all polling stations across all ACs
        if (filters.ac_code) {
          whereConditions.push('i.ac_code = ?');
          queryParams.push(filters.ac_code);
        }
        // No ac_code means show all polling stations - no filter applied
        break;
      case 'interviewer':
        // If interviewer_id is provided, filter by specific interviewer
        // If not provided, show all interviewers
        if (filters.interviewer_id) {
          whereConditions.push('i.interviewer_id = ?');
          queryParams.push(filters.interviewer_id);
        }
        // No interviewer_id means show all interviewers - no filter applied
        break;
    }
  }

  /**
   * Apply audio fail reason filter to the query
   */
  private applyAudioFailReasonFilter(audioFailReason: string, whereConditions: string[], queryParams: any[]): void {
    // Map audio fail reason keys to their corresponding audio_qc_rejection_level and qc_audio_status combinations
    const audioFailReasonConditions: { [key: string]: string } = {
      'survey_conversation_gender': '(i.audio_qc_rejection_level = 2 AND i.qc_audio_status = 1)',
      'survey_conversation_upcoming': '(i.audio_qc_rejection_level = 3 AND i.qc_audio_status = 1)',
      'survey_conversation_2021_ae': '(i.audio_qc_rejection_level = 4 AND i.qc_audio_status = 1)',
      'survey_conversation_2024_election': '(i.audio_qc_rejection_level = 5 AND i.qc_audio_status = 1)',
      'no_conversation': '(i.audio_qc_rejection_level = 1 AND i.qc_audio_status = 2)',
      'irrelevant_conversation': '(i.audio_qc_rejection_level = 1 AND i.qc_audio_status = 3)',
      'interviewer_more_than_respondent_gender': '(i.audio_qc_rejection_level = 2 AND i.qc_audio_status = 4)',
      'interviewer_more_than_respondent_upcoming': '(i.audio_qc_rejection_level = 3 AND i.qc_audio_status = 4)',
      'interviewer_more_than_respondent_2021_ae': '(i.audio_qc_rejection_level = 4 AND i.qc_audio_status = 4)',
      'interviewer_more_than_respondent_2024_election': '(i.audio_qc_rejection_level = 5 AND i.qc_audio_status = 4)',
      'cannot_hear_response_clearly_gender': '(i.audio_qc_rejection_level = 2 AND i.qc_audio_status = 7)',
      'cannot_hear_response_clearly_upcoming': '(i.audio_qc_rejection_level = 3 AND i.qc_audio_status = 7)',
      'cannot_hear_response_clearly_2021_ae': '(i.audio_qc_rejection_level = 4 AND i.qc_audio_status = 7)',
      'cannot_hear_response_clearly_2024_election': '(i.audio_qc_rejection_level = 5 AND i.qc_audio_status = 7)',
      'survey_conversation_cannot_hear_previous': '(i.audio_qc_rejection_level = 1 AND i.qc_audio_status = 7)',
      'duplicate_audio': '(i.audio_qc_rejection_level = 1 AND i.qc_audio_status = 8)',
      'interviewer_acting_as_respondent': '(i.audio_qc_rejection_level = 1 AND i.qc_audio_status = 9)',
      'same_respondent_as_before': '(i.audio_qc_rejection_level = 1 AND i.qc_audio_status = 10)'
    };

    const condition = audioFailReasonConditions[audioFailReason];
    if (condition) {
      whereConditions.push(condition);
    }
  }

  /**
   * Apply quality status filters to the query
   */
  private applyQualityStatusFilter(qualityStatus: string, whereConditions: string[], queryParams: any[]): void {
    switch (qualityStatus) {
      case 'autorejectstatus':
        whereConditions.push(`i.status_reason_reject IN (${REJECTION_REASONS.MIN_TIME}, ${REJECTION_REASONS.REPEAT_MOBILE}, ${REJECTION_REASONS.OUT_OF_RANGE_POLING_STATION}, ${REJECTION_REASONS.NO_AUDIO_NO_PHONE})`);
        break;
      case 'shortinterviewstatus':
        whereConditions.push(`i.status_reason_reject = ${REJECTION_REASONS.MIN_TIME}`);
        break;
      case 'duplicatemobilenumberstatus':
        whereConditions.push(`i.status_reason_reject = ${REJECTION_REASONS.REPEAT_MOBILE}`);
        break;
      case 'noaudionomobilestatus':
        whereConditions.push(`i.status_reason_reject = ${REJECTION_REASONS.NO_AUDIO_NO_PHONE}`);
        break;
      case 'gpsrejectedstatus':
        whereConditions.push(`i.status_reason_reject IN (${REJECTION_REASONS.GPS}, ${REJECTION_REASONS.GPS_BULK})`);
        break;
      case 'autorejectedstatus':
        whereConditions.push(`(i.status_reason_reject = ${REJECTION_REASONS.AUDIO} OR i.audio_qc_status = ${REJECTION_REASONS.AUDIO_INCONCLUSIVE})`);
        break;
      case 'rtastatus':
        whereConditions.push(`i.status_reason_reject = ${REJECTION_REASONS.LESS_RTA}`);
        break;
      case 'reautorejectedstatus':
        whereConditions.push(`(i.status IN (20, 80) AND (i.status_reason_reject = ${REJECTION_REASONS.AUDIO} OR i.audio_qc_status = ${REJECTION_REASONS.AUDIO_INCONCLUSIVE}) AND i.qc_recheck_audio = 2)`);
        break;
      case 'qcrejectstatus':
        // whereConditions.push(`(i.outcome_color = 'red' AND i.status_reason_reject IN (${REJECTION_REASONS.QC_WRONG_NUMBER}, ${REJECTION_REASONS.QC_WRONG_NAME}, ${REJECTION_REASONS.QC_NO_INTERVIEW}, ${REJECTION_REASONS.QC_REFUSED}, ${REJECTION_REASONS.QC_NOT_ASKED}, ${REJECTION_REASONS.QC_OTHER_63}, ${REJECTION_REASONS.QC_OTHER_62}))`); // Column doesn't exist in MySQL
        break;
    }
  }

  /**
   * Transform database result to RejectionInterviewRecord
   */
  private transformRejectionRecord(row: RejectionDBResult): RejectionInterviewRecord {
    // Determine if this is an audio-related rejection
    const isAudioRejection = row.status_reason_reject === REJECTION_REASONS.AUDIO || 
                            row.status_reason_reject === REJECTION_REASONS.AUDIO_INCONCLUSIVE;
    
    return {
      server_id: row.server_id,
      interview_date: row.interview_date,
      ac_code: row.ac_code,
      ac_name: row.ac_name,
      district_name: row.district_name,
      pc_name: row.pc_name,
      ps_code: row.ps_code,
      ps_name: row.ps_name,
      interviewer_id: row.interviewer_id,
      supervisor_id: row.supervisor_id,
      user_id: row.user_id,
      respondent_name: row.respondent_name,
      mobile_no: row.mobile_no,
      status: row.status,
      status_reason_reject: row.status_reason_reject,
      fail_reason: this.getFailReason(row.status_reason_reject, row.audio_duration),
      total_duration: row.total_duration,
      interview_duration_human: this.formatDuration(row.audio_duration),
      audio_duration: row.audio_duration,
      audio_qc_id: isAudioRejection ? row.audio_qc_id : null,
      audio_fail_reason: isAudioRejection ? this.getAudioFailReason(row.audio_qc_rejection_level, row.qc_audio_status) : '',
      qc_remark: row.qc_q9 ? String(row.qc_q9) : '',
      audio1_status: row.audio1_status,
      audio1_status_label: isAudioRejection ? this.getAudio1StatusLabel(row.audio_qc_rejection_level, row.qc_audio_status) : '',
      qc_recheck_status_audio: row.qc_recheck_status_audio,
      qc_recheck_status_audio_label: this.getQCStatusLabel(row.qc_recheck_status_audio),
      audio_qc_rejection_level: row.audio_qc_rejection_level,
      qc_id: row.qc_id,
      audio_qc_complete_date: row.audio_qc_complete_date,
      audio_qc_status: row.audio_qc_status,
      qc_audio_status: row.qc_audio_status,
      qc_q2: row.qc_q2,
      qc_q3: row.qc_q3,
      qc_q4: row.qc_q4,
      qc_q5: row.qc_q5,
      qc_q6: row.qc_q6,
      qc_q7: row.qc_q7,
      qc_q8: row.qc_q8,
      qc_q9: row.qc_q9,
      // outcome_color: row.outcome_color, // Column doesn't exist in MySQL
      // qc_scenario_color: row.qc_scenario_color, // Column doesn't exist in MySQL
      qc_outcome: 'unknown', // this.getQCOutcome(row.outcome_color), // Column doesn't exist in MySQL
      agency_id: row.agency_id,
      agency_name: row.agency_name,
      device_id: row.device_id,
      start_time: row.start_time,
      end_time: row.end_time,
      created_at: row.created_at,
      updated_at: row.updated_at,
      
      // Availability flags
      audio_available: !!row.audio_qc_id,
      gps_available: row.status_reason_reject !== undefined && 
        [REJECTION_REASONS.GPS, REJECTION_REASONS.GPS_BULK, REJECTION_REASONS.OUT_OF_RANGE_POLING_STATION].includes(row.status_reason_reject as any),
      
      // Audio data
      audio1: row.audio1
    };
  }

  /**
   * Get quality filter information
   */
  private getQualityFilterInfo(qualityStatus: string): QualityFilterInfo {
    const statusInfo = QUALITY_REPORT_STATUS[qualityStatus as keyof typeof QUALITY_REPORT_STATUS];
    
    const statusCodes: number[] = [];
    switch (qualityStatus) {
      case 'autorejectstatus':
        statusCodes.push(REJECTION_REASONS.MIN_TIME, REJECTION_REASONS.REPEAT_MOBILE, REJECTION_REASONS.OUT_OF_RANGE_POLING_STATION, REJECTION_REASONS.NO_AUDIO_NO_PHONE);
        break;
      case 'shortinterviewstatus':
        statusCodes.push(REJECTION_REASONS.MIN_TIME);
        break;
      case 'duplicatemobilenumberstatus':
        statusCodes.push(REJECTION_REASONS.REPEAT_MOBILE);
        break;
      case 'noaudionomobilestatus':
        statusCodes.push(REJECTION_REASONS.NO_AUDIO_NO_PHONE);
        break;
      case 'gpsrejectedstatus':
        statusCodes.push(REJECTION_REASONS.GPS, REJECTION_REASONS.GPS_BULK);
        break;
      case 'autorejectedstatus':
        statusCodes.push(REJECTION_REASONS.AUDIO, REJECTION_REASONS.AUDIO_INCONCLUSIVE);
        break;
      case 'rtastatus':
        statusCodes.push(REJECTION_REASONS.LESS_RTA);
        break;
      case 'qcrejectstatus':
        statusCodes.push(REJECTION_REASONS.QC_WRONG_NUMBER, REJECTION_REASONS.QC_WRONG_NAME, REJECTION_REASONS.QC_NO_INTERVIEW, REJECTION_REASONS.QC_REFUSED, REJECTION_REASONS.QC_NOT_ASKED);
        break;
    }

    return {
      type: statusInfo || 'Unknown',
      description: `Interviews rejected due to ${statusInfo?.toLowerCase() || 'unknown reasons'}`,
      status_codes: statusCodes
    };
  }

  /**
   * Get level filter information
   */
  private getLevelFilterInfo(filters: RejectionReportQueryParams): LevelFilterInfo {
    const levelType = filters.report_level || 'all';
    let levelId: string | number | undefined;
    let description: string;

    switch (levelType) {
      case 'ac':
        levelId = filters.ac_code;
        description = filters.ac_code ? `AC Level (AC Code: ${filters.ac_code})` : 'AC Level (All ACs)';
        break;
      case 'interviewer':
        levelId = filters.interviewer_id;
        description = filters.interviewer_id ? `Interviewer Level (ID: ${filters.interviewer_id})` : 'Interviewer Level (All Interviewers)';
        break;
      case 'polingstation':
        levelId = filters.ac_code;
        description = filters.ac_code ? `Polling Station Level (AC Code: ${filters.ac_code})` : 'Polling Station Level (All Polling Stations)';
        break;
      default:
        description = 'All Levels';
    }

    return {
      type: description,
      level_id: levelId,
      total_rejections: 0 // This would be calculated from the actual results
    };
  }

  /**
   * Get date range information
   */
  private getDateRangeInfo(startDate: string, endDate: string): DateRangeInfo {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return {
      start_date: startDate,
      end_date: endDate,
      total_days: totalDays
    };
  }

  /**
   * Get rejection summary statistics
   */
  private async getRejectionSummary(filters: RejectionReportQueryParams, agencyId?: number | null, isPpmUser?: boolean): Promise<RejectionSummary> {
    // This would involve multiple queries to get different rejection categories
    // For now, returning a placeholder structure
    return {
      total_rejections: 0,
      system_failures: 0,
      gps_failures: 0,
      audio_qc_failures: 0,
      manual_rejections: 0
    };
  }

  /**
   * Helper methods for label transformation
   */
  private getFailReason(statusReasonReject?: number, audioDuration?: number): string {
    if (!statusReasonReject) return 'Unknown';
    
    // Match PHP getStatusvalue() method exactly
    if (statusReasonReject === REJECTION_REASONS.AUDIO) {
      return 'Rejected (Audio reject)';
    } else if (statusReasonReject === REJECTION_REASONS.MIN_TIME) {
      return `Rejected (Short Interview - ${audioDuration || 0} sec)`;
    } else if (statusReasonReject === REJECTION_REASONS.REPEAT_MOBILE) {
      return 'Rejected (Duplicate Mobile)';
    } else if (statusReasonReject === REJECTION_REASONS.GPS) {
      return 'Rejected (GPS cluster)';
    } else if (statusReasonReject === REJECTION_REASONS.GPS_BULK) {
      return 'Rejected (GPS cluster Bulk)';
    } else if (statusReasonReject === REJECTION_REASONS.QC_WRONG_NUMBER || statusReasonReject === REJECTION_REASONS.QC_WRONG_NAME) {
      return 'Rejected (WRONG_NAME)';
    } else if (statusReasonReject === REJECTION_REASONS.QC_NO_INTERVIEW || statusReasonReject === REJECTION_REASONS.QC_REFUSED || statusReasonReject === REJECTION_REASONS.QC_NOT_ASKED) {
      return 'Rejected (NO_INTERVIEW)';
    } else if (statusReasonReject === REJECTION_REASONS.AUDIO_INCONCLUSIVE) {
      return 'Rejected (Audio reject)';
    } else if (statusReasonReject === REJECTION_REASONS.LESS_RTA) {
      return 'N+W+RTA Rejected (Manually)';
    } else if (statusReasonReject === REJECTION_REASONS.NO_AUDIO_NO_PHONE) {
      return 'System Fail: No Audio';
    } else if (statusReasonReject === REJECTION_REASONS.OUT_OF_RANGE_POLING_STATION) {
      return 'System Fail: PS Out of Range';
    }
    
    return 'Unknown Rejection';
  }

  private getAudioFailReason(audioQcRejectionLevel?: number, qcAudioStatus?: number): string {
    if (!audioQcRejectionLevel || !qcAudioStatus) return '';
    
    // Use the combination of audio_qc_rejection_level and qc_audio_status to determine the fail reason
    const combination = `${audioQcRejectionLevel}_${qcAudioStatus}`;
    
    const combinationMap: { [key: string]: string } = {
      '2_1': AUDIO_FAIL_REASONS.survey_conversation_gender,
      '3_1': AUDIO_FAIL_REASONS.survey_conversation_upcoming,
      '4_1': AUDIO_FAIL_REASONS.survey_conversation_2021_ae,
      '5_1': AUDIO_FAIL_REASONS.survey_conversation_2024_election,
      '1_2': AUDIO_FAIL_REASONS.no_conversation,
      '1_3': AUDIO_FAIL_REASONS.irrelevant_conversation,
      '2_4': AUDIO_FAIL_REASONS.interviewer_more_than_respondent_gender,
      '3_4': AUDIO_FAIL_REASONS.interviewer_more_than_respondent_upcoming,
      '4_4': AUDIO_FAIL_REASONS.interviewer_more_than_respondent_2021_ae,
      '5_4': AUDIO_FAIL_REASONS.interviewer_more_than_respondent_2024_election,
      '2_7': AUDIO_FAIL_REASONS.cannot_hear_response_clearly_gender,
      '3_7': AUDIO_FAIL_REASONS.cannot_hear_response_clearly_upcoming,
      '4_7': AUDIO_FAIL_REASONS.cannot_hear_response_clearly_2021_ae,
      '5_7': AUDIO_FAIL_REASONS.cannot_hear_response_clearly_2024_election,
      '1_7': AUDIO_FAIL_REASONS.survey_conversation_cannot_hear_previous,
      '1_8': AUDIO_FAIL_REASONS.duplicate_audio,
      '1_9': AUDIO_FAIL_REASONS.interviewer_acting_as_respondent,
      '1_10': AUDIO_FAIL_REASONS.same_respondent_as_before
    };
    
    return combinationMap[combination] || '';
  }

  private getAudio1StatusLabel(audioQcRejectionLevel?: number, qcAudioStatus?: number): string {
    return this.getAudioFailReason(audioQcRejectionLevel, qcAudioStatus);
  }

  private getQCStatusLabel(status?: number): string {
    if (!status) return 'NA';
    
    // For audio recheck status, use the rechecking options
    if (status >= 1 && status <= 4) {
      return AUDIO_QC_RECHECKING_OPTIONS[status as keyof typeof AUDIO_QC_RECHECKING_OPTIONS] || 'Unknown';
    }
    
    const statusMap: { [key: number]: string } = {
      0: 'NA',
      1: 'Pass',
      2: 'Fail',
      3: 'Pending'
    };
    
    return statusMap[status] || 'Unknown';
  }

  private getQCOutcome(outcomeColor?: string): string {
    switch (outcomeColor) {
      case 'green':
        return 'Pass';
      case 'red':
        return 'Fail';
      case 'amber':
        return 'Pending';
      case 'blue':
        return 'Review';
      default:
        return 'Unknown';
    }
  }

  /**
   * Get all rejection report records without pagination for download
   */
  async getAllRejectionReportRecords(params: RejectionReportQueryParams, agencyId?: number | null, isPpmUser?: boolean): Promise<RejectionInterviewRecord[]> {
    const filters = params;

    // Build the main query (same as getRejectionReport but without pagination)
    let query = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.ac_code,
        i.ps_code,
        i.interviewer_id,
        i.supervisor_id,
        i.user_id,
        i.respondent_name,
        i.mobile_no,
        i.status,
        i.status_reason_reject,
        i.total_duration,
        i.audio_duration,
        i.audio_qc_id,
        i.audio1_status,
        i.qc_recheck_status_audio,
        i.audio_qc_rejection_level,
        i.qc_id,
        i.audio_qc_complete_date,
        i.audio_qc_status,
        i.qc_audio_status,
        i.qc_q2,
        i.qc_q3,
        i.qc_q4,
        i.qc_q5,
        i.qc_q6,
        i.qc_q7,
        i.qc_q8,
        i.qc_q9,
        i.agency_id,
        i.device_id,
        i.start_time,
        i.end_time,
        i.created_at,
        i.updated_at,
        -- Related data from joins
        ac.ac_name,
        ac.district_name,
        ac.pc_name,
        ps.polling_station_name as ps_name,
        a.agency_name,
        -- Audio data from instance table
        inst.audio1
      FROM interview i
      LEFT JOIN master_ac ac ON i.ac_code = ac.ac_code
      LEFT JOIN master_polling_station ps ON i.ac_code = ps.ac_code AND i.ps_code = ps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE i.status = ?
    `;

    // Use provided status or default to rejected status (20)
    const statusFilter = filters.status || REJECTION_STATUS.REJECT;
    const queryParams: any[] = [statusFilter];
    const whereConditions: string[] = [];

    // Apply date range filters
    this.applyDateRangeFilter(filters, whereConditions, queryParams);

    // Apply level-based filters
    this.applyLevelFilters(filters, whereConditions, queryParams);

    // Apply quality status filters
    if (filters.qualityreportstatus) {
      this.applyQualityStatusFilter(filters.qualityreportstatus, whereConditions, queryParams);
    }

    // Apply search filters
    if (filters.server_id !== undefined) {
      whereConditions.push('i.server_id = ?');
      queryParams.push(filters.server_id);
    }

    if (filters.mobile_no !== undefined) {
      whereConditions.push('i.mobile_no = ?');
      queryParams.push(filters.mobile_no);
    }

    // Apply audio fail reason filter
    if (filters.audio_fail_reason !== undefined) {
      this.applyAudioFailReasonFilter(filters.audio_fail_reason, whereConditions, queryParams);
    }

    // Add agency filter if provided - same approach as other components
    if (!isPpmUser && agencyId !== undefined && agencyId !== null) {
      whereConditions.push('i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ?)');
      queryParams.push(agencyId);
    }

    // Add WHERE conditions to query
    if (whereConditions.length > 0) {
      query += ' AND ' + whereConditions.join(' AND ');
    }

    // Add sorting
    query += ' ORDER BY i.interview_date DESC, i.server_id ASC';

    // Execute query without pagination
    const results = await executeAnalyticsQuery(query, queryParams) as RejectionDBResult[];

    // Transform results
    const interviews = results.map(row => this.transformRejectionRecord(row));

    return interviews;
  }

  /**
   * Convert seconds to human readable format (HH:MM:SS)
   */
  private formatDuration(seconds?: number): string {
    if (!seconds || seconds === 0) return '00:00:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}
