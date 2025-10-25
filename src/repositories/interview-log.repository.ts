import { executeAnalyticsQuery } from '@/database/analytics';
import { 
  InterviewLogQueryParams, 
  InterviewRecord, 
  InterviewLogResponse,
  InterviewDBResult,
  AudioDataResponse,
  INTERVIEW_STATUS,
  QC_STATUS,
  AUDIO_QC_OPTIONS,
  STATUS_REJECT_REASONS
} from '@/interfaces/interview-log.interfaces';

/**
 * Interview Log Repository
 * Handles database operations for interview log data
 */
export class InterviewLogRepository {

  /**
   * Get interview logs with filtering and pagination
   */
  async getInterviewLogs(params: InterviewLogQueryParams, agencyId?: number | null, isPpmUser?: boolean): Promise<InterviewLogResponse> {
    const {
      interview_date,
      custom_date,
      custom_date_end,
      page = 1,
      limit = 50,
      ...filters
    } = params;

    // Build base conditions for date filtering
    const baseConditions = this.buildBaseConditions(interview_date, custom_date, custom_date_end);

    // Build the main query
    let query = `
      SELECT 
        i.server_id,
        i.server_time,
        i.server_date,
        i.user_id,
        i.form_id,
        i.agency_id,
        i.interviewer_id,
        i.supervisor_id,
        i.interview_date,
        i.device_id,
        i.collect_device_id,
        i.start_time,
        i.end_time,
        i.ac_code,
        i.ps_code,
        i.respondent_name,
        i.mobile_no,
        i.gender,
        i.age,
        i.religion,
        i.social_category,
        i.locality_type,
        i.gps,
        i.gps_accuracy,
        i.photo_ps,
        i.photo_selfie,
        i.status,
        i.status_reason_reject,
        i.audio_qc,
        i.audio_qc_status,
        i.audio_qc_id,
        i.audio1_status,
        i.qc_recheck_status_audio,
        i.tele_qc,
        i.tele_qc_status,
        i.tele_qc_id,
        i.gps_qc_status,
        i.qc_id,
        i.sample_type,
        i.weight,
        i.over_achievement,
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
      WHERE ${baseConditions}
    `;

    const queryParams: any[] = [];
    const whereConditions: string[] = [];

    // Apply exact match filters
    if (filters.server_id !== undefined) {
      whereConditions.push('i.server_id = ?');
      queryParams.push(filters.server_id);
    }

    // Note: agency_id filter is handled by agencyFilter, so we skip it here to avoid duplication
    // if (filters.agency_id !== undefined) {
    //   whereConditions.push('i.agency_id = ?');
    //   queryParams.push(filters.agency_id);
    // }

    if (filters.ac_code !== undefined) {
      whereConditions.push('i.ac_code = ?');
      queryParams.push(filters.ac_code);
    }

    if (filters.ps_code !== undefined) {
      // Handle compound format like "1_109" or simple integer string
      if (typeof filters.ps_code === 'string' && filters.ps_code.includes('_')) {
        // Use the full compound format to match database storage
        whereConditions.push('i.ps_code = ?');
        queryParams.push(filters.ps_code);
      } else {
        // Simple integer string - convert to number for database comparison
        const psCode = parseInt(filters.ps_code.toString(), 10);
        if (!isNaN(psCode)) {
          whereConditions.push('i.ps_code = ?');
          queryParams.push(psCode);
        }
      }
    }

    if (filters.user_id !== undefined) {
      whereConditions.push('i.user_id = ?');
      queryParams.push(filters.user_id);
    }

    if (filters.interviewer_id !== undefined) {
      whereConditions.push('i.interviewer_id = ?');
      queryParams.push(filters.interviewer_id);
    }

    if (filters.mobile_no !== undefined) {
      whereConditions.push('i.mobile_no = ?');
      queryParams.push(filters.mobile_no);
    }

    if (filters.status !== undefined && filters.status.length > 0) {
      const placeholders = filters.status.map(() => '?').join(',');
      whereConditions.push(`i.status IN (${placeholders})`);
      queryParams.push(...filters.status);
    }

    if (filters.audio_qc !== undefined && filters.audio_qc.length > 0) {
      const placeholders = filters.audio_qc.map(() => '?').join(',');
      whereConditions.push(`i.audio_qc IN (${placeholders})`);
      queryParams.push(...filters.audio_qc);
    }

    if (filters.audio_qc_status !== undefined && filters.audio_qc_status.length > 0) {
      const placeholders = filters.audio_qc_status.map(() => '?').join(',');
      whereConditions.push(`i.audio_qc_status IN (${placeholders})`);
      queryParams.push(...filters.audio_qc_status);
    }

    if (filters.audio1_status !== undefined && filters.audio1_status.length > 0) {
      const placeholders = filters.audio1_status.map(() => '?').join(',');
      whereConditions.push(`i.audio1_status IN (${placeholders})`);
      queryParams.push(...filters.audio1_status);
    }

    if (filters.qc_recheck_status_audio !== undefined && filters.qc_recheck_status_audio.length > 0) {
      const placeholders = filters.qc_recheck_status_audio.map(() => '?').join(',');
      whereConditions.push(`i.qc_recheck_status_audio IN (${placeholders})`);
      queryParams.push(...filters.qc_recheck_status_audio);
    }

    if (filters.broadcast_status !== undefined) {
      whereConditions.push('i.broadcast_status = ?');
      queryParams.push(filters.broadcast_status);
    }

    if (filters.audio_1_quality !== undefined) {
      whereConditions.push('i.audio_1_quality = ?');
      queryParams.push(filters.audio_1_quality);
    }

    if (filters.qc_recheck_audio_value !== undefined) {
      whereConditions.push('i.qc_recheck_audio_value = ?');
      queryParams.push(filters.qc_recheck_audio_value);
    }

    if (filters.qc_scenario !== undefined) {
      whereConditions.push('i.qc_scenario = ?');
      queryParams.push(filters.qc_scenario);
    }

    // if (filters.outcome_color !== undefined) { // Column doesn't exist in MySQL
    //   whereConditions.push('i.outcome_color = ?');
    //   queryParams.push(filters.outcome_color);
    // }

    // if (filters.qc_scenario_color !== undefined) { // Column doesn't exist in MySQL
    //   whereConditions.push('i.qc_scenario_color = ?');
    //   queryParams.push(filters.qc_scenario_color);
    // }

    if (filters.over_achievement !== undefined) {
      whereConditions.push('i.over_achievement = ?');
      queryParams.push(filters.over_achievement);
    }

    // Apply LIKE filters for partial matching
    // Note: interview_date filtering is now handled by report_days in baseConditions

    if (filters.server_date !== undefined) {
      whereConditions.push('i.server_date LIKE ?');
      queryParams.push(`%${filters.server_date}%`);
    }

    if (filters.device_id !== undefined) {
      whereConditions.push('i.device_id LIKE ?');
      queryParams.push(`%${filters.device_id}%`);
    }

    if (filters.collect_device_id !== undefined) {
      whereConditions.push('i.collect_device_id LIKE ?');
      queryParams.push(`%${filters.collect_device_id}%`);
    }

    if (filters.broadcast_call_report !== undefined) {
      whereConditions.push('i.broadcast_call_report LIKE ?');
      queryParams.push(`%${filters.broadcast_call_report}%`);
    }

    // Add WHERE conditions to query (excluding agency filter for now)
    if (whereConditions.length > 0) {
      query += ' AND ' + whereConditions.join(' AND ');
    }

    // Add agency filter if provided - same approach as reports
    if (!isPpmUser && agencyId !== undefined && agencyId !== null) {
      query += ' AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ?)';
      queryParams.push(agencyId);
    }

    // Build count query for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM interview i
      LEFT JOIN master_ac ac ON i.ac_code = ac.ac_code
      LEFT JOIN master_polling_station ps ON i.ac_code = ps.ac_code AND i.ps_code = ps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE ${baseConditions}
      ${whereConditions.length > 0 ? 'AND ' + whereConditions.join(' AND ') : ''}
      ${!isPpmUser && agencyId !== undefined && agencyId !== null ? 'AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ?)' : ''}
    `;

    // Execute count query
    const countParams = [...queryParams];
    if (!isPpmUser && agencyId !== undefined && agencyId !== null) {
      countParams.push(agencyId);
    }
    const countResult = await executeAnalyticsQuery(countQuery, countParams) as any[];
    const totalCount = countResult[0]?.total || 0;

    // Calculate pagination
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(totalCount / limit);

    // Add sorting and pagination to main query
    query += ' ORDER BY i.interview_date DESC, i.server_id ASC';
    query += ` LIMIT ${limit} OFFSET ${offset}`;

    // Execute main query
    const results = await executeAnalyticsQuery(query, queryParams) as InterviewDBResult[];

    // Transform results
    const interviews = results.map(row => this.transformInterviewRecord(row));

    return {
      interviews,
      filters_applied: filters,
      sorting: {
        field: 'interview_date',
        direction: 'DESC'
      },
      pagination: {
        current_page: page,
        per_page: limit,
        total_count: totalCount,
        total_pages: totalPages
      }
    };
  }

  /**
   * Get audio data for specific server_id and audio parameter
   */
  async getAudioData(serverId: number, audioParam?: string): Promise<AudioDataResponse | null> {
    const query = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.device_id,
        i.interviewer_id,
        i.ps_code,
        i.status,
        i.status_reason_reject,
        ac.ac_name,
        inst.audio1
      FROM interview i
      LEFT JOIN master_ac ac ON i.ac_code = ac.ac_code
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE i.server_id = ?
    `;

    const results = await executeAnalyticsQuery(query, [serverId]) as any[];
    
    if (results.length === 0) {
      return null;
    }

    const row = results[0];
    return {
      ac_name: row.ac_name,
      ps_code: row.ps_code,
      server_id: row.server_id,
      interview_date: row.interview_date,
      device_id: row.device_id,
      interviewer_id: row.interviewer_id,
      status_label: this.getStatusLabelWithReason(
        row.status, 
        row.status_reason_reject ? Number(row.status_reason_reject) : undefined,
        undefined, // audio_duration - not available in database
        undefined, // distancefrompolingstation - not available in database
        undefined, // audio - not available in database
        row.interviewer_id,
        undefined // qc_recheck_audio_value - not available in database
      ),
      audio1: row.audio1
    };
  }

  /**
   * Transform database result to InterviewRecord
   */
  private transformInterviewRecord(row: InterviewDBResult): InterviewRecord {
    return {
      server_id: row.server_id,
      server_time: row.server_time,
      server_date: row.server_date,
      user_id: row.user_id,
      form_id: row.form_id,
      agency_id: row.agency_id,
      agency_name: row.agency_name,
      interviewer_id: row.interviewer_id,
      supervisor_id: row.supervisor_id,
      interview_date: row.interview_date,
      device_id: row.device_id,
      collect_device_id: row.collect_device_id,
      start_time: row.start_time,
      end_time: row.end_time,
      total_duration: this.calculateDuration(row.start_time, row.end_time),
      
      // Location details
      ac_code: row.ac_code,
      ac_name: row.ac_name,
      district_name: row.district_name,
      pc_name: row.pc_name,
      ps_code: row.ps_code,
      ps_name: row.ps_name,
      
      // Respondent details
      respondent_name: row.respondent_name,
      mobile_no: row.mobile_no,
      gender: row.gender,
      gender_label: this.getGenderLabel(row.gender),
      age: row.age,
      religion: row.religion,
      social_category: row.social_category,
      locality_type: row.locality_type,
      
      // GPS data
      gps: row.gps,
      gps_accuracy: row.gps_accuracy,
      
      // Photo status
      photo_ps: row.photo_ps,
      photo_selfie: row.photo_selfie,
      
      // Interview status
      status: row.status,
      status_label: this.getStatusLabelWithReason(
        row.status, 
        row.status_reason_reject ? Number(row.status_reason_reject) : undefined,
        undefined, // audio_duration - not available in database
        undefined, // distancefrompolingstation - not available in database
        undefined, // audio - not available in database
        row.interviewer_id,
        undefined // qc_recheck_audio_value - not available in database
      ),
      status_reason_reject: row.status_reason_reject,
      
      // QC Status
      audio_qc: row.audio_qc,
      audio_qc_label: this.getAudioQCLabel(row.audio_qc),
      audio_qc_status: row.audio_qc_status,
      audio_qc_status_label: this.getQCStatusLabel(row.audio_qc_status),
      audio_qc_id: row.audio_qc_id,
      audio1_status: row.audio1_status,
      audio1_status_label: this.getAudio1StatusLabel(row.audio1_status),
      qc_recheck_status_audio: row.qc_recheck_status_audio,
      qc_recheck_status_audio_label: this.getQCStatusLabel(row.qc_recheck_status_audio),
      
      // Tele QC
      tele_qc: row.tele_qc,
      tele_qc_status: row.tele_qc_status,
      tele_qc_id: row.tele_qc_id,
      
      // GPS QC
      gps_qc_status: row.gps_qc_status,
      
      // Additional QC fields
      audio_1_quality: undefined, // Not available in database
      qc_recheck_audio_value: undefined, // Not available in database
      qc_scenario: undefined, // Not available in database
      // qc_scenario_color: row.qc_scenario_color, // Column doesn't exist in MySQL
      // outcome_color: row.outcome_color, // Column doesn't exist in MySQL
      qc_outcome: this.getQCOutcome(row.audio_qc_status, row.tele_qc_status, row.gps_qc_status, row.status),
      qc_id: row.qc_id,
      
      // Broadcast
      broadcast_call_report: undefined, // Not available in database
      broadcast_status: undefined, // Not available in database
      
      // Sample info
      sample_type: row.sample_type || 'Sample',
      weight: row.weight || 1.0,
      over_achievement: row.over_achievement,
      
      // Timestamps
      created_at: row.created_at,
      updated_at: row.updated_at,
      
      // Availability flags
      gps_available: !!row.gps,
      ps_image_available: row.photo_ps === 1,
      selfie_image_available: row.photo_selfie === 1,
      audio_playback_available: true, // Assume available if record exists
      
      // Audio data
      audio1: row.audio1
    };
  }

  /**
   * Helper methods for label transformation
   */
  private getStatusLabel(status: number): string {
    const statusMap: { [key: number]: string } = {
      [INTERVIEW_STATUS.INVALID]: 'Terminated',
      [INTERVIEW_STATUS.VALID]: 'Valid',
      [INTERVIEW_STATUS.REJECT]: 'Rejected',
      [INTERVIEW_STATUS.RECEIVED]: 'GPS Check Pending',
      [INTERVIEW_STATUS.UNDER_QC]: 'Under QC',
      [INTERVIEW_STATUS.GPS_PASS]: 'GPS Check Passed',
      [INTERVIEW_STATUS.QC_COMPLETED]: 'QC Completed',
      [INTERVIEW_STATUS.UNDER_REQC]: 'Under Re-QC',
      [INTERVIEW_STATUS.REQC_COMPLETED]: 'Re-QC Completed',
      [INTERVIEW_STATUS.REMOVE_FROM_QC]: 'Remove From QC'
    };
    return statusMap[status] || '';
  }

  private getStatusLabelWithReason(status: number, reason?: number, audioDuration?: number, 
                                  distanceFromPollingStation?: number, audio?: number, 
                                  interviewerId?: string, qcRecheckAudioValue?: number): string {
    const statusMap: { [key: number]: string } = {
      [INTERVIEW_STATUS.VALID]: 'Valid',
      [INTERVIEW_STATUS.INVALID]: 'Terminated',
      [INTERVIEW_STATUS.REJECT]: 'Rejected',
      [INTERVIEW_STATUS.UNDER_QC]: 'Under QC',
      [INTERVIEW_STATUS.RECEIVED]: 'GPS Check Pending',
      [INTERVIEW_STATUS.GPS_PASS]: 'GPS Check Passed',
      [INTERVIEW_STATUS.QC_COMPLETED]: 'QC Completed',
      [INTERVIEW_STATUS.UNDER_REQC]: 'Under RE-QC',
      [INTERVIEW_STATUS.REQC_COMPLETED]: 'RE-QC Completed',
      [INTERVIEW_STATUS.REMOVE_FROM_QC]: 'Remove From QC'
    };

    if (!status) return '';

    let extra = '';
    
    // Only add extra details for specific statuses (20, 60, 80)
    if (status === INTERVIEW_STATUS.REJECT || status === INTERVIEW_STATUS.QC_COMPLETED || status === INTERVIEW_STATUS.REQC_COMPLETED) {
      
      // Special case for KL project
      // if (userAccessUrl === '/kl/poll202501') {
      //   if ((reason === 25 || reason === 36) && qcRecheckAudioValue) {
      //     extra = '(Audio Re-QC Reject)';
      //   }
      // }

      if (reason === 21) {
        // Short Interview with duration (if available)
        if (audioDuration) {
          extra = ` (Short Interview - ${audioDuration} sec)`;
        } else {
          extra = ' (Short Interview)';
        }
      } else if (reason === 22) {
        extra = ' (Duplicate Mobile)';
      } else if (reason === 61) {
        extra = ' (No response (ringing not attended/out of network, switched off etc))';
      } else if (reason === 26) {
        extra = ' (GPS out of range)';
      } else if (reason === 27) {
        extra = ' (GPS out of range- bulk)';
      } else if (reason === 31) {
        // Handle audio availability if available
        if (audio !== undefined && audio === 0) {
          extra = ' (Wrong Number/No Audio)';
        } else {
          extra = ' (Wrong Number)';
        }
      } else if (reason === 32) {
        extra = ' (Wrong Name)';
      } else if ([33, 34, 35, 63].includes(reason)) {
        extra = ' (NO_INTERVIEW)';
      } else if (reason === 62) {
        extra = ' (Refused)';
      } else if (reason === 39) {
        extra = ' (N+W+RTA)';
      } else if (reason === 24) {
        extra = ' (No Audio)';
      } else if (reason === 25 || reason === 36) {
        extra = ' (Audio reject)';
      } else if (reason === 50) {
        // Out of Range from PS with distance (if available)
        if (distanceFromPollingStation) {
          extra = ` (Out of Range from PS - ${distanceFromPollingStation} M)`;
        } else {
          extra = ' (Out of Range from PS)';
        }
      } else if (reason === 51) {
        extra = ' (Rejection due to more than 50% cancellation)';
      }

    }

    return statusMap[status] ? statusMap[status] + extra : '';
  }

  private getGenderLabel(gender?: number): string {
    if (gender === 1) return 'Male';
    if (gender === 2) return 'Female';
    return '';
  }

  private getAudioQCLabel(audioQC?: number): string {
    if (audioQC === 0) return 'NA';
    if (audioQC === 1) return 'Pending';
    if (audioQC === 2) return 'Completed';
    return 'Unknown';
  }

  private getQCStatusLabel(status?: number): string {
    const statusMap: { [key: number]: string } = {
      [QC_STATUS.NOT_REQUIRED]: 'NA',
      [QC_STATUS.PASS]: 'Pass',
      [QC_STATUS.FAIL]: 'Fail',
      [QC_STATUS.PENDING]: 'Pending'
    };
    return statusMap[status || 0] || 'Unknown';
  }

  private getAudio1StatusLabel(status?: number): string {
    if (!status || status === 0) return '';
    return AUDIO_QC_OPTIONS[status as keyof typeof AUDIO_QC_OPTIONS] || '';
  }

  private getStatusReasonRejectLabel(reason?: number): string {
    if (!reason) return '';
    return STATUS_REJECT_REASONS[reason as keyof typeof STATUS_REJECT_REASONS] || '';
  }

  private getQCOutcome(audioQCStatus?: number, teleQCStatus?: number, gpsQCStatus?: number, status?: number): string {
    
    // Determine screening label based on status
    const screeningLabel = this.getScreeningLabel(status);
    
    // If screening fails (status 0), return Fail
    if (screeningLabel === 'Fail') {
      return 'Fail';
    }

    // If under QC (status 30, 40, 50), return Pending
    if (status === INTERVIEW_STATUS.RECEIVED || status === INTERVIEW_STATUS.UNDER_QC || status === INTERVIEW_STATUS.GPS_PASS) {
      return 'Pending';
    }
    
    // Basic audio/tele QC logic
    if (audioQCStatus === QC_STATUS.FAIL || teleQCStatus === QC_STATUS.FAIL || gpsQCStatus === QC_STATUS.FAIL) {
      return 'Fail';
    }
    
    if (audioQCStatus === QC_STATUS.PASS && teleQCStatus === QC_STATUS.PASS && gpsQCStatus === QC_STATUS.PASS) {
      return 'Pass';
    }
    
    return 'Pending';
  }

  private getScreeningLabel(status?: number): string {
    if (status === INTERVIEW_STATUS.INVALID) {
      return 'Fail';
    }
    return 'Pass';
  }


  private calculateDuration(startTime?: string, endTime?: string): number {
    if (!startTime || !endTime) return 0;
    
    try {
      const start = new Date(`1970-01-01T${startTime}`);
      const end = new Date(`1970-01-01T${endTime}`);
      return Math.floor((end.getTime() - start.getTime()) / 1000);
    } catch {
      return 0;
    }
  }

  /**
   * Build base conditions for date filtering (same as reports repository)
   */
  private buildBaseConditions(interview_date?: string, custom_date?: string, custom_date_end?: string): string {
    let conditions = '1=1';

    // Date filtering based on interview_date
    if (interview_date && interview_date !== 'all') {
      switch (interview_date) {
        case 'today':
          conditions += ` AND interview_date = '${this.getDateString(0)}'`;
          break;
        case 'yesterday':
          conditions += ` AND interview_date = '${this.getDateString(-1)}'`;
          break;
        case 'dby': // day before yesterday
          conditions += ` AND interview_date = '${this.getDateString(-2)}'`;
          break;
        case 'custom':
          if (custom_date && custom_date_end) {
            conditions += ` AND interview_date >= '${custom_date}' AND interview_date <= '${custom_date_end}'`;
          }
          break;
        case 'l3': // last 3 days
          conditions += ` AND interview_date >= '${this.getDateString(-3)}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        case 'l7': // last 7 days
          conditions += ` AND interview_date >= '${this.getDateString(-7)}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        case 'l15': // last 15 days
          conditions += ` AND interview_date >= '${this.getDateString(-15)}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        case 'currentmonth':
          const firstDayOfMonth = new Date().toISOString().slice(0, 7) + '-01';
          conditions += ` AND interview_date >= '${firstDayOfMonth}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        default: // fallback to today
          conditions += ` AND interview_date = '${this.getDateString(0)}'`;
          break;
      }
    }

    return conditions;
  }

  /**
   * Get date string with offset (same as reports repository)
   */
  private getDateString(daysOffset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return date.toISOString().slice(0, 10);
  }
}
