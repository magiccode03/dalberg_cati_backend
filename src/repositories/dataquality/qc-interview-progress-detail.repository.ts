/**
 * QC Interview Progress Detail Repository
 * Based on comprehensive API documentation from qc_interview_progress_report.md
 */

import { 
  IQcInterviewProgressDetailRepository,
  IQcInterviewProgressDetailInterviewResult,
  IQcUser,
  IAcMaster,
  IPollingStationMaster,
  IInterviewerMaster,
  IQcInterviewProgressDetailSearchParams,
  IQcInterviewProgressDetailFilterOptions
} from '@/interfaces/dataquality/qc-interview-progress-detail.interfaces';
import { executeAnalyticsQuery } from '@/database/analytics';
import { BaseRepository } from '../base.repository';
import { QcInterviewProgressDetailSearchDto } from '@/dto/dataquality/qc-interview-progress-detail.dto';

export class QcInterviewProgressDetailRepository extends BaseRepository implements IQcInterviewProgressDetailRepository {
  
  // Interview Status Constants
  private static readonly STATUS_DUMMY = -1;
  private static readonly STATUS_INVALID = 0;
  private static readonly STATUS_VALID = 10;
  private static readonly STATUS_REJECT = 20;
  private static readonly STATUS_RECIVIED = 30;
  private static readonly STATUS_UNDERQC = 40;
  private static readonly STATUS_GPS_PASS = 50;
  private static readonly STATUS_QC_COMPLETED = 60;
  private static readonly STATUS_UNDERREQC = 70;
  private static readonly STATUS_REQC_COMPLETED = 80;
  private static readonly STATUS_REMOVE_FROM_QC = 90;

  // Rejection Reason - System
  private static readonly STATUS_REJECT_REASON_MIN_TIME = 21;
  private static readonly STATUS_REJECT_REASON_REPEAT_MOBILE = 22;
  private static readonly STATUS_REJECT_REASON_LESS_GAP = 23;
  private static readonly STATUS_REJECT_REASON_LESS_RTA = 39;
  private static readonly STATUS_REJECT_REASON_OUT_OF_RANGE_POLING_STATION = 50;
  private static readonly STATUS_REJECT_REASON_50_ABOVE_CANCELLATIONS = 51;

  // Rejection Reason - GPS
  private static readonly STATUS_REJECT_REASON_GPS = 26;
  private static readonly STATUS_REJECT_REASON_GPS_BULK = 27;

  // Rejection Reason - Audio
  private static readonly STATUS_REJECT_REASON_NO_AUDIO_NO_PHONE = 24;
  private static readonly STATUS_REJECT_REASON_AUDIO = 25;
  private static readonly STATUS_REJECT_REASON_AUDIO_INCONCLUSIVE = 36;

  // Rejection Reason - Tele
  private static readonly STATUS_REJECT_REASON_QC_WRONG_NUMBER = 31;
  private static readonly STATUS_REJECT_REASON_QC_NO_INTERVIEW = 33;
  private static readonly STATUS_REJECT_REASON_QC_REFUSED = 34;
  private static readonly STATUS_REJECT_REASON_QC_WRONG_NAME = 32;
  private static readonly STATUS_REJECT_REASON_QC_WRONG_AC = 34;
  private static readonly STATUS_REJECT_REASON_QC_NOT_ASKED = 35;

  // QC Status Constants
  private static readonly STATUS_QC_SUCCESS = 60;
  private static readonly STATUS_QC_NUM_NOT_WORKING = 61;
  private static readonly STATUS_QC_REFUSED = 62;
  private static readonly STATUS_QC_NOT_AVAILABLE = 63;

  // QC Pass/Fail Constants
  private static readonly STATUS_QC_PASS = 1;
  private static readonly STATUS_QC_FAIL = 2;
  private static readonly STATUS_QC_PENDING = 3;
  private static readonly STATUS_QC_NOT_REQUIRED = 0;
  
  async getProgressDetail(filters: QcInterviewProgressDetailSearchDto, agencyId?: number): Promise<{
    interviews: any[];
    totalCount: number;
  }> {
    try {
      // Get QC user IDs for the agency (or all agencies if not specified)
      const qcUserIds = await this.getQcUserIds(agencyId);
      
      if (qcUserIds.length === 0) {
        return { interviews: [], totalCount: 0 };
      }

      // Build the main query
      const query = this.buildProgressDetailQuery(filters, qcUserIds);
      
      // Get total count
      const countQuery = this.buildCountQuery(filters, qcUserIds);
      const countResult = await executeAnalyticsQuery(countQuery);
      const totalCount = (countResult[0] as any)?.total_count || 0;

      // Get paginated results
      const paginatedQuery = this.addPaginationToQuery(query, filters.page || 1, filters.pageSize || 50);
      const results = await executeAnalyticsQuery(paginatedQuery);

      // Process and map results
      const interviews = results.map((row: IQcInterviewProgressDetailInterviewResult) => 
        this.mapInterviewResult(row)
      );

      return { interviews, totalCount };
    } catch (error) {
      this.logError('getProgressDetail', error);
      throw error;
    }
  }

  async getFilterOptions(agencyId?: number, acCode?: number): Promise<IQcInterviewProgressDetailFilterOptions> {
    try {
      const [
        interviewDates,
        acCodes,
        interviewerIds,
        qcDates,
        qcUsers
      ] = await Promise.all([
        this.getInterviewDates(agencyId),
        this.getAcCodes(agencyId),
        this.getInterviewerIds(agencyId, acCode),
        this.getQcDates(agencyId),
        this.getQcUsers(agencyId)
      ]);

      return {
        interview_dates: interviewDates,
        ac_codes: acCodes,
        interviewer_ids: interviewerIds,
        qc_dates: qcDates,
        qc_users: qcUsers,
        audio_qc_status_options: [
          { value: 1, label: 'Pass' },
          { value: 2, label: 'Fail' },
          { value: 3, label: 'Pending' },
          { value: 0, label: 'NA' }
        ],
        audio1_status_options: [
          { value: 1, label: 'Pass' },
          { value: 2, label: 'Fail' },
          { value: 3, label: 'Pending' },
          { value: 0, label: 'NA' }
        ],
        qc_scenario_color_options: [
          { value: 'blue', label: 'Pending' },
          { value: 'red', label: 'Fail' },
          { value: 'green', label: 'Pass' },
          { value: 'amber', label: 'Amber' }
        ]
      };
    } catch (error) {
      this.logError('getFilterOptions', error);
      throw error;
    }
  }

  async getQcUserIds(agencyId?: number): Promise<number[]> {
    try {
      let query: string;
      let params: any[] = [];
      
      if (agencyId) {
        // Filter by specific agency
        query = `
          SELECT qc_id
          FROM qc_user 
          WHERE agency_id = ? 
          AND (tele = 1 OR audio = 1)
        `;
        params = [agencyId];
      } else {
        // Get all QC users from all agencies
        query = `
          SELECT qc_id
          FROM qc_user 
          WHERE (tele = 1 OR audio = 1)
        `;
      }
      
      const results = await executeAnalyticsQuery(query, params);
      return results.map((row: any) => row.qc_id);
    } catch (error) {
      this.logError('getQcUserIds', error);
      throw error;
    }
  }

  async getInterviewDates(agencyId?: number): Promise<string[]> {
    try {
      let query: string;
      let params: any[] = [];
      
      if (agencyId) {
        query = `
          SELECT DISTINCT i.interview_date
          FROM interview i
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE qu.agency_id = ?
          AND i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          AND i.interview_date IS NOT NULL
          ORDER BY i.interview_date DESC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.interview_date
          FROM interview i
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          AND i.interview_date IS NOT NULL
          ORDER BY i.interview_date DESC
        `;
      }
      
      const results = await executeAnalyticsQuery(query, params);
      return results.map((row: any) => row.interview_date);
    } catch (error) {
      this.logError('getInterviewDates', error);
      throw error;
    }
  }

  async getAcCodes(agencyId?: number): Promise<Array<{ ac_code: number; ac_name: string }>> {
    try {
      let query: string;
      let params: any[] = [];
      
      if (agencyId) {
        query = `
          SELECT DISTINCT i.ac_code, ma.ac_name
          FROM interview i
          INNER JOIN master_ac ma ON i.ac_code = ma.ac_code
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE qu.agency_id = ?
          AND i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          ORDER BY i.ac_code ASC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.ac_code, ma.ac_name
          FROM interview i
          INNER JOIN master_ac ma ON i.ac_code = ma.ac_code
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          ORDER BY i.ac_code ASC
        `;
      }
      
      const results = await executeAnalyticsQuery(query, params);
      return results.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name
      }));
    } catch (error) {
      this.logError('getAcCodes', error);
      throw error;
    }
  }

  async getInterviewerIds(agencyId?: number, acCode?: number): Promise<Array<{ interviewer_id: string; interviewer_name: string }>> {
    try {
      let query: string;
      let params: any[] = [];
      
      if (agencyId) {
        query = `
          SELECT DISTINCT i.interviewer_id, 
                 CONCAT('Interviewer ', i.interviewer_id) as interviewer_name
          FROM interview i
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE qu.agency_id = ?
          AND i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          AND i.interviewer_id IS NOT NULL
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.interviewer_id, 
                 CONCAT('Interviewer ', i.interviewer_id) as interviewer_name
          FROM interview i
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          AND i.interviewer_id IS NOT NULL
        `;
      }
      
      if (acCode) {
        query += ` AND i.ac_code = ?`;
        params.push(acCode);
      }
      
      query += ` ORDER BY i.interviewer_id ASC`;
      
      const results = await executeAnalyticsQuery(query, params);
      return results.map((row: any) => ({
        interviewer_id: row.interviewer_id,
        interviewer_name: row.interviewer_name
      }));
    } catch (error) {
      this.logError('getInterviewerIds', error);
      throw error;
    }
  }

  async getQcDates(agencyId?: number): Promise<string[]> {
    try {
      let query: string;
      let params: any[] = [];
      
      if (agencyId) {
        query = `
          SELECT DISTINCT i.audio_qc_complete_date as qc_date
          FROM interview i
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE qu.agency_id = ?
          AND i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          AND i.audio_qc_complete_date IS NOT NULL
          ORDER BY qc_date DESC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.audio_qc_complete_date as qc_date
          FROM interview i
          INNER JOIN qc_user qu ON i.qc_id = qu.qc_id
          WHERE i.audio_qc_status IN (1, 2)
          AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
               OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})
          AND i.audio_qc_complete_date IS NOT NULL
          ORDER BY qc_date DESC
        `;
      }
      
      const results = await executeAnalyticsQuery(query, params);
      return results
        .map((row: any) => row.qc_date)
        .filter(date => date !== null);
    } catch (error) {
      this.logError('getQcDates', error);
      throw error;
    }
  }

  async getQcUsers(agencyId?: number): Promise<Array<{ qc_id: number; qc_name: string }>> {
    try {
      let query: string;
      let params: any[] = [];
      
      if (agencyId) {
        query = `
          SELECT qc_id, name as qc_name
          FROM qc_user
          WHERE agency_id = ?
          AND (tele = 1 OR audio = 1)
          ORDER BY name ASC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT qc_id, name as qc_name
          FROM qc_user
          WHERE (tele = 1 OR audio = 1)
          ORDER BY name ASC
        `;
      }
      
      const results = await executeAnalyticsQuery(query, params);
      return results.map((row: any) => ({
        qc_id: row.qc_id,
        qc_name: row.qc_name
      }));
    } catch (error) {
      this.logError('getQcUsers', error);
      throw error;
    }
  }

  private buildProgressDetailQuery(filters: QcInterviewProgressDetailSearchDto, qcUserIds: number[]): string {
    const qcUserIdsStr = qcUserIds.join(',');
    
    let query = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.ac_code,
        ma.ac_name,
        ma.district_name,
        ma.pc_name,
        i.ps_code,
        mps.polling_station_name,
        i.interviewer_id,
        i.supervisor_id,
        i.user_id,
        i.respondent_name,
        i.gender,
        i.audio_qc_complete_date,
        i.audio_qc_status,
        i.qc_id,
        i.audio1_status,
        i.status,
        i.audio_qc_rejection_level,
        i.qc_audio_status,
        i.qc_recheck_status_audio,
        i.qc_q2,
        i.qc_q3,
        i.qc_q4,
        i.qc_q5,
        i.qc_q6,
        i.qc_q7,
        i.qc_q8,
        i.qc_q9,
        inst.audio1
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE i.audio_qc_status IN (1, 2)
      AND i.qc_id IN (${qcUserIdsStr})
    `;

    // Add base status filter only if qc_outcome is not specified (to avoid conflicts)
    if (!filters.qc_outcome) {
      query += ` AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
           OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})`;
    }

    // Add filters
    query += this.buildFilterConditions(filters);
    
    // Add sorting
    query += this.buildSorting(filters.sortBy, filters.sortOrder);

    return query;
  }

  private buildCountQuery(filters: QcInterviewProgressDetailSearchDto, qcUserIds: number[]): string {
    const qcUserIdsStr = qcUserIds.join(',');
    
    let query = `
      SELECT COUNT(*) as total_count
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      LEFT JOIN agency a ON i.agency_id = a.id
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE i.audio_qc_status IN (1, 2)
      AND i.qc_id IN (${qcUserIdsStr})
    `;

    // Add base status filter only if qc_outcome is not specified (to avoid conflicts)
    if (!filters.qc_outcome) {
      query += ` AND (i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID} 
           OR i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT})`;
    }

    // Add filters
    query += this.buildFilterConditions(filters);

    return query;
  }

  private buildFilterConditions(filters: QcInterviewProgressDetailSearchDto): string {
    let conditions = '';

    if (filters.server_id) {
      conditions += ` AND i.server_id = ${filters.server_id}`;
    }

    // Date filtering based on interview_date (same as interview-log)
    if (filters.interview_date && filters.interview_date !== 'all') {
      switch (filters.interview_date) {
        case 'today':
          conditions += ` AND i.interview_date = '${this.getDateString(0)}'`;
          break;
        case 'yesterday':
          conditions += ` AND i.interview_date = '${this.getDateString(-1)}'`;
          break;
        case 'dby': // day before yesterday
          conditions += ` AND i.interview_date = '${this.getDateString(-2)}'`;
          break;
        case 'custom':
          if (filters.custom_date && filters.custom_date_end) {
            conditions += ` AND i.interview_date >= '${filters.custom_date}' AND i.interview_date <= '${filters.custom_date_end}'`;
          }
          break;
        case 'l3': // last 3 days
          conditions += ` AND i.interview_date >= '${this.getDateString(-3)}' AND i.interview_date < '${this.getDateString(0)}'`;
          break;
        case 'l7': // last 7 days
          conditions += ` AND i.interview_date >= '${this.getDateString(-7)}' AND i.interview_date < '${this.getDateString(0)}'`;
          break;
        case 'l15': // last 15 days
          conditions += ` AND i.interview_date >= '${this.getDateString(-15)}' AND i.interview_date < '${this.getDateString(0)}'`;
          break;
        case 'currentmonth':
          const firstDayOfMonth = new Date().toISOString().slice(0, 7) + '-01';
          conditions += ` AND i.interview_date >= '${firstDayOfMonth}' AND i.interview_date < '${this.getDateString(0)}'`;
          break;
        default: // Treat as exact date match for backward compatibility
          conditions += ` AND i.interview_date = '${filters.interview_date}'`;
          break;
      }
    }

    if (filters.ac_code) {
      conditions += ` AND i.ac_code = ${filters.ac_code}`;
    }

    if (filters.interviewer_id) {
      conditions += ` AND i.interviewer_id = '${filters.interviewer_id}'`;
    }

    if (filters.qc_date) {
      if (Array.isArray(filters.qc_date)) {
        const qcDatesStr = filters.qc_date.map(date => `'${date}'`).join(',');
        conditions += ` AND i.audio_qc_complete_date IN (${qcDatesStr})`;
      } else {
        conditions += ` AND i.audio_qc_complete_date = '${filters.qc_date}'`;
      }
    }

    if (filters.qc_id) {
      conditions += ` AND i.qc_id = ${filters.qc_id}`;
    }

    if (filters.audio_qc_status && filters.audio_qc_status.length > 0) {
      const statusStr = filters.audio_qc_status.join(',');
      conditions += ` AND i.audio_qc_status IN (${statusStr})`;
    }

    if (filters.audio1_status && filters.audio1_status.length > 0) {
      const statusStr = filters.audio1_status.join(',');
      conditions += ` AND i.audio1_status IN (${statusStr})`;
    }

    if (filters.qc_scenario_color && filters.qc_scenario_color.length > 0) {
      const colorsStr = filters.qc_scenario_color.map(color => `'${color}'`).join(',');
      conditions += ` AND i.qc_scenario IN (${this.mapColorToStatus(colorsStr)})`;
    }

    // Apply audio fail reason filter
    if (filters.audio_fail_reason !== undefined) {
      const audioFailReasonConditions: string[] = [];
      this.applyAudioFailReasonFilter(filters.audio_fail_reason, audioFailReasonConditions);
      if (audioFailReasonConditions.length > 0) {
        conditions += ` AND ${audioFailReasonConditions[0]}`;
      }
    }

    // Apply QC outcome filter based on status
    if (filters.qc_outcome !== undefined) {
      if (filters.qc_outcome === 'Pass') {
        conditions += ` AND i.status = ${QcInterviewProgressDetailRepository.STATUS_VALID}`;
      } else if (filters.qc_outcome === 'Fail') {
        conditions += ` AND i.status = ${QcInterviewProgressDetailRepository.STATUS_REJECT}`;
      } else if (filters.qc_outcome === 'Pending') {
        conditions += ` AND i.status NOT IN (${QcInterviewProgressDetailRepository.STATUS_VALID}, ${QcInterviewProgressDetailRepository.STATUS_REJECT})`;
      }
    }

    return conditions;
  }

  /**
   * Apply audio fail reason filter to the query
   */
  private applyAudioFailReasonFilter(audioFailReason: string, whereConditions: string[]): void {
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

  private mapColorToStatus(colorsStr: string): string {
    // Map color names to status values
    const colorMap: { [key: string]: number } = {
      'green': 1,
      'red': 2,
      'blue': 3,
      'gray': 0
    };
    
    const colors = colorsStr.replace(/'/g, '').split(',');
    const statuses = colors.map(color => colorMap[color] || 0);
    return statuses.join(',');
  }

  private buildSorting(sortBy?: string, sortOrder?: 'ASC' | 'DESC'): string {
    const validSortFields = ['server_id', 'interview_date', 'ac_code', 'interviewer_id', 'audio_qc_complete_date'];
    const field = sortBy && validSortFields.includes(sortBy) ? sortBy : 'server_id';
    const order = sortOrder === 'DESC' ? 'DESC' : 'ASC';
    
    // Map field names to actual database columns
    const fieldMap: { [key: string]: string } = {
      'server_id': 'i.server_id',
      'interview_date': 'i.interview_date',
      'ac_code': 'i.ac_code',
      'interviewer_id': 'i.interviewer_id',
      'audio_qc_complete_date': 'i.audio_qc_complete_date'
    };
    
    const dbField = fieldMap[field] || 'i.server_id';
    return ` ORDER BY ${dbField} ${order}`;
  }

  private addPaginationToQuery(query: string, page: number, pageSize: number): string {
    const offset = (page - 1) * pageSize;
    return `${query} LIMIT ${pageSize} OFFSET ${offset}`;
  }

  private mapInterviewResult(row: any): any {
    return {
      server_id: row.server_id,
      interview_date: row.interview_date,
      ac_code: row.ac_code,
      ac_name: row.ac_name,
      district_name: row.district_name,
      pc_name: row.pc_name,
      ps_code: row.ps_code,
      ps_name: row.polling_station_name,
      interviewer_id: row.interviewer_id,
      supervisor_id: row.supervisor_id,
      user_id: row.user_id,
      respondent_name: row.respondent_name,
      gender: row.gender,
      audio_qc_complete_date: row.audio_qc_complete_date,
      audio_qc_status: row.audio_qc_status,
      qc_id: row.qc_id,
      audio1_status: row.audio1_status,
      qc_outcome: this.getQcOutcomeLabel(row),
      edit_available: this.isEditAvailable(row),
      audio1: row.audio1,
      audio_qc_rejection_level: row.audio_qc_rejection_level,
      qc_audio_status: row.qc_audio_status,
      qc_recheck_status_audio: row.qc_recheck_status_audio,
      qc_q2: row.qc_q2,
      qc_q3: row.qc_q3,
      qc_q4: row.qc_q4,
      qc_q5: row.qc_q5,
      qc_q6: row.qc_q6,
      qc_q7: row.qc_q7,
      qc_q8: row.qc_q8,
      qc_q9: row.qc_q9,
      status: row.status
    };
  }


  private mapQcStatus(status: number): string {
    const statusMap: { [key: number]: string } = {
      1: 'Pass',
      2: 'Fail', 
      3: 'Pending',
      0: 'Not Required'
    };
    return statusMap[status] || 'Not Specified';
  }

  /**
   * Get QC Outcome Label based on status column
   */
  private getQcOutcomeLabel(row: any): string {
    // Determine QC outcome based on status column
    const status = row.status;
    
    if (status === QcInterviewProgressDetailRepository.STATUS_VALID) {
      return 'Pass';
    } else if (status === QcInterviewProgressDetailRepository.STATUS_REJECT) {
      return 'Fail';
    } else {
      return 'Pending';
    }
  }

  private isEditAvailable(row: any): boolean {
    // Edit is available if the interview status is not valid (can be edited)
    return row.status !== QcInterviewProgressDetailRepository.STATUS_VALID;
  }

  /**
   * Get date string with offset (same as interview-log repository)
   */
  private getDateString(daysOffset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return date.toISOString().slice(0, 10);
  }
}
