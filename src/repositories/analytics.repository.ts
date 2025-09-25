/**
 * Analytics Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for analytics functionality
 */

import { 
  IAnalyticsRepository,
  IDashboardOverview,
  IStatusBreakdown,
  IACProgress,
  IPollingStationsProgress,
  ISurveyDates,
  ISampleStatistics,
  IQCFailReport,
  IGPSSearchFilters,
  IInterviewDetail,
  IGenderWiseDemographic,
  IProgressReportFilters,
  IProgressReport,
  IRejectReportFilters,
  ISampleSizeSetting,
  ISurveyDatesSetting,
  IProjectThemeSetting
} from '@/interfaces/analytics.interfaces';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { BaseRepository } from './base.repository';

export class AnalyticsRepository extends BaseRepository implements IAnalyticsRepository {
  
  async getDashboardOverview(): Promise<IDashboardOverview> {
    try {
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

      // Get interviewers on field
      const interviewersResult = await executeAnalyticsQueryOne<{ interviewers_on_field: number }>(
        'SELECT COUNT(DISTINCT interviewer_id) AS interviewers_on_field FROM interview WHERE status != 0'
      );

      // Get total rejections
      const totalRejectionsResult = await executeAnalyticsQueryOne<{ total_rejections: number }>(
        'SELECT COUNT(*) AS total_rejections FROM interview WHERE status IN (20, 25)'
      );

      // Calculate total days pending
      const totalDaysPending = startDateResult?.survey_start_date && endDateResult?.survey_end_date
        ? Math.ceil((new Date(endDateResult.survey_end_date).getTime() - new Date(startDateResult.survey_start_date).getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      // Calculate balance sample to be achieved
      const balanceSample = (totalSampleResult?.total_sample_to_be_achieved || 0) - (validInterviewsResult?.total_valid_interviews || 0);

      return {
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
    } catch (error) {
      this.logError('getDashboardOverview', error);
      throw error;
    }
  }

  async getStatusBreakdown(): Promise<IStatusBreakdown> {
    try {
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

      return {
        gps_check_pending: gpsCheckPendingResult?.gps_check_pending || 0,
        under_qc: underQcResult?.under_qc || 0,
        due_to_auto_checks: autoChecksResult?.due_to_auto_checks || 0,
        due_to_tbc: tbcResult?.due_to_tbc || 0,
        due_to_gps_checks: gpsChecksResult?.due_to_gps_checks || 0,
        interviews_without_phone: withoutPhoneResult?.interviews_without_phone || 0,
      };
    } catch (error) {
      this.logError('getStatusBreakdown', error);
      throw error;
    }
  }

  async getACProgress(minSamplePerAC: number, acSample: number): Promise<IACProgress> {
    try {
      // ACs yet to start
      const acsYetToStartResult = await executeAnalyticsQueryOne<{ acs_yet_to_start: number }>(
        `SELECT COUNT(*) AS acs_yet_to_start FROM (
          SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) < ?
        ) t`,
        [minSamplePerAC]
      );

      // ACs in progress
      const acsInProgressResult = await executeAnalyticsQueryOne<{ acs_in_progress: number }>(
        `SELECT COUNT(*) AS acs_in_progress FROM (
          SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) >= ? AND COUNT(*) < ?
        ) t`,
        [minSamplePerAC, acSample]
      );

      // ACs completed
      const acsCompletedResult = await executeAnalyticsQueryOne<{ acs_completed: number }>(
        `SELECT COUNT(*) AS acs_completed FROM (
          SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) >= ?
        ) t`,
        [acSample]
      );

      return {
        acs_yet_to_start: acsYetToStartResult?.acs_yet_to_start || 0,
        acs_in_progress: acsInProgressResult?.acs_in_progress || 0,
        acs_completed: acsCompletedResult?.acs_completed || 0,
        min_sample_per_ac: minSamplePerAC,
        ac_sample: acSample,
      };
    } catch (error) {
      this.logError('getACProgress', error);
      throw error;
    }
  }

  async getPollingStationsProgress(psSample: number): Promise<IPollingStationsProgress> {
    try {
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
        [psSample]
      );

      // Polling stations completed
      const completedResult = await executeAnalyticsQueryOne<{ polling_stations_completed: number }>(
        `SELECT COUNT(DISTINCT CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,''))) AS polling_stations_completed 
         FROM interview WHERE status = 10 
         GROUP BY CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,'')) 
         HAVING COUNT(*) >= ?`,
        [psSample]
      );

      // Calculate polling stations yet to start
      const totalToBeSampled = 4674; // This should come from survey_setting table
      const pollingStationsYetToStart = totalToBeSampled - (totalSampledResult?.total_polling_stations_sampled || 0);

      return {
        total_polling_stations_sampled: totalSampledResult?.total_polling_stations_sampled || 0,
        polling_stations_yet_to_start: pollingStationsYetToStart,
        polling_stations_in_progress: inProgressResult?.polling_stations_in_progress || 0,
        polling_stations_completed: completedResult?.polling_stations_completed || 0,
        ps_sample: psSample,
      };
    } catch (error) {
      this.logError('getPollingStationsProgress', error);
      throw error;
    }
  }

  async getSurveyDates(): Promise<ISurveyDates> {
    try {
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

      return {
        survey_start_date: startDateResult?.survey_start_date || null,
        survey_end_date: endDateResult?.survey_end_date || null,
        total_no_of_days: totalDaysPending,
      };
    } catch (error) {
      this.logError('getSurveyDates', error);
      throw error;
    }
  }

  async getSampleStatistics(): Promise<ISampleStatistics> {
    try {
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

      return {
        total_sample_to_be_achieved: totalSampleResult?.total_sample_to_be_achieved || 0,
        total_interviews_conducted: totalInterviewsResult?.total_interviews_conducted || 0,
        total_valid_interviews: validInterviewsResult?.total_valid_interviews || 0,
        balance_sample_to_be_achieved: balanceSample,
      };
    } catch (error) {
      this.logError('getSampleStatistics', error);
      throw error;
    }
  }

  async getQCFailReport(agencyId: number): Promise<IQCFailReport> {
    try {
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
    } catch (error) {
      this.logError('getQCFailReport', error);
      throw error;
    }
  }

  async getReQCFailReport(agencyId: number): Promise<IQCFailReport> {
    // Similar implementation to getQCFailReport but for Re-QC
    // Implementation details would be similar to the QC version
    throw new Error('Method not implemented.');
  }

  async getGPSMapData(filters: IGPSSearchFilters): Promise<any> {
    try {
      // Build WHERE conditions
      let whereConditions = ['agency_id = ?'];
      let queryParams: any[] = [filters.agency_id || 1];

      if (filters.interview_date) {
        whereConditions.push('interview_date LIKE ?');
        queryParams.push(`%${filters.interview_date}%`);
      }

      if (filters.ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(filters.ac_code);
      }

      if (filters.ps_code) {
        whereConditions.push('ps_code = ?');
        queryParams.push(filters.ps_code);
      }

      if (filters.interviewer_id) {
        whereConditions.push('interviewer_id = ?');
        queryParams.push(filters.interviewer_id);
      }

      if (filters.status) {
        whereConditions.push('status = ?');
        queryParams.push(filters.status);
      }

      if (filters.server_id) {
        whereConditions.push('server_id = ?');
        queryParams.push(filters.server_id);
      }

      const whereClause = whereConditions.join(' AND ');

      // Get GPS data
      const gpsData = await executeAnalyticsQuery<any>(
        `SELECT server_id, gps, status, app_instance_id, start_time 
         FROM interview 
         WHERE ${whereClause}
         ORDER BY app_instance_id ASC 
         LIMIT ?`,
        [...queryParams, filters.limit || 2000]
      );

      // Get total count
      const totalCountResult = await executeAnalyticsQueryOne<{ count: number }>(
        `SELECT COUNT(*) as count FROM interview WHERE ${whereClause}`,
        queryParams
      );

      const totalCount = totalCountResult?.count || 0;
      const filteredCount = gpsData.length;

      return {
        gps_data: gpsData,
        total_count: totalCount,
        filtered_count: filteredCount,
        pagination: {
          limit: filters.limit || 2000,
          offset: 0,
          has_more: filteredCount >= (filters.limit || 2000)
        }
      };
    } catch (error) {
      this.logError('getGPSMapData', error);
      throw error;
    }
  }

  async getInterviewDetail(serverId: number, fId?: number): Promise<IInterviewDetail> {
    try {
      let query: string;
      let params: any[];

      if (fId) {
        query = `
          SELECT 
            i.server_id,
            i.interview_date,
            i.start_time,
            i.end_time,
            i.total_duration,
            i.respondent_name,
            i.mobile_no,
            i.age,
            i.gender,
            i.gps,
            i.gps_lat,
            i.gps_lng,
            i.status,
            i.audio1,
            i.audio2,
            i.audio3,
            i.audio4,
            i.audio5,
            i.audio1_status,
            i.audio_qc_status,
            i.qc_recheck_status_audio,
            i.ac_code,
            i.ps_code,
            i.interviewer_id,
            i.supervisor_id,
            ma.ac_name,
            mps.polling_station_name,
            inst.*
          FROM interview i
          LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
          LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
          LEFT JOIN instance inst ON i.server_id = inst.server_id AND inst.f_id = ?
          WHERE i.server_id = ?
        `;
        params = [fId, serverId];
      } else {
        query = `
          SELECT 
            i.server_id,
            i.interview_date,
            i.start_time,
            i.end_time,
            i.total_duration,
            i.respondent_name,
            i.mobile_no,
            i.age,
            i.gender,
            i.gps,
            i.gps_lat,
            i.gps_lng,
            i.status,
            i.audio1,
            i.audio2,
            i.audio3,
            i.audio4,
            i.audio5,
            i.audio1_status,
            i.audio_qc_status,
            i.qc_recheck_status_audio,
            i.ac_code,
            i.ps_code,
            i.interviewer_id,
            i.supervisor_id,
            ma.ac_name,
            mps.polling_station_name,
            inst.*
          FROM interview i
          LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
          LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
          LEFT JOIN instance inst ON i.server_id = inst.server_id
          WHERE i.server_id = ?
          ORDER BY inst.f_id DESC
          LIMIT 1
        `;
        params = [serverId];
      }

      const interviewDetail = await executeAnalyticsQueryOne<any>(query, params);

      if (!interviewDetail) {
        throw new Error('Interview not found');
      }

      return interviewDetail;
    } catch (error) {
      this.logError('getInterviewDetail', error);
      throw error;
    }
  }

  async getGenderWiseDemographic(): Promise<IGenderWiseDemographic> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.male_min_sample,
          ma.female_min_sample,
          COUNT(CASE WHEN i.gender = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as male_covered,
          COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as female_covered,
          COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
        FROM master_ac ma
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        WHERE ma.ac_code != 0
        GROUP BY ma.ac_code, ma.ac_name, ma.male_min_sample, ma.female_min_sample
        ORDER BY ma.ac_code
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Calculate summary totals
      const summary = results.reduce((acc, row) => {
        acc.total_sample_achieved += row.sample_achieved;
        acc.total_male_quota += row.male_min_sample;
        acc.total_female_quota += row.female_min_sample;
        acc.total_male_covered += row.male_covered;
        acc.total_female_covered += row.female_covered;
        return acc;
      }, {
        total_sample_achieved: 0,
        total_male_quota: 0,
        total_female_quota: 0,
        total_male_covered: 0,
        total_female_covered: 0,
        total_male_balance: 0,
        total_female_balance: 0
      });

      summary.total_male_balance = summary.total_male_quota - summary.total_male_covered;
      summary.total_female_balance = summary.total_female_quota - summary.total_female_covered;

      return {
        constituencies: results,
        summary
      };
    } catch (error) {
      this.logError('getGenderWiseDemographic', error);
      throw error;
    }
  }

  // Placeholder implementations for other methods
  async getAgeWiseDemographic(): Promise<any> {
    throw new Error('Method not implemented.');
  }

  async getReligionWiseDemographic(): Promise<any> {
    throw new Error('Method not implemented.');
  }

  async getSocialCategoryWiseDemographic(): Promise<any> {
    throw new Error('Method not implemented.');
  }

  async getCasteWiseDemographic(): Promise<any> {
    throw new Error('Method not implemented.');
  }

  async getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport> {
    throw new Error('Method not implemented.');
  }

  async getRejectReport(filters: IRejectReportFilters): Promise<any> {
    throw new Error('Method not implemented.');
  }

  async getSampleSizeSetting(): Promise<ISampleSizeSetting[]> {
    try {
      const query = `
        SELECT 
          id,
          total_sample,
          ac_sample,
          pollingstation_sample,
          pollingstation_overdraft_limit,
          enumerator_sample,
          female_quota,
          ps_cricle_radius
        FROM survey_setting
        ORDER BY updated_at DESC
      `;

      return await executeAnalyticsQuery<ISampleSizeSetting>(query);
    } catch (error) {
      this.logError('getSampleSizeSetting', error);
      throw error;
    }
  }

  async getSurveyDatesSetting(): Promise<ISurveyDatesSetting[]> {
    try {
      const query = `
        SELECT 
          id,
          survey_start_date,
          survey_end_date
        FROM survey_setting
        ORDER BY updated_at DESC
      `;

      return await executeAnalyticsQuery<ISurveyDatesSetting>(query);
    } catch (error) {
      this.logError('getSurveyDatesSetting', error);
      throw error;
    }
  }

  async getProjectThemeSetting(): Promise<IProjectThemeSetting[]> {
    try {
      const query = `
        SELECT 
          id,
          qc_theme,
          client_theme,
          pmt_theme,
          quality_theme
        FROM survey_setting
        ORDER BY updated_at DESC
      `;

      return await executeAnalyticsQuery<IProjectThemeSetting>(query);
    } catch (error) {
      this.logError('getProjectThemeSetting', error);
      throw error;
    }
  }

  async getQuestionTypeSetting(): Promise<any> {
    throw new Error('Method not implemented.');
  }
}
