import { executeAnalyticsQuery } from '@/database/analytics';
import { 
  InterviewLogQueryParams, 
  InterviewRecord, 
  InterviewDetailResponse,
  InterviewLogResponse,
  InterviewDBResult,
  INTERVIEW_STATUS,
  QC_STATUS,
  AUDIO_QC_OPTIONS
} from '@/interfaces/interview-log.interfaces';

/**
 * Interview Log Repository
 * Handles database operations for interview log data
 */
export class InterviewLogRepository {

  /**
   * Get interview logs with filtering and pagination
   */
  async getInterviewLogs(params: InterviewLogQueryParams): Promise<InterviewLogResponse> {
    const {
      ...filters
    } = params;

    const page = 1;
    const limit = 50;
    const offset = (page - 1) * limit;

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
        i.audio_1_quality,
        i.qc_recheck_audio_value,
        i.qc_scenario,
        i.qc_scenario_color,
        i.outcome_color,
        i.qc_id,
        i.broadcast_call_report,
        i.broadcast_status,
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
        a.agency_name
      FROM interview i
      LEFT JOIN master_ac ac ON i.ac_code = ac.ac_code
      LEFT JOIN master_polling_station ps ON i.ac_code = ps.ac_code AND i.ps_code = ps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      WHERE 1=1
    `;

    const queryParams: any[] = [];
    const whereConditions: string[] = [];

    // Apply exact match filters
    if (filters.server_id !== undefined) {
      whereConditions.push('i.server_id = ?');
      queryParams.push(filters.server_id);
    }

    if (filters.agency_id !== undefined) {
      whereConditions.push('i.agency_id = ?');
      queryParams.push(filters.agency_id);
    }

    if (filters.ac_code !== undefined) {
      whereConditions.push('i.ac_code = ?');
      queryParams.push(filters.ac_code);
    }

    if (filters.ps_code !== undefined) {
      whereConditions.push('i.ps_code = ?');
      queryParams.push(filters.ps_code);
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

    if (filters.status !== undefined) {
      whereConditions.push('i.status = ?');
      queryParams.push(filters.status);
    }

    if (filters.audio_qc !== undefined) {
      whereConditions.push('i.audio_qc = ?');
      queryParams.push(filters.audio_qc);
    }

    if (filters.audio_qc_status !== undefined) {
      whereConditions.push('i.audio_qc_status = ?');
      queryParams.push(filters.audio_qc_status);
    }

    if (filters.audio1_status !== undefined) {
      whereConditions.push('i.audio1_status = ?');
      queryParams.push(filters.audio1_status);
    }

    if (filters.qc_recheck_status_audio !== undefined) {
      whereConditions.push('i.qc_recheck_status_audio = ?');
      queryParams.push(filters.qc_recheck_status_audio);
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

    if (filters.outcome_color !== undefined) {
      whereConditions.push('i.outcome_color = ?');
      queryParams.push(filters.outcome_color);
    }

    if (filters.qc_scenario_color !== undefined) {
      whereConditions.push('i.qc_scenario_color = ?');
      queryParams.push(filters.qc_scenario_color);
    }

    if (filters.over_achievement !== undefined) {
      whereConditions.push('i.over_achievement = ?');
      queryParams.push(filters.over_achievement);
    }

    // Apply LIKE filters for partial matching
    if (filters.interview_date !== undefined) {
      whereConditions.push('i.interview_date LIKE ?');
      queryParams.push(`%${filters.interview_date}%`);
    }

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

    // Add WHERE conditions to query
    if (whereConditions.length > 0) {
      query += ' AND ' + whereConditions.join(' AND ');
    }

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total_count
      FROM interview i
      LEFT JOIN master_ac ac ON i.ac_code = ac.ac_code
      LEFT JOIN master_polling_station ps ON i.ac_code = ps.ac_code AND i.ps_code = ps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      WHERE 1=1
      ${whereConditions.length > 0 ? ' AND ' + whereConditions.join(' AND ') : ''}
    `;

    const countResult = await executeAnalyticsQuery(countQuery, queryParams) as { total_count: number }[];
    const totalCount = countResult[0]?.total_count || 0;

    // Add sorting and pagination
    query += ' ORDER BY i.interview_date DESC, i.server_id ASC';
    query += ` LIMIT ${limit} OFFSET ${offset}`;

    // Execute main query
    const results = await executeAnalyticsQuery(query, queryParams) as InterviewDBResult[];

    // Transform results
    const interviews = results.map(row => this.transformInterviewRecord(row));

    return {
      interviews,
      pagination: {
        current_page: page,
        per_page: limit,
        total_count: totalCount,
        total_pages: Math.ceil(totalCount / limit)
      },
      filters_applied: filters,
      sorting: {
        field: 'interview_date',
        direction: 'DESC'
      }
    };
  }

  /**
   * Get single interview detail by server ID
   */
  async getInterviewDetail(serverId: number): Promise<InterviewDetailResponse | null> {
    const query = `
      SELECT 
        i.*,
        -- AC details
        ac.ac_name,
qc_idphoto_ps,limit        ac.district_name,
        ac.pc_name,
        -- Polling station details
        ps.polling_station_name as ps_name,
        ps.gps_lat,
        ps.gps_lng,
        -- Agency details
        a.agency_name,
        -- QC user details
        qcu.qc_user_name as audio_qc_user,
        tqcu.qc_user_name as tele_qc_user
      FROM interview i
      LEFT JOIN master_ac ac ON i.ac_code = ac.ac_code
      LEFT JOIN master_polling_station ps ON i.ac_code = ps.ac_code AND i.ps_code = ps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      LEFT JOIN qc_user qcu ON i.audio_qc_id = qcu.qc_id
      LEFT JOIN qc_user tqcu ON i.tele_qc_id = tqcu.qc_id
      WHERE i.server_id = ?
    `;

    const results = await executeAnalyticsQuery(query, [serverId]) as any[];
    
    if (results.length === 0) {
      return null;
    }

    const row = results[0];
    const interview = this.transformInterviewRecord(row);

    return {
      interview,
      related_data: {
        ac_details: {
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          district_name: row.district_name,
          pc_name: row.pc_name,
          agency_name: row.agency_name,
          sample_target: 0, // Would need additional query
          achieved_count: 0  // Would need additional query
        },
        polling_station: {
          ps_code: row.ps_code,
          ps_name: row.ps_name,
          gps_lat: row.gps_lat,
          gps_lng: row.gps_lng
        },
        qc_details: {
          audio_qc_user: row.audio_qc_user,
          audio_qc_date: row.audio_qc_date,
          audio_qc_complete_date: row.audio_qc_complete_date,
          tele_qc_user: row.tele_qc_user,
          tele_qc_date: row.tele_qc_date,
          tele_qc_complete_date: row.tele_qc_complete_date
        }
      }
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
      status_label: this.getStatusLabel(row.status),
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
      audio_1_quality: row.audio_1_quality,
      qc_recheck_audio_value: row.qc_recheck_audio_value,
      qc_scenario: row.qc_scenario,
      qc_scenario_color: row.qc_scenario_color,
      outcome_color: row.outcome_color,
      qc_outcome: this.getQCOutcome(row.audio_qc_status, row.tele_qc_status, row.gps_qc_status),
      qc_id: row.qc_id,
      
      // Broadcast
      broadcast_call_report: row.broadcast_call_report,
      broadcast_status: row.broadcast_status,
      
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
      audio_playback_available: true // Assume available if record exists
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
    return statusMap[status] || 'Unknown';
  }

  private getGenderLabel(gender?: number): string {
    if (gender === 1) return 'Male';
    if (gender === 2) return 'Female';
    return 'Unknown';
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
    return AUDIO_QC_OPTIONS[status as keyof typeof AUDIO_QC_OPTIONS] || 'Unknown';
  }

  private getQCOutcome(audioQCStatus?: number, teleQCStatus?: number, gpsQCStatus?: number): string {
    if (audioQCStatus === QC_STATUS.FAIL || teleQCStatus === QC_STATUS.FAIL || gpsQCStatus === QC_STATUS.FAIL) {
      return 'Fail';
    }
    if (audioQCStatus === QC_STATUS.PASS && teleQCStatus === QC_STATUS.PASS && gpsQCStatus === QC_STATUS.PASS) {
      return 'Pass';
    }
    return 'Pending';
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
}
