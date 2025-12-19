/**
 * QC Agency Progress Detail Repository
 * Based on comprehensive API documentation from qc_agency_progress_report.md
 */

import { 
  IQcAgencyProgressDetailRepository,
  IQcAgencyProgressDetailInterviewResult,
  IQcUser,
  IAcMaster,
  IPollingStationMaster,
  IInterviewerMaster,
  IQcAgencyProgressDetailSearchParams,
  IQcAgencyProgressDetailFilterOptions
} from '@/interfaces/qc-agency-progress-detail.interfaces';
import { executeCatiQuery } from '@/database/cati';
import { BaseRepository } from './base.repository';
import { QcAgencyProgressDetailSearchDto } from '@/dto/qc-agency-progress-detail.dto';
import { externalApiConfig } from '@/config/environment';

export class QcAgencyProgressDetailRepository extends BaseRepository implements IQcAgencyProgressDetailRepository {
  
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
  
  async getProgressDetail(filters: QcAgencyProgressDetailSearchDto, agencyId?: number): Promise<{
    interviews: any[];
    totalCount: number;
  }> {
    try {
      // Get QC user IDs - if no agency specified, get all QC users
      const qcUserIds = await this.getQcUserIds(agencyId);
      console.log('Agency ID:', agencyId);
      console.log('QC User IDs found:', qcUserIds);
      
      if (qcUserIds.length === 0) {
        return { interviews: [], totalCount: 0 };
      }

      // Build the main query
      const query = this.buildProgressDetailQuery(filters, qcUserIds);
      
      // Test: Get total count without any filters first
      const testQuery = `
        SELECT COUNT(*) as total_count
        FROM cati_survey_calling_interview i
        WHERE i.qc_status IN (1,2,3)
      `;
      const testResult = await executeCatiQuery(testQuery);
      console.log('Test - Total interviews with QC:', (testResult[0] as any)?.total_count);

      // Test: Check interviews with QC status but no assigned QC user
      const testQuery2 = `
        SELECT COUNT(*) as total_count
        FROM cati_survey_calling_interview i
        WHERE i.qc_status IN (1,2,3)
        AND i.qc_teleform_user_id IS NULL
      `;
      const testResult2 = await executeCatiQuery(testQuery2);
      console.log('Test - Interviews with QC but no assigned QC user:', (testResult2[0] as any)?.total_count);

      // Test: Check interviews with QC status but assigned to QC users NOT in agency 1
      const testQuery3 = `
        SELECT COUNT(*) as total_count
        FROM cati_survey_calling_interview i
        WHERE i.qc_status IN (1,2,3)
        AND i.qc_teleform_user_id NOT IN (${qcUserIds.join(',')})
      `;
      const testResult3 = await executeCatiQuery(testQuery3);
      console.log('Test - Interviews assigned to QC users NOT in agency 1:', (testResult3[0] as any)?.total_count);

      // Get total count
      const countQuery = this.buildCountQuery(filters, qcUserIds);
      console.log('Count Query:', countQuery);
      console.log('QC User IDs:', qcUserIds);
      console.log('Filters received:', JSON.stringify(filters));
      const countResult = await executeCatiQuery(countQuery);
      const totalCount = (countResult[0] as any)?.total_count || 0;
      console.log('Total Count:', totalCount);

      // Get paginated results
      const paginatedQuery = this.addPaginationToQuery(query, filters.page || 1, filters.pageSize || 50);
      const results = await executeCatiQuery(paginatedQuery);

      // Process and map results
      const interviews = results.map((row: IQcAgencyProgressDetailInterviewResult) => 
        this.mapInterviewResult(row)
      );

      return { interviews, totalCount };
    } catch (error) {
      this.logError('getProgressDetail', error);
      throw error;
    }
  }

  async getProgressDetailForDownload(filters: QcAgencyProgressDetailSearchDto, agencyId?: number): Promise<any[]> {
    try {
      const qcUserIds = await this.getQcUserIds(agencyId);

      if (qcUserIds.length === 0) {
        return [];
      }

      const query = this.buildProgressDetailQuery(filters, qcUserIds);
      const results = await executeCatiQuery(query);

      return results.map((row: IQcAgencyProgressDetailInterviewResult) => this.mapInterviewResult(row));
    } catch (error) {
      this.logError('getProgressDetailForDownload', error);
      throw error;
    }
  }

  async getFilterOptions(agencyId?: number, acCode?: number): Promise<IQcAgencyProgressDetailFilterOptions> {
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
        qc_status_options: [
          { value: 1, label: 'Pass' },
          { value: 2, label: 'Fail' }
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
        ],
        fail_resson_options: [
          { value: 'audio_qc_reject', label: 'Audio QC Reject' },
          { value: 'short_interview_rejected', label: 'Short Interview Rejected' }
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
          SELECT teleform_user_id, name, agency_id, qc
          FROM teleform_user 
          WHERE agency_id = ? 
          AND qc = 1
        `;
        params = [agencyId];
      } else {
        // Get all QC users from all agencies
        query = `
          SELECT teleform_user_id, name, agency_id, qc
          FROM teleform_user 
          WHERE qc = 1
        `;
      }
      
      console.log('QC User Query:', query);
      console.log('Agency ID:', agencyId);
      const results = await executeCatiQuery(query, params);
      console.log('QC User Results:', results);
      
      return results.map((row: any) => row.teleform_user_id);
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
          SELECT DISTINCT i.call_date as interview_date
          FROM cati_survey_calling_interview i
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE tu.agency_id = ?
          AND i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          AND i.call_date IS NOT NULL
          ORDER BY i.call_date DESC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.call_date as interview_date
          FROM cati_survey_calling_interview i
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          AND i.call_date IS NOT NULL
          ORDER BY i.call_date DESC
        `;
      }
      
      const results = await executeCatiQuery(query, params);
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
          FROM cati_survey_calling_interview i
          INNER JOIN survey_master_ac ma ON i.ac_code = ma.ac_code
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE tu.agency_id = ?
          AND i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          ORDER BY i.ac_code ASC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.ac_code, ma.ac_name
          FROM cati_survey_calling_interview i
          INNER JOIN survey_master_ac ma ON i.ac_code = ma.ac_code
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          ORDER BY i.ac_code ASC
        `;
      }
      
      const results = await executeCatiQuery(query, params);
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
          SELECT DISTINCT i.teleform_user_id as interviewer_id, 
                 CONCAT('Interviewer ', i.teleform_user_id) as interviewer_name
          FROM cati_survey_calling_interview i
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE tu.agency_id = ?
          AND i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          AND i.teleform_user_id IS NOT NULL
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.teleform_user_id as interviewer_id, 
                 CONCAT('Interviewer ', i.teleform_user_id) as interviewer_name
          FROM cati_survey_calling_interview i
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          AND i.teleform_user_id IS NOT NULL
        `;
      }
      
      if (acCode) {
        query += ` AND i.ac_code = ?`;
        params.push(acCode);
      }
      
      query += ` ORDER BY i.teleform_user_id ASC`;
      
      const results = await executeCatiQuery(query, params);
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
          SELECT DISTINCT i.qc_complete_date as qc_date
          FROM cati_survey_calling_interview i
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE tu.agency_id = ?
          AND i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          AND i.qc_complete_date IS NOT NULL
          ORDER BY i.qc_complete_date DESC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT DISTINCT i.qc_complete_date as qc_date
          FROM cati_survey_calling_interview i
          INNER JOIN teleform_user tu ON i.qc_teleform_user_id = tu.teleform_user_id
          WHERE i.status = 2
          AND i.qc_status IN (1, 2)
          AND i.qc_status IS NOT NULL
          AND i.qc_complete_date IS NOT NULL
          ORDER BY i.qc_complete_date DESC
        `;
      }
      
      const results = await executeCatiQuery(query, params);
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
          SELECT teleform_user_id as qc_id, name as qc_name
          FROM teleform_user
          WHERE agency_id = ?
          AND qc = 1
          ORDER BY name ASC
        `;
        params = [agencyId];
      } else {
        query = `
          SELECT teleform_user_id as qc_id, name as qc_name
          FROM teleform_user
          WHERE qc = 1
          ORDER BY name ASC
        `;
      }
      
      const results = await executeCatiQuery(query, params);
      return results.map((row: any) => ({
        qc_id: row.qc_id,
        qc_name: row.qc_name
      }));
    } catch (error) {
      this.logError('getQcUsers', error);
      throw error;
    }
  }

  private buildProgressDetailQuery(filters: QcAgencyProgressDetailSearchDto, qcUserIds: number[]): string {
    const qcUserIdsStr = qcUserIds.join(',');
    
    let query = `
      SELECT 
        i.id as server_id,
        i.call_date,
        i.ac_code,
        ma.ac_name,
        ma.district_name,
        ma.pc_name,
        i.part_no,
        mps.poling_station_name,
        i.teleform_user_id,
        tu.supervisor_id,
        i.resp_gender,
        i.resp_age,
        i.phone,
        i.resp_social_cat,
        i.resp_religion,
        i.qc_assign_date,
        i.qc_teleform_user_id,
        i.qc_rejection_level,
        i.qc_complete_date,
        i.qc_status,
        CASE 
          WHEN i.qc_status = 1 THEN 'green'
          WHEN i.qc_status = 2 THEN 'red'
          WHEN i.qc_status = 3 THEN 'blue'
          ELSE 'gray'
        END as qc_scenario_color,
        CASE 
          WHEN i.qc_status = 1 THEN 'green'
          WHEN i.qc_status = 2 THEN 'red'
          WHEN i.qc_status = 3 THEN 'blue'
          ELSE 'gray'
        END as outcome_color,
        i.q_call_status,
        i.q_consent,
        tu.agency_id,
        i.qc,
        i.status,
        i.callid,
        CASE 
          WHEN i.endtime IS NOT NULL AND i.starttime IS NOT NULL 
          THEN i.endtime - i.starttime 
          ELSE 0 
        END as audio_duration,
        CASE 
          WHEN i.starttime IS NOT NULL 
          THEN FROM_UNIXTIME(i.starttime) 
          ELSE NULL 
        END as start_time,
        CASE 
          WHEN i.endtime IS NOT NULL 
          THEN FROM_UNIXTIME(i.endtime) 
          ELSE NULL 
        END as end_time,
        mps.gps_lat,
        mps.gps_lng,
        CASE 
          WHEN mps.gps_lat IS NOT NULL AND mps.gps_lng IS NOT NULL 
          THEN CONCAT(mps.gps_lat, ',', mps.gps_lng) 
          ELSE '0,0' 
        END as gps,
        i.qc_audio_status,
        cr.recordings,
        JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, '$[0].file')) AS audio_file,
        cr.talk_duration,
        CASE 
          WHEN (i.call_date < '2025-11-07' AND cr.talk_duration <= 180) OR (i.call_date >= '2025-11-07' AND cr.talk_duration <= 60) 
          THEN 1 
          ELSE 0 
        END as short_interviews,
        CASE 
          WHEN i.qc_status = 2 
          THEN 1 
          ELSE 0 
        END as qc_rejected
      FROM cati_survey_calling_interview i
      LEFT JOIN survey_master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN survey_master_poling_station mps ON i.part_no = mps.poling_station_no
      LEFT JOIN teleform_user tu ON i.teleform_user_id = tu.teleform_user_id
      LEFT JOIN call_reports cr ON i.callid = cr.call_id
      WHERE i.status = 2
      AND i.qc_status IN (1, 2)
      AND i.qc_status IS NOT NULL
      AND i.qc_teleform_user_id IN (${qcUserIdsStr})
    `;

    // Add filters
    query += this.buildFilterConditions(filters);
    
    // Add sorting
    query += this.buildSorting(filters.sortBy, filters.sortOrder);

    return query;
  }

  private buildCountQuery(filters: QcAgencyProgressDetailSearchDto, qcUserIds: number[]): string {
    const qcUserIdsStr = qcUserIds.join(',');
    
    let query = `
      SELECT COUNT(*) as total_count
      FROM cati_survey_calling_interview i
      LEFT JOIN survey_master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN survey_master_poling_station mps ON i.part_no = mps.poling_station_no
      LEFT JOIN teleform_user tu ON i.teleform_user_id = tu.teleform_user_id
      LEFT JOIN call_reports cr ON i.callid = cr.call_id
      WHERE i.status = 2
      AND i.qc_status IN (1, 2)
      AND i.qc_status IS NOT NULL
      AND i.qc_teleform_user_id IN (${qcUserIdsStr})
    `;

    // Add filters
    query += this.buildFilterConditions(filters);

    return query;
  }

  private buildFilterConditions(filters: QcAgencyProgressDetailSearchDto): string {
    let conditions = '';

    if (filters.server_id) {
      conditions += ` AND i.id = ${filters.server_id}`;
    }

    if (filters.interview_date) {
      conditions += this.buildDateConditions(filters.interview_date, filters.custom_date, filters.custom_date_end);
    }

    if (filters.ac_code) {
      conditions += ` AND i.ac_code = ${filters.ac_code}`;
    }

    if (filters.interviewer_id) {
      conditions += ` AND i.teleform_user_id = '${filters.interviewer_id}'`;
    }

    if (filters.qc_date) {
      if (Array.isArray(filters.qc_date)) {
        const qcDatesStr = filters.qc_date.map(date => `'${date}'`).join(',');
        conditions += ` AND i.qc_complete_date IN (${qcDatesStr})`;
      } else {
        conditions += ` AND i.qc_complete_date = '${filters.qc_date}'`;
      }
    }

    if (filters.qc_id) {
      conditions += ` AND i.qc_teleform_user_id = ${filters.qc_id}`;
    }

    if (filters.qc_status && filters.qc_status.length > 0) {
      const statusStr = filters.qc_status.join(',');
      conditions += ` AND i.qc_status IN (${statusStr})`;
    }

    if (filters.audio1_status && filters.audio1_status.length > 0) {
      const statusStr = filters.audio1_status.join(',');
      conditions += ` AND i.qc_audio_status IN (${statusStr})`;
    }

    if (filters.qc_scenario_color && filters.qc_scenario_color.length > 0) {
      const colorsStr = filters.qc_scenario_color.map(color => `'${color}'`).join(',');
      conditions += ` AND i.qc_status IN (${this.mapColorToStatus(colorsStr)})`;
    }

    // Apply fail_resson filter
    if (filters.fail_resson && filters.fail_resson.length > 0) {
      const failRessonConditions: string[] = [];
      
      for (const reason of filters.fail_resson) {
        if (reason === 'audio_qc_reject') {
          failRessonConditions.push('i.qc_status = 2');
        } else if (reason === 'short_interview_rejected') {
          failRessonConditions.push('(i.call_date < \'2025-11-07\' AND cr.talk_duration <= 180) OR (i.call_date >= \'2025-11-07\' AND cr.talk_duration <= 60)');
        }
      }
      
      if (failRessonConditions.length > 0) {
        conditions += ` AND (${failRessonConditions.join(' OR ')})`;
      }
    }

    // Apply audio fail reason filter
    if (filters.audio_fail_reason !== undefined && filters.audio_fail_reason !== null && filters.audio_fail_reason !== '') {
      const audioFailReasonConditions: string[] = [];
      this.applyAudioFailReasonFilter(filters.audio_fail_reason, audioFailReasonConditions);
      if (audioFailReasonConditions.length > 0) {
        conditions += ` AND ${audioFailReasonConditions[0]}`;
        console.log('Audio fail reason filter applied:', filters.audio_fail_reason, 'Condition:', audioFailReasonConditions[0]);
      } else {
        console.log('Audio fail reason filter not found in mapping:', filters.audio_fail_reason);
      }
    } else {
      console.log('Audio fail reason filter not provided or empty');
    }

    return conditions;
  }

  /**
   * Apply audio fail reason filter to the query
   */
  private applyAudioFailReasonFilter(audioFailReason: string, whereConditions: string[]): void {
    // Map audio fail reason keys to their corresponding qc_rejection_level and qc_audio_status combinations
    const audioFailReasonConditions: { [key: string]: string } = {
      'survey_conversation_gender': '(i.qc_rejection_level = 2 AND i.qc_audio_status = 1)',
      'survey_conversation_upcoming': '(i.qc_rejection_level = 3 AND i.qc_audio_status = 1)',
      'survey_conversation_2021_ae': '(i.qc_rejection_level = 4 AND i.qc_audio_status = 1)',
      'survey_conversation_2024_election': '(i.qc_rejection_level = 5 AND i.qc_audio_status = 1)',
      'no_conversation': '(i.qc_rejection_level = 1 AND i.qc_audio_status = 2)',
      'irrelevant_conversation': '(i.qc_rejection_level = 1 AND i.qc_audio_status = 3)',
      'interviewer_more_than_respondent_gender': '(i.qc_rejection_level = 2 AND i.qc_audio_status = 4)',
      'interviewer_more_than_respondent_upcoming': '(i.qc_rejection_level = 3 AND i.qc_audio_status = 4)',
      'interviewer_more_than_respondent_2021_ae': '(i.qc_rejection_level = 4 AND i.qc_audio_status = 4)',
      'interviewer_more_than_respondent_2024_election': '(i.qc_rejection_level = 5 AND i.qc_audio_status = 4)',
      'cannot_hear_response_clearly_gender': '(i.qc_rejection_level = 2 AND i.qc_audio_status = 7)',
      'cannot_hear_response_clearly_upcoming': '(i.qc_rejection_level = 3 AND i.qc_audio_status = 7)',
      'cannot_hear_response_clearly_2021_ae': '(i.qc_rejection_level = 4 AND i.qc_audio_status = 7)',
      'cannot_hear_response_clearly_2024_election': '(i.qc_rejection_level = 5 AND i.qc_audio_status = 7)',
      'survey_conversation_cannot_hear_previous': '(i.qc_rejection_level = 1 AND i.qc_audio_status = 7)',
      'duplicate_audio': '(i.qc_rejection_level = 1 AND i.qc_audio_status = 8)',
      'interviewer_acting_as_respondent': '(i.qc_rejection_level = 1 AND i.qc_audio_status = 9)',
      'same_respondent_as_before': '(i.qc_rejection_level = 1 AND i.qc_audio_status = 10)'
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
      'server_id': 'i.id',
      'interview_date': 'i.call_date',
      'ac_code': 'i.ac_code',
      'interviewer_id': 'i.teleform_user_id',
      'audio_qc_complete_date': 'i.qc_complete_date'
    };
    
    const dbField = fieldMap[field] || 'i.id';
    return ` ORDER BY ${dbField} ${order}`;
  }

  private addPaginationToQuery(query: string, page: number, pageSize: number): string {
    const offset = (page - 1) * pageSize;
    return `${query} LIMIT ${pageSize} OFFSET ${offset}`;
  }

  private mapInterviewResult(row: any): any {
    // Calculate fail_resson based on short_interviews and qc_rejected
    const shortInterviews = row.short_interviews || 0;
    const qcRejected = row.qc_rejected || 0;
    const talkDuration = row.talk_duration || 0;
    
    let failResson = '-';
    if (shortInterviews === 1 && qcRejected === 1) {
      // Both conditions - prioritize Audio QC reject
      failResson = 'Rejected (Audio qc reject)';
    } else if (qcRejected === 1) {
      failResson = 'Rejected (Audio qc reject)';
    } else if (shortInterviews === 1) {
      failResson = `Rejected (Short Interview - ${talkDuration} sec)`;
    }
    
    return {
      server_id: row.server_id,
      call_date: row.call_date,
      ac_code: row.ac_code,
      ac_name: row.ac_name,
      district_name: row.district_name,
      pc_name: row.pc_name,
      part_no: row.part_no,
      poling_station_name: row.poling_station_name,
      teleform_user_id: row.teleform_user_id,
      supervisor_id: row.supervisor_id,
      resp_gender: row.resp_gender,
      resp_age: row.resp_age,
      phone: row.phone,
      resp_social_cat: row.resp_social_cat,
      resp_religion: row.resp_religion,
      qc_assign_date: row.qc_assign_date,
      qc_teleform_user_id: row.qc_teleform_user_id,
      qc_rejection_level: row.qc_rejection_level,
      qc_complete_date: row.qc_complete_date,
      qc_status: row.qc_status,
      qc_scenario_color: row.qc_scenario_color,
      outcome_color: row.outcome_color,
      q_call_status: row.q_call_status,
      q_consent: row.q_consent,
      agency_id: row.agency_id,
      qc: row.qc,
      status: row.status,
      callid: row.callid,
      audio_duration: row.audio_duration,
      start_time: row.start_time,
      end_time: row.end_time,
      gps_lat: row.gps_lat,
      gps_lng: row.gps_lng,
      gps: row.gps,
      qc_audio_status: row.qc_audio_status,
      recordings: row.recordings,
      audio_file: this.generateAudioUrl(row.audio_file),
      talk_duration: row.talk_duration,
      short_interviews: shortInterviews,
      qc_rejected: qcRejected,
      fail_resson: failResson
    };
  }

  /**
   * Generate audio URL with authentication parameters
   * Same logic as used in CATI survey calling interview service
   */
  private generateAudioUrl(audioFile: string | null): string | null {
    if (!audioFile) {
      return null;
    }

    const { baseUrl, userId, token } = externalApiConfig.sarvCtc;
    const trimmedBase = (baseUrl || '').replace(/\/$/, '');
    const normalizedBase = trimmedBase.includes('/Audio/v1')
      ? trimmedBase
      : trimmedBase.includes('/v2')
        ? trimmedBase.replace(/\/v2$/, '/Audio/v1')
        : `${trimmedBase}/Audio/v1`;

    const audioData = JSON.stringify({ userId, token, file: audioFile });
    return `${normalizedBase}/recording?data=${audioData}`;
  }

  private mapGender(gender: number): string {
    const genderMap: { [key: number]: string } = {
      1: 'Male',
      2: 'Female',
      3: 'Other'
    };
    return genderMap[gender] || 'Not Specified';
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

  private mapQcScenarioColor(color: string): string {
    const colorMap: { [key: string]: string } = {
      'blue': 'Pending',
      'red': 'Fail',
      'green': 'Pass',
      'amber': 'Amber'
    };
    return colorMap[color] || color;
  }

  private mapAudioLabel(audioQcStatus: number): string {
    const statusMap: { [key: number]: string } = {
      1: 'Pass',
      2: 'Fail', 
      3: 'Pending',
      0: 'Not Required'
    };
    return statusMap[audioQcStatus] || 'Not Specified';
  }

  /**
   * Get QC Outcome Label based on complex business logic
   * Implements the same logic as the PHP getQcoutcomelabel method
   */
  private getQcOutcomeLabel(row: any): string {
    // For the new database structure, we'll use the qc_status directly
    // qc_status: 1 = Pass, 2 = Fail, 3 = Pending
    const qc_status = row.qc_scenario || row.qc_status || 0;
    if (qc_status === 1) {
      return 'Pass';
    } else if (qc_status === 2) {
      return 'Fail';
    } else if (qc_status === 3) {
      return 'Pending';
    } else {
      return 'Unknown';
    }
  }

  /**
   * Get Screening Label
   */
  private getScreeningLabel(row: IQcAgencyProgressDetailInterviewResult): string {
    if (row.status === QcAgencyProgressDetailRepository.STATUS_INVALID) {
      return 'Fail';
    }
    if (row.status === QcAgencyProgressDetailRepository.STATUS_REJECT) {
      if ([
        QcAgencyProgressDetailRepository.STATUS_REJECT_REASON_MIN_TIME,
        QcAgencyProgressDetailRepository.STATUS_REJECT_REASON_REPEAT_MOBILE,
        QcAgencyProgressDetailRepository.STATUS_REJECT_REASON_NO_AUDIO_NO_PHONE,
        QcAgencyProgressDetailRepository.STATUS_REJECT_REASON_LESS_RTA
      ].includes(row.status_reason_reject)) {
        return 'Fail';
      } else {
        return 'Pass';
      }
    }
    return 'Pass';
  }

  /**
   * Get GPS Check Label
   */
  private getGpsCheckLabel(row: IQcAgencyProgressDetailInterviewResult): string {
    if (row.gps_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PASS) {
      return 'Within range';
    } else if (row.gps_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_FAIL) {
      return 'Outside range';
    } else if (row.gps_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING) {
      return 'Checks Pending';
    } else if (row.gps_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_NOT_REQUIRED) {
      return 'Within range';
    } else {
      return '-';
    }
  }

  /**
   * Get TBC/IVR Validated Label
   */
  private getTbcIvrValidatedLabel(row: IQcAgencyProgressDetailInterviewResult): string {
    if (row.broadcast_status === QcAgencyProgressDetailRepository.STATUS_QC_PASS) {
      return 'Pass';
    } else if (row.broadcast_status === QcAgencyProgressDetailRepository.STATUS_QC_FAIL) {
      return 'Fail';
    } else {
      return '-';
    }
  }

  /**
   * Get TBC/IVR Respondent Confirmed Label
   */
  private getTbcIvrRespondentConfirmedLabel(row: IQcAgencyProgressDetailInterviewResult): string {
    if (row.broadcast_status === QcAgencyProgressDetailRepository.STATUS_QC_PASS) {
      // Since broadcast_call_dtmf doesn't exist, return 'NA' for now
      return 'NA';
    } else {
      return '-';
    }
  }

  /**
   * Get TBC Manual Label
   */
  private getTbcManualLabel(row: IQcAgencyProgressDetailInterviewResult): string {
    if (row.tele_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PASS) {
      return 'Pass';
    } else if (row.tele_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_FAIL) {
      return 'Fail';
    } else if (row.tele_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING) {
      return 'Pending';
    } else if (row.tele_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_NOT_REQUIRED) {
      return 'NA';
    } else {
      return '-';
    }
  }

  /**
   * Get Audio Label
   */
  private getAudioLabel(row: any): string {
    const qc_audio_status = row.qc_audio_status || 0;
    if (qc_audio_status === QcAgencyProgressDetailRepository.STATUS_QC_PASS) {
      return 'Pass';
    } else if (qc_audio_status === QcAgencyProgressDetailRepository.STATUS_QC_FAIL) {
      return 'Fail';
    } else if (qc_audio_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING) {
      return 'Pending';
    } else if (qc_audio_status === QcAgencyProgressDetailRepository.STATUS_QC_NOT_REQUIRED) {
      return 'NA';
    } else {
      return '-';
    }
  }

  private isEditAvailable(row: any): boolean {
    // Edit is available if the interview is not completed or has pending QC
    const tele_qc = row.tele_qc || row.qc || 0;
    const audio_qc = row.audio_qc || row.qc || 0;
    const tele_qc_status = row.tele_qc_status || row.qc_status || 0;
    const qc_audio_status = row.qc_audio_status || 0;
    
    return (tele_qc === 1 || audio_qc === 1) && 
           (tele_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING || 
            qc_audio_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING);
  }

  /**
   * Build date conditions based on report_days pattern
   */
  private buildDateConditions(report_days?: string, custom_date?: string, custom_date_end?: string): string {
    if (!report_days || report_days === 'all') {
      return '';
    }

    switch (report_days) {
      case 'today':
        return ` AND i.call_date = '${this.getDateString(0)}'`;
      case 'yesterday':
        return ` AND i.call_date = '${this.getDateString(-1)}'`;
      case 'dby': // day before yesterday
        return ` AND i.call_date = '${this.getDateString(-2)}'`;
      case 'custom':
        if (custom_date && custom_date_end) {
          return ` AND i.call_date >= '${custom_date}' AND i.call_date <= '${custom_date_end}'`;
        }
        break;
      case 'l3': // last 3 days
        return ` AND i.call_date >= '${this.getDateString(-3)}' AND i.call_date < '${this.getDateString(0)}'`;
      case 'l7': // last 7 days
        return ` AND i.call_date >= '${this.getDateString(-7)}' AND i.call_date < '${this.getDateString(0)}'`;
      case 'l15': // last 15 days
        return ` AND i.call_date >= '${this.getDateString(-15)}' AND i.call_date < '${this.getDateString(0)}'`;
      case 'currentmonth':
        const firstDayOfMonth = new Date().toISOString().slice(0, 7) + '-01';
        return ` AND i.call_date >= '${firstDayOfMonth}' AND i.call_date < '${this.getDateString(0)}'`;
      default: // today
        return ` AND i.call_date = '${this.getDateString(0)}'`;
    }

    return '';
  }

  /**
   * Get date string for given offset (0 = today, -1 = yesterday, etc.)
   */
  private getDateString(offset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().split('T')[0];
  }
}
