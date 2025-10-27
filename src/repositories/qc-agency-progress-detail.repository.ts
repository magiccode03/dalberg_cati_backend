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
import { executeAnalyticsQuery } from '@/database/analytics';
import { BaseRepository } from './base.repository';
import { QcAgencyProgressDetailSearchDto } from '@/dto/qc-agency-progress-detail.dto';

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
  
  async getProgressDetail(filters: QcAgencyProgressDetailSearchDto, agencyId: number): Promise<{
    interviews: any[];
    totalCount: number;
  }> {
    try {
      // Get QC user IDs for the agency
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
      const interviews = results.map((row: IQcAgencyProgressDetailInterviewResult) => 
        this.mapInterviewResult(row)
      );

      return { interviews, totalCount };
    } catch (error) {
      this.logError('getProgressDetail', error);
      throw error;
    }
  }

  async getFilterOptions(agencyId: number, acCode?: number): Promise<IQcAgencyProgressDetailFilterOptions> {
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

  async getQcUserIds(agencyId: number): Promise<number[]> {
    try {
      const query = `
        SELECT qc_id 
        FROM qc_user 
        WHERE agency_id = ? 
        AND (tele = 1 OR audio = 1)
      `;
      
      const results = await executeAnalyticsQuery(query, [agencyId]);
      return results.map((row: any) => row.qc_id);
    } catch (error) {
      this.logError('getQcUserIds', error);
      throw error;
    }
  }

  async getInterviewDates(agencyId: number): Promise<string[]> {
    try {
      const query = `
        SELECT DISTINCT i.interview_date
        FROM interview i
        INNER JOIN qc_user qu ON (i.tele_qc_id = qu.qc_id OR i.audio_qc_id = qu.qc_id)
        WHERE qu.agency_id = ?
        AND (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
        AND i.interview_date IS NOT NULL
        ORDER BY i.interview_date DESC
      `;
      
      const results = await executeAnalyticsQuery(query, [agencyId]);
      return results.map((row: any) => row.interview_date);
    } catch (error) {
      this.logError('getInterviewDates', error);
      throw error;
    }
  }

  async getAcCodes(agencyId: number): Promise<Array<{ ac_code: number; ac_name: string }>> {
    try {
      const query = `
        SELECT DISTINCT i.ac_code, ma.ac_name
        FROM interview i
        INNER JOIN master_ac ma ON i.ac_code = ma.ac_code
        INNER JOIN qc_user qu ON (i.tele_qc_id = qu.qc_id OR i.audio_qc_id = qu.qc_id)
        WHERE qu.agency_id = ?
        AND (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
        ORDER BY i.ac_code ASC
      `;
      
      const results = await executeAnalyticsQuery(query, [agencyId]);
      return results.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name
      }));
    } catch (error) {
      this.logError('getAcCodes', error);
      throw error;
    }
  }

  async getInterviewerIds(agencyId: number, acCode?: number): Promise<Array<{ interviewer_id: string; interviewer_name: string }>> {
    try {
      let query = `
        SELECT DISTINCT i.interviewer_id, 
               CONCAT('Interviewer ', i.interviewer_id) as interviewer_name
        FROM interview i
        INNER JOIN qc_user qu ON (i.tele_qc_id = qu.qc_id OR i.audio_qc_id = qu.qc_id)
        WHERE qu.agency_id = ?
        AND (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
        AND i.interviewer_id IS NOT NULL
        AND i.interviewer_id != ''
      `;
      
      const params: any[] = [agencyId];
      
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

  async getQcDates(agencyId: number): Promise<string[]> {
    try {
      const query = `
        SELECT DISTINCT COALESCE(i.tele_qc_complete_date, i.audio_qc_complete_date) as qc_date
        FROM interview i
        INNER JOIN qc_user qu ON (i.tele_qc_id = qu.qc_id OR i.audio_qc_id = qu.qc_id)
        WHERE qu.agency_id = ?
        AND (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
        AND (i.tele_qc_complete_date IS NOT NULL OR i.audio_qc_complete_date IS NOT NULL)
        ORDER BY qc_date DESC
      `;
      
      const results = await executeAnalyticsQuery(query, [agencyId]);
      return results
        .map((row: any) => row.qc_date)
        .filter(date => date !== null);
    } catch (error) {
      this.logError('getQcDates', error);
      throw error;
    }
  }

  async getQcUsers(agencyId: number): Promise<Array<{ qc_id: number; qc_name: string }>> {
    try {
      const query = `
        SELECT qc_id, name as qc_name
        FROM qc_user
        WHERE agency_id = ?
        AND (tele = 1 OR audio = 1)
        ORDER BY name ASC
      `;
      
      const results = await executeAnalyticsQuery(query, [agencyId]);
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
        i.server_id,
        i.interview_date,
        i.ac_code,
        ma.ac_name,
        ma.district_name,
        ma.pc_name,
        i.ps_code,
        mps.polling_station_name as ps_name,
        i.interviewer_id,
        i.supervisor_id,
        i.user_id,
        i.respondent_name,
        i.gender,
        i.age,
        i.mobile_no,
        i.social_category,
        i.religion,
        i.audio_qc_complete_date,
        i.audio_qc_status,
        i.audio_qc_id,
        i.audio1_status,
        i.audio_qc_rejection_level,
        i.tele_qc_complete_date,
        i.tele_qc_status,
        i.tele_qc_id,
        i.qc_audio_status,
        i.qc_scenario_color,
        i.outcome_color,
        i.gps_qc_status,
        i.broadcast_status,
        i.audio1_status,
        i.agency_id,
        i.tele_qc,
        i.audio_qc,
        i.status,
        i.status_reason_reject,
        i.broadcast_call_dtmf,
        i.submission_token,
        i.audio,
        i.audio_duration,
        i.start_time,
        i.end_time,
        i.status,
        i.gps_lat,
        i.gps_lng,
        i.gps,
        i.qc_scenario,
        i.manual_qc
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
      WHERE (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
      AND (i.tele_qc_id IN (${qcUserIdsStr}) OR i.audio_qc_id IN (${qcUserIdsStr}))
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
      FROM interview i
      WHERE (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
      AND (i.tele_qc_id IN (${qcUserIdsStr}) OR i.audio_qc_id IN (${qcUserIdsStr}))
    `;

    // Add filters
    query += this.buildFilterConditions(filters);

    return query;
  }

  private buildFilterConditions(filters: QcAgencyProgressDetailSearchDto): string {
    let conditions = '';

    if (filters.server_id) {
      conditions += ` AND i.server_id = ${filters.server_id}`;
    }

    if (filters.interview_date) {
      conditions += ` AND i.interview_date = '${filters.interview_date}'`;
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
        conditions += ` AND (i.tele_qc_complete_date IN (${qcDatesStr}) OR i.audio_qc_complete_date IN (${qcDatesStr}))`;
      } else {
        conditions += ` AND (i.tele_qc_complete_date = '${filters.qc_date}' OR i.audio_qc_complete_date = '${filters.qc_date}')`;
      }
    }

    if (filters.qc_id) {
      conditions += ` AND (i.tele_qc_id = ${filters.qc_id} OR i.audio_qc_id = ${filters.qc_id})`;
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
      conditions += ` AND i.qc_scenario_color IN (${colorsStr})`;
    }

    return conditions;
  }

  private buildSorting(sortBy?: string, sortOrder?: 'ASC' | 'DESC'): string {
    const validSortFields = ['server_id', 'interview_date', 'ac_code', 'interviewer_id', 'audio_qc_complete_date'];
    const field = sortBy && validSortFields.includes(sortBy) ? sortBy : 'server_id';
    const order = sortOrder === 'DESC' ? 'DESC' : 'ASC';
    
    return ` ORDER BY i.${field} ${order}`;
  }

  private addPaginationToQuery(query: string, page: number, pageSize: number): string {
    const offset = (page - 1) * pageSize;
    return `${query} LIMIT ${pageSize} OFFSET ${offset}`;
  }

  private mapInterviewResult(row: IQcAgencyProgressDetailInterviewResult): any {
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
      gender: this.mapGender(row.gender),
      age: row.age,
      mobile_no: row.mobile_no,
      social_category: row.social_category,
      religion: row.religion,
      audio_qc_complete_date: row.audio_qc_complete_date,
      audio_qc_status: this.mapQcStatus(row.audio_qc_status),
      audio_qc_id: row.audio_qc_id,
      audio1_status: this.mapQcStatus(row.audio1_status),
      audio_label: this.mapAudioLabel(row.audio_qc_status),
      audio_qc_rejection_level: row.audio_qc_rejection_level,
      qc_audio_status: row.qc_audio_status,
      tele_qc_complete_date: row.tele_qc_complete_date,
      tele_qc_status: this.mapQcStatus(row.tele_qc_status),
      tele_qc_id: row.tele_qc_id,
      qc_outcome: this.getQcOutcomeLabel(row),
      qc_scenario_color: row.qc_scenario_color,
      outcome_color: row.outcome_color,
      edit_available: this.isEditAvailable(row),
      gps_qc_status: this.mapQcStatus(row.gps_qc_status),
      broadcast_status: this.mapQcStatus(row.broadcast_status),
      audio_1_quality: this.mapQcStatus(row.audio1_status),
      submission_token: row.submission_token,
      audio: row.audio,
      audio_duration: row.audio_duration,
      start_time: row.start_time,
      end_time: row.end_time,
      status: row.status,
      gps_lat: row.gps_lat,
      gps_lng: row.gps_lng,
      gps: row.gps,
      qc_scenario: row.qc_scenario,
      manual_qc: row.manual_qc
    };
  }

  private mapGender(gender: number): string {
    const genderMap: { [key: number]: string } = {
      1: 'Male',
      2: 'Female',
      3: 'Other'
    };
    return genderMap[gender] || 'Unknown';
  }

  private mapQcStatus(status: number): string {
    const statusMap: { [key: number]: string } = {
      [QcAgencyProgressDetailRepository.STATUS_QC_PASS]: 'Pass',
      [QcAgencyProgressDetailRepository.STATUS_QC_FAIL]: 'Fail',
      [QcAgencyProgressDetailRepository.STATUS_QC_PENDING]: 'Pending',
      [QcAgencyProgressDetailRepository.STATUS_QC_NOT_REQUIRED]: 'NA'
    };
    return statusMap[status] || 'Unknown';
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
      [QcAgencyProgressDetailRepository.STATUS_QC_PASS]: 'Pass',
      [QcAgencyProgressDetailRepository.STATUS_QC_FAIL]: 'Fail', 
      [QcAgencyProgressDetailRepository.STATUS_QC_PENDING]: 'Pending',
      [QcAgencyProgressDetailRepository.STATUS_QC_NOT_REQUIRED]: 'NA'
    };
    return statusMap[audioQcStatus] || '-';
  }

  /**
   * Get QC Outcome Label based on complex business logic
   * Implements the same logic as the PHP getQcoutcomelabel method
   */
  private getQcOutcomeLabel(row: IQcAgencyProgressDetailInterviewResult): string {
    const screeningLabel = this.getScreeningLabel(row);
    const gpsCheckLabel = this.getGpsCheckLabel(row);
    const tbcIvrValidatedLabel = this.getTbcIvrValidatedLabel(row);
    const tbcIvrRespondentConfirmedLabel = this.getTbcIvrRespondentConfirmedLabel(row);
    const tbcManualLabel = this.getTbcManualLabel(row);
    const audioLabel = this.getAudioLabel(row);

    // Screening Fail
    if (screeningLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    // GPS Fail
    if (screeningLabel === 'Pass' && gpsCheckLabel === 'Outside range') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    // Under QC
    if (screeningLabel === 'Pass' && [
      QcAgencyProgressDetailRepository.STATUS_RECIVIED,
      QcAgencyProgressDetailRepository.STATUS_UNDERQC,
      QcAgencyProgressDetailRepository.STATUS_GPS_PASS
    ].includes(row.status)) {
      return '<span class="badge badge-primary">Pending</span>'; // Blue Badge
    }

    // Complex combinations for Red Badge (200-216)
    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === '-' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'Fail' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'NA' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'NA' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Fail' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Fail' && audioLabel === 'NA') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'Fail' && audioLabel === 'NA') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Fail' && tbcManualLabel === 'Fail' && audioLabel === 'NA') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Fail' && tbcManualLabel === 'NA' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Fail' && tbcManualLabel === 'Fail' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === '-' && audioLabel === '-') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'NA' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === '-' && audioLabel === '-') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === '-' && audioLabel === '-') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Fail' && audioLabel === 'Fail') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Fail' && audioLabel === 'NA') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Fail' && audioLabel === 'NA') {
      return '<span class="badge badge-danger">Fail</span>'; // Red Badge
    }

    // Green Badge combinations (100-127)
    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Fail' && tbcManualLabel === '-' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'Fail' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === '-' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Pass' && tbcManualLabel === '-' && audioLabel === 'Fail') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'Pass' && audioLabel === 'Fail') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'Pass' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'NA' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'NA' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Pass' && tbcManualLabel === '-' && audioLabel === '-') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Pass' && audioLabel === 'NA') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Fail' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Fail' && tbcManualLabel === 'NA' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'NA' && tbcManualLabel === 'Pass' && audioLabel === 'NA') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Pass' && audioLabel === 'NA') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Pass' && tbcManualLabel === 'Fail' && audioLabel === 'Fail') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Pass' && audioLabel === 'Fail') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Fail' && tbcManualLabel === 'Pass' && audioLabel === 'NA') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Pass' && tbcManualLabel === 'Pass' && audioLabel === 'NA') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'NA' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Pass' && tbcManualLabel === 'Fail' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Fail' && tbcManualLabel === 'Fail' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcIvrRespondentConfirmedLabel === 'Pass' && tbcManualLabel === 'NA' && audioLabel === 'NA') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Fail' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Pass' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'NA' && audioLabel === 'NA') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Fail' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Pass' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === '-' && 
        tbcIvrRespondentConfirmedLabel === '-' && tbcManualLabel === 'Pass' && audioLabel === 'Fail') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    if (screeningLabel === 'Pass' && tbcIvrValidatedLabel === 'Pass' && 
        tbcManualLabel === 'Pass' && audioLabel === 'Pass') {
      return '<span class="badge badge-success">Pass</span>'; // Green Badge
    }

    // Default fallback
    return 'Unknown';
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
      if (row.broadcast_call_dtmf === '1') {
        return 'Pass';
      } else if (row.broadcast_call_dtmf === '2') {
        return 'Fail';
      } else {
        return 'NA';
      }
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
  private getAudioLabel(row: IQcAgencyProgressDetailInterviewResult): string {
    if (row.audio_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PASS) {
      return 'Pass';
    } else if (row.audio_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_FAIL) {
      return 'Fail';
    } else if (row.audio_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING) {
      return 'Pending';
    } else if (row.audio_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_NOT_REQUIRED) {
      return 'NA';
    } else {
      return '-';
    }
  }

  private isEditAvailable(row: IQcAgencyProgressDetailInterviewResult): boolean {
    // Edit is available if the interview is not completed or has pending QC
    return (row.tele_qc === 1 || row.audio_qc === 1) && 
           (row.tele_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING || 
            row.audio_qc_status === QcAgencyProgressDetailRepository.STATUS_QC_PENDING);
  }
}
