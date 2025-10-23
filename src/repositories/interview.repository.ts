/**
 * Interview Repository
 * Database operations for Interview table
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { IInterviewFilters, IInterviewResponse, IInterviewItem, IPagination, IInterviewRepository } from '@/interfaces/interview.interfaces';
import { logger } from '@/utils/logger';

export class InterviewRepository implements IInterviewRepository {
  
  async getInterviews(filters: IInterviewFilters): Promise<IInterviewResponse> {
    try {
      const {
        status,
        gps_qc_status,
        audio_qc_status,
        audio_qc_complete_date,
        gps_qc_assigned_date,
        gps_qc_complete_date,
        audio_qc_assigned_date,
        server_id,
        ac_code,
        qc_id,
        ps_code,
        polling_station_no,
        gender,
        instance = 0,
        master_polling_station = 0,
        master_ac = 0,
        columns,
        limit = 50,
        page = 1,
        sort_by = 'server_id',
        sort_order = 'ASC'
      } = filters;

      // Build WHERE conditions
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      if (status !== undefined) {
        whereConditions.push('i.status = ?');
        queryParams.push(status);
      }

      if (gps_qc_status !== undefined) {
        whereConditions.push('i.gps_qc_status = ?');
        queryParams.push(gps_qc_status);
      }

      if (audio_qc_status !== undefined) {
        whereConditions.push('i.audio_qc_status = ?');
        queryParams.push(audio_qc_status);
      }

      if (audio_qc_complete_date) {
        whereConditions.push('i.audio_qc_complete_date = ?');
        queryParams.push(audio_qc_complete_date);
      }

      if (gps_qc_assigned_date) {
        whereConditions.push('i.gps_qc_assigned_date = ?');
        queryParams.push(gps_qc_assigned_date);
      }

      if (gps_qc_complete_date) {
        whereConditions.push('i.gps_qc_complete_date = ?');
        queryParams.push(gps_qc_complete_date);
      }

      if (audio_qc_assigned_date) {
        whereConditions.push('i.audio_qc_assigned_date = ?');
        queryParams.push(audio_qc_assigned_date);
      }

      if (server_id !== undefined) {
        whereConditions.push('i.server_id = ?');
        queryParams.push(server_id);
      }

      if (ac_code !== undefined) {
        whereConditions.push('i.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (qc_id !== undefined) {
        whereConditions.push('i.qc_id = ?');
        queryParams.push(qc_id);
      }

      if (ps_code) {
        whereConditions.push('i.ps_code = ?');
        queryParams.push(ps_code);
      }

      if (polling_station_no !== undefined) {
        whereConditions.push('i.polling_station_no = ?');
        queryParams.push(polling_station_no);
      }

      if (gender !== undefined) {
        whereConditions.push('i.gender = ?');
        queryParams.push(gender);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Build SELECT columns
      let selectColumns = this.buildSelectColumns(columns, instance, master_polling_station, master_ac);

      // Build JOIN clauses
      let joinClauses = '';
      if (instance === 1) {
        joinClauses += ' LEFT JOIN instance inst ON i.app_instance_id = inst.id';
      }
      if (master_polling_station === 1) {
        joinClauses += ' LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no AND i.ac_code = mps.ac_code';
      }
      if (master_ac === 1) {
        joinClauses += ' LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code';
      }

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM interview i
        ${joinClauses}
        ${whereClause}
      `;

      const countResult = await executeAnalyticsQueryOne<{total_count: number}>(countQuery, queryParams);
      const totalCount = countResult?.total_count || 0;

      // Calculate pagination
      const offset = (page - 1) * limit;
      const totalPages = Math.ceil(totalCount / limit);

      // Build main query
      const mainQuery = `
        SELECT ${selectColumns}
        FROM interview i
        ${joinClauses}
        ${whereClause}
        ORDER BY i.${sort_by} ${sort_order}
        LIMIT ${limit} OFFSET ${offset}
      `;

      logger.info('InterviewRepository: Executing query', { 
        query: mainQuery, 
        params: queryParams,
        filters: filters 
      });

      const results = await executeAnalyticsQuery<IInterviewItem>(mainQuery, queryParams);

      const pagination: IPagination = {
        current_page: page,
        total_pages: totalPages,
        total_count: totalCount,
        page_size: limit,
        has_next: page < totalPages,
        has_previous: page > 1
      };

      return {
        data: results,
        pagination
      };

    } catch (error) {
      logger.error('InterviewRepository: Error getting interviews', { error, filters });
      throw error;
    }
  }

  private buildSelectColumns(columns?: string, instance?: number, master_polling_station?: number, master_ac?: number): string {
    if (!columns) {
      // Default: all interview columns
      let selectColumns = `
        i.server_id, i.submission_token, i.server_time, i.server_date, i.user_id, i.form_version, i.app_id, i.app_instance_id,
        i.sample_type, i.form_id, i.agency_id, i.interviewer_id, i.supervisor_id, i.interview_date, i.device_id, i.collect_device_id,
        i.total_duration, i.screen_duration, i.imp_q_start, i.imp_q_end, i.total_duration_imp_q, i.audio, i.audio_duration,
        i.start_time, i.end_time, i.district_code, i.region_code, i.pc_code, i.ac_code, i.ps_code, i.polling_station_no,
        i.locality_type, i.agree, i.age, i.age_group, i.register_constituency, i.gender, i.religion, i.social_category,
        i.caste, i.education, i.occupation, i.respondent_name, i.share_mobile_no, i.mobile_no, i.contact_future,
        i.gps_lat, i.gps_lng, i.gps, i.gps_accuracy, i.photo_ps, i.photo_selfie, i.status, i.status_client, i.show_to_client,
        i.client_audio_qc_id, i.client_audio_qc_date, i.status_reason_reject, i.status_reason_onhold, i.over_achievement,
        i.over_achievement_category, i.timegap, i.distance, i.weight, i.nonweight, i.qc, i.qc_id, i.qc_agency_id, i.tele_qc,
        i.tele_qc_date, i.tele_qc_call_status, i.tele_qc_status, i.tele_qc_id, i.web_form_id, i.callid, i.tele_qc_complete_date,
        i.audio_qc, i.audio_qc_date, i.audio_qc_status, i.audio_qc_id, i.audio1_status, i.audio2_status, i.audio3_status,
        i.audio_qc_complete_date, i.manual_qc, i.status_change, i.manual_qc_asssign_date, i.gps_qc, i.gps_qc_status,
        i.gps_qc_date, i.gps_qc_id, i.qc_rechek, i.qc_recheck_tele, i.qc_recheck_audio, i.qc_rechek_assign_date,
        i.qc_recheck_date, i.qc_recheck_qc_id, i.qc_recheck_audio_qc_id, i.qc_recheck_tele_qc_id, i.qc_recheck_tele_complete_date,
        i.qc_recheck_audio_complete_date, i.qc_recheck_status_before, i.qc_recheck_status_after, i.qc_recheck_status_tele,
        i.qc_recheck_status_audio, i.created_at, i.updated_at, i.audio_qc_rejection_level, i.audio_qc_assigned_date,
        i.qc_audio_status, i.qc_q2, i.qc_q3, i.qc_q4, i.qc_q5, i.qc_q6, i.qc_q7, i.qc_q8, i.qc_q9, i.gps_qc_assigned_date,
        i.gps_qc_complete_date
      `;

      // Add join columns if enabled
      if (instance === 1) {
        selectColumns += ', inst.q5 as instance_q5';
      }
      if (master_polling_station === 1) {
        selectColumns += ', mps.polling_station_name';
      }
      if (master_ac === 1) {
        selectColumns += ', ma.ac_name, ma.district_name, ma.zone_name, ma.pc_name';
      }

      return selectColumns;
    } else {
      // Custom columns specified
      const columnList = columns.split(',').map(col => col.trim());
      const selectColumns = columnList.map(col => {
        // Handle table prefixes for joins
        if (col.startsWith('instance.')) {
          return `inst.${col.replace('instance.', '')}`;
        }
        if (col.startsWith('master_ac.')) {
          return `ma.${col.replace('master_ac.', '')}`;
        }
        if (col.startsWith('master_polling_station.')) {
          return `mps.${col.replace('master_polling_station.', '')}`;
        }
        if (col.startsWith('interview.')) {
          return `i.${col.replace('interview.', '')}`;
        }
        // Default to interview table if no prefix
        return `i.${col}`;
      }).join(', ');

      return selectColumns;
    }
  }
}
