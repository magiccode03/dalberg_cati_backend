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

  async getAgeWiseDemographic(): Promise<any> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.age_18_24_min_sample,
          ma.age_25_34_min_sample,
          ma.age_35_50_min_sample,
          ma.age_50_above_min_sample,
          COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_18_24_covered,
          COUNT(CASE WHEN i.age BETWEEN 25 AND 34 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_25_34_covered,
          COUNT(CASE WHEN i.age BETWEEN 35 AND 50 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_35_50_covered,
          COUNT(CASE WHEN i.age >= 51 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_50_above_covered,
          COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
        FROM master_ac ma
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        WHERE ma.ac_code != 0
        GROUP BY ma.ac_code, ma.ac_name, ma.age_18_24_min_sample, ma.age_25_34_min_sample, ma.age_35_50_min_sample, ma.age_50_above_min_sample
        ORDER BY ma.ac_code
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Calculate summary totals
      const summary = results.reduce((acc, row) => {
        acc.total_sample_achieved += row.sample_achieved;
        acc.age_groups['18_24'].quota += row.age_18_24_min_sample;
        acc.age_groups['18_24'].covered += row.age_18_24_covered;
        acc.age_groups['25_34'].quota += row.age_25_34_min_sample;
        acc.age_groups['25_34'].covered += row.age_25_34_covered;
        acc.age_groups['35_50'].quota += row.age_35_50_min_sample;
        acc.age_groups['35_50'].covered += row.age_35_50_covered;
        acc.age_groups['50_above'].quota += row.age_50_above_min_sample;
        acc.age_groups['50_above'].covered += row.age_50_above_covered;
        return acc;
      }, {
        total_sample_achieved: 0,
        age_groups: {
          '18_24': { quota: 0, covered: 0, balance: 0 },
          '25_34': { quota: 0, covered: 0, balance: 0 },
          '35_50': { quota: 0, covered: 0, balance: 0 },
          '50_above': { quota: 0, covered: 0, balance: 0 }
        }
      });

      // Calculate balances
      Object.keys(summary.age_groups).forEach(key => {
        const group = summary.age_groups[key as keyof typeof summary.age_groups];
        group.balance = group.quota - group.covered;
      });

      return {
        summary,
        constituencies: results
      };
    } catch (error) {
      this.logError('getAgeWiseDemographic', error);
      throw error;
    }
  }

  async getReligionWiseDemographic(): Promise<any> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.hindu,
          ma.muslim,
          ma.christian,
          (ma.religion_others + ma.religion_not_stated + ma.sikh + ma.buddhist + ma.jain) as others,
          COUNT(CASE WHEN i.religion = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as hindu_sample,
          COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as muslim_sample,
          COUNT(CASE WHEN i.religion = 3 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as christian_sample,
          COUNT(CASE WHEN i.religion >= 4 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as others_sample,
          COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
        FROM master_ac ma
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        WHERE ma.ac_code != 0
        GROUP BY ma.ac_code, ma.ac_name, ma.hindu, ma.muslim, ma.christian, ma.religion_others, ma.religion_not_stated, ma.sikh, ma.buddhist, ma.jain
        ORDER BY ma.ac_code
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Calculate summary totals
      const summary = results.reduce((acc, row) => {
        acc.total_sample_achieved += row.sample_achieved;
        acc.religion_groups.hindu.population += row.hindu;
        acc.religion_groups.hindu.sample += row.hindu_sample;
        acc.religion_groups.muslim.population += row.muslim;
        acc.religion_groups.muslim.sample += row.muslim_sample;
        acc.religion_groups.christian.population += row.christian;
        acc.religion_groups.christian.sample += row.christian_sample;
        acc.religion_groups.others.population += row.others;
        acc.religion_groups.others.sample += row.others_sample;
        return acc;
      }, {
        total_sample_achieved: 0,
        religion_groups: {
          hindu: { population: 0, sample: 0, difference: 0 },
          muslim: { population: 0, sample: 0, difference: 0 },
          christian: { population: 0, sample: 0, difference: 0 },
          others: { population: 0, sample: 0, difference: 0 }
        }
      });

      // Calculate differences (population vs sample percentages)
      const totalPopulation = Object.values(summary.religion_groups).reduce((sum: number, group: any) => sum + (group.population as number), 0);
      const totalSample = Object.values(summary.religion_groups).reduce((sum: number, group: any) => sum + (group.sample as number), 0);

      Object.keys(summary.religion_groups).forEach(key => {
        const group = summary.religion_groups[key as keyof typeof summary.religion_groups] as any;
        if ((totalPopulation as number) > 0) {
          group.population = ((group.population as number) / (totalPopulation as number)) * 100;
        }
        if ((totalSample as number) > 0) {
          group.sample = ((group.sample as number) / (totalSample as number)) * 100;
        }
        group.difference = (group.population as number) - (group.sample as number);
      });

      return {
        summary,
        constituencies: results
      };
    } catch (error) {
      this.logError('getReligionWiseDemographic', error);
      throw error;
    }
  }

  async getSocialCategoryWiseDemographic(): Promise<any> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.sc,
          ma.st,
          ma.general_obc,
          COUNT(CASE WHEN i.social_category BETWEEN 1 AND 1000 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sc_sample,
          COUNT(CASE WHEN i.social_category BETWEEN 1001 AND 1200 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as st_sample,
          COUNT(CASE WHEN i.social_category BETWEEN 2001 AND 2200 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as general_obc_sample,
          COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
        FROM master_ac ma
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        WHERE ma.ac_code != 0
        GROUP BY ma.ac_code, ma.ac_name, ma.sc, ma.st, ma.general_obc
        ORDER BY ma.ac_code
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Calculate summary totals
      const summary = results.reduce((acc, row) => {
        acc.total_sample_achieved += row.sample_achieved;
        acc.social_categories.sc.population += row.sc;
        acc.social_categories.sc.sample += row.sc_sample;
        acc.social_categories.st.population += row.st;
        acc.social_categories.st.sample += row.st_sample;
        acc.social_categories.general_obc.population += row.general_obc;
        acc.social_categories.general_obc.sample += row.general_obc_sample;
        return acc;
      }, {
        total_sample_achieved: 0,
        social_categories: {
          sc: { population: 0, sample: 0, difference: 0 },
          st: { population: 0, sample: 0, difference: 0 },
          general_obc: { population: 0, sample: 0, difference: 0 }
        }
      });

      // Calculate differences (population vs sample percentages)
      const totalPopulation = Object.values(summary.social_categories).reduce((sum: number, group: any) => sum + (group.population as number), 0);
      const totalSample = Object.values(summary.social_categories).reduce((sum: number, group: any) => sum + (group.sample as number), 0);

      Object.keys(summary.social_categories).forEach(key => {
        const group = summary.social_categories[key as keyof typeof summary.social_categories] as any;
        if ((totalPopulation as number) > 0) {
          group.population = ((group.population as number) / (totalPopulation as number)) * 100;
        }
        if ((totalSample as number) > 0) {
          group.sample = ((group.sample as number) / (totalSample as number)) * 100;
        }
        group.difference = (group.population as number) - (group.sample as number);
      });

      return {
        summary,
        constituencies: results
      };
    } catch (error) {
      this.logError('getSocialCategoryWiseDemographic', error);
      throw error;
    }
  }

  async getCasteWiseDemographic(): Promise<any> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          mac.caste_name,
          mac.caste_code,
          mac.minsample,
          mac.rank,
          COUNT(CASE WHEN i.caste = mac.caste_code AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as caste_covered,
          COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
        FROM master_ac ma
        LEFT JOIN master_ac_caste mac ON ma.ac_code = mac.ac_code
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        WHERE ma.ac_code != 0
        GROUP BY ma.ac_code, ma.ac_name, mac.caste_name, mac.caste_code, mac.minsample, mac.rank
        ORDER BY ma.ac_code, mac.rank
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Calculate summary totals
      const summary = {
        total_sample_achieved: results.reduce((sum, row) => sum + row.sample_achieved, 0),
        total_castes: new Set(results.map(row => row.caste_code)).size
      };

      // Group by constituency
      const constituenciesMap = new Map<number, {
        ac_code: number;
        ac_name: string;
        sample_achieved: number;
        castes: Array<{
          caste_name: string;
          caste_code: number;
          quota: number;
          covered: number;
          balance: number;
          rank: number;
        }>;
      }>();

      results.forEach(row => {
        if (!constituenciesMap.has(row.ac_code)) {
          constituenciesMap.set(row.ac_code, {
            ac_code: row.ac_code,
            ac_name: row.ac_name,
            sample_achieved: row.sample_achieved,
            castes: []
          });
        }

        const constituency = constituenciesMap.get(row.ac_code)!;
        constituency.castes.push({
          caste_name: row.caste_name,
          caste_code: row.caste_code,
          quota: row.minsample,
          covered: row.caste_covered,
          balance: row.minsample - row.caste_covered,
          rank: row.rank
        });
      });

      const constituencies = Array.from(constituenciesMap.values());

      return {
        summary,
        constituencies
      };
    } catch (error) {
      this.logError('getCasteWiseDemographic', error);
      throw error;
    }
  }

  // PC Level Demographic Methods
  async getPCGenderWiseDemographic(): Promise<any> {
    try {
      const query = `
        SELECT 
          pc_code,
          pc_name,
          COUNT(CASE WHEN gender = 1 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as male_sample,
          COUNT(CASE WHEN gender = 2 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as female_sample,
          COUNT(CASE WHEN status IN (10,30,40,50,60,70,80) THEN 1 END) as total_sample
        FROM master_pc mp
        LEFT JOIN interview i ON mp.pc_code = i.pc_code
        WHERE pc_code != 0
        GROUP BY pc_code, pc_name
        ORDER BY pc_code
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Calculate summary totals
      const summary = results.reduce((acc, row) => {
        acc.total_male += row.male_sample;
        acc.total_female += row.female_sample;
        acc.total_sample += row.total_sample;
        return acc;
      }, {
        total_male: 0,
        total_female: 0,
        total_sample: 0
      });

      return {
        summary,
        constituencies: results
      };
    } catch (error) {
      this.logError('getPCGenderWiseDemographic', error);
      throw error;
    }
  }

  async getPCAgeWiseDemographic(): Promise<any> {
    try {
      const query = `
        SELECT 
          pc_code,
          pc_name,
          COUNT(CASE WHEN age BETWEEN 18 AND 24 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_18_24,
          COUNT(CASE WHEN age BETWEEN 25 AND 34 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_25_34,
          COUNT(CASE WHEN age BETWEEN 35 AND 44 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_35_44,
          COUNT(CASE WHEN age BETWEEN 45 AND 54 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_45_54,
          COUNT(CASE WHEN age BETWEEN 55 AND 64 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_55_64,
          COUNT(CASE WHEN age >= 65 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_65_plus,
          COUNT(CASE WHEN status IN (10,30,40,50,60,70,80) THEN 1 END) as total_sample
        FROM master_pc mp
        LEFT JOIN interview i ON mp.pc_code = i.pc_code
        WHERE pc_code != 0
        GROUP BY pc_code, pc_name
        ORDER BY pc_code
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Calculate summary totals
      const summary = results.reduce((acc, row) => {
        acc.total_18_24 += row.age_18_24;
        acc.total_25_34 += row.age_25_34;
        acc.total_35_44 += row.age_35_44;
        acc.total_45_54 += row.age_45_54;
        acc.total_55_64 += row.age_55_64;
        acc.total_65_plus += row.age_65_plus;
        acc.total_sample += row.total_sample;
        return acc;
      }, {
        total_18_24: 0,
        total_25_34: 0,
        total_35_44: 0,
        total_45_54: 0,
        total_55_64: 0,
        total_65_plus: 0,
        total_sample: 0
      });

      return {
        summary,
        constituencies: results
      };
    } catch (error) {
      this.logError('getPCAgeWiseDemographic', error);
      throw error;
    }
  }

  async getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport> {
    try {
      const { report_level = 'ac', report_days, ac_code, interviewer_id, ps_code } = filters;

      // Build WHERE conditions
      let whereConditions: string[] = [];
      let queryParams: any[] = [];

      // Add report days filter
      if (report_days) {
        whereConditions.push('report_days = ?');
        queryParams.push(report_days);
      }

      if (ac_code) {
        whereConditions.push('i.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (interviewer_id) {
        whereConditions.push('i.interviewer_id = ?');
        queryParams.push(interviewer_id);
      }

      if (ps_code) {
        whereConditions.push('i.ps_code = ?');
        queryParams.push(ps_code);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      let query = '';
      let results: any[] = [];

      // Build query based on report level
      switch (report_level) {
        case 'ac':
          query = `
            SELECT 
              i.ac_code,
              ma.ac_name,
              COUNT(*) as total_interviews,
              COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
              COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
              COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
              COUNT(DISTINCT i.interviewer_id) as total_interviewers,
              COUNT(DISTINCT i.ps_code) as total_polling_stations
            FROM interview i
            LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
            ${whereClause}
            GROUP BY i.ac_code, ma.ac_name
            ORDER BY i.ac_code
          `;
          break;

        case 'interviewer':
          query = `
            SELECT 
              i.interviewer_id,
              COUNT(*) as total_interviews,
              COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
              COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
              COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
              COUNT(DISTINCT i.ps_code) as total_polling_stations,
              MIN(i.interview_date) as first_interview_date,
              MAX(i.interview_date) as last_interview_date
            FROM interview i
            ${whereClause}
            GROUP BY i.interviewer_id
            ORDER BY total_interviews DESC
          `;
          break;

        case 'polingstation':
          query = `
            SELECT 
              i.ps_code,
              mps.polling_station_name,
              i.ac_code,
              ma.ac_name,
              COUNT(*) as total_interviews,
              COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
              COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
              COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
              COUNT(DISTINCT i.interviewer_id) as total_interviewers
            FROM interview i
            LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
            LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
            ${whereClause}
            GROUP BY i.ps_code, mps.polling_station_name, i.ac_code, ma.ac_name
            ORDER BY i.ac_code, i.ps_code
          `;
          break;

        default:
          throw new Error('Invalid report level');
      }

      results = await executeAnalyticsQuery(query, queryParams);

      // Calculate summary statistics
      const summary = results.reduce((acc, row) => {
        acc.total_interviews += row.total_interviews || 0;
        acc.valid_interviews += row.valid_interviews || 0;
        acc.rejected_interviews += row.rejected_interviews || 0;
        acc.pending_interviews += row.pending_interviews || 0;
        return acc;
      }, {
        total_interviews: 0,
        valid_interviews: 0,
        rejected_interviews: 0,
        pending_interviews: 0
      });

      return {
        report_level,
        filters: {
          report_days,
          ac_code,
          interviewer_id,
          ps_code
        },
        data: results,
        summary,
        total_records: results.length
      };
    } catch (error) {
      this.logError('getProgressReport', error);
      throw error;
    }
  }

  async getRejectReport(filters: IRejectReportFilters): Promise<any> {
    try {
      const { report_days, ac_code, interviewer_id, status_reason_reject } = filters;

      // Build WHERE conditions for rejected interviews
      let whereConditions = ['i.status IN (20, 25)']; // Rejected statuses
      let queryParams: any[] = [];

      if (report_days) {
        whereConditions.push('i.report_days = ?');
        queryParams.push(report_days);
      }

      if (ac_code) {
        whereConditions.push('i.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (interviewer_id) {
        whereConditions.push('i.interviewer_id = ?');
        queryParams.push(interviewer_id);
      }

      if (status_reason_reject) {
        whereConditions.push('i.status_reason_reject = ?');
        queryParams.push(status_reason_reject);
      }

      const whereClause = whereConditions.join(' AND ');

      const query = `
        SELECT 
          i.server_id,
          i.interview_date,
          i.start_time,
          i.end_time,
          i.total_duration,
          i.respondent_name,
          i.mobile_no,
          i.status,
          i.status_reason_reject,
          i.ac_code,
          ma.ac_name,
          i.ps_code,
          mps.polling_station_name,
          i.interviewer_id,
          i.supervisor_id,
          CASE 
            WHEN i.status_reason_reject = 21 THEN 'Short Interview'
            WHEN i.status_reason_reject = 22 THEN 'Duplicate Mobile Number'
            WHEN i.status_reason_reject = 26 THEN 'GPS Check Failed'
            WHEN i.status_reason_reject = 27 THEN 'GPS Not Available'
            WHEN i.status_reason_reject = 31 THEN 'TBC Rejection'
            WHEN i.status_reason_reject = 32 THEN 'TBC Audio Issue'
            WHEN i.status_reason_reject = 33 THEN 'TBC Data Issue'
            WHEN i.status_reason_reject = 34 THEN 'TBC Quality Issue'
            WHEN i.status_reason_reject = 35 THEN 'TBC Other Issue'
            ELSE 'Other'
          END as rejection_reason_text
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
        WHERE ${whereClause}
        ORDER BY i.interview_date DESC, i.start_time DESC
      `;

      const results = await executeAnalyticsQuery<any>(query, queryParams);

      // Calculate summary by rejection reason
      const rejectionSummary = results.reduce((acc: any, row) => {
        const reason = row.rejection_reason_text || 'Unknown';
        if (!acc[reason]) {
          acc[reason] = 0;
        }
        acc[reason]++;
        return acc;
      }, {});

      // Calculate summary by status
      const statusSummary = results.reduce((acc: any, row) => {
        const status = row.status === 20 ? 'Rejected' : 'Rejected by QC';
        if (!acc[status]) {
          acc[status] = 0;
        }
        acc[status]++;
        return acc;
      }, {});

      return {
        filters: {
          report_days,
          ac_code,
          interviewer_id,
          status_reason_reject
        },
        rejected_interviews: results,
        rejection_summary: rejectionSummary,
        status_summary: statusSummary,
        total_rejected: results.length
      };
    } catch (error) {
      this.logError('getRejectReport', error);
      throw error;
    }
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

  // Utility Methods for Reports
  async getACListForDropdown(agencyId: number = 1): Promise<any> {
    try {
      // Get AC codes from master_ac table
      const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
      const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [agencyId]);
      const acCodes = acCodesResults.map((row: any) => row.ac_code);
      
      // Build query to get AC list with interview counts
      let query = `
        SELECT DISTINCT i.ac_code, ma.ac_name
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        WHERE i.agency_id = ?
      `;

      const params: any[] = [agencyId];

      // Add AC code filter exactly like Yii2: andWhere(['IN', 'ac_code', $ac_codes])
      if (acCodes.length > 0) {
        const placeholders = acCodes.map(() => '?').join(',');
        query += ` AND i.ac_code IN (${placeholders})`;
        params.push(...acCodes);
      }

      query += ' ORDER BY i.ac_code';

      // Execute query using the analytics database
      const results = await executeAnalyticsQuery(query, params);

      // Convert to key-value mapping like Yii2 ArrayHelper::map
      const acListMap: { [key: string]: string } = {};
      results.forEach((item: any) => {
        if (item.ac_code) {
          acListMap[item.ac_code] = `${item.ac_code} - ${item.ac_name || 'Unknown AC'}`;
        }
      });

      return acListMap;
    } catch (error) {
      this.logError('getACListForDropdown', error);
      throw error;
    }
  }

  async getAgencyList(): Promise<any> {
    try {
      // Get distinct agency IDs from interview table
      const query = `
        SELECT DISTINCT agency_id, COUNT(*) as interview_count
        FROM interview 
        WHERE agency_id IS NOT NULL
        GROUP BY agency_id
        ORDER BY agency_id
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Convert to key-value mapping
      const agencyListMap: { [key: string]: string } = {};
      results.forEach((item: any) => {
        if (item.agency_id) {
          agencyListMap[item.agency_id] = `Agency ${item.agency_id} (${item.interview_count} interviews)`;
        }
      });

      // Add default agencies if not present
      if (!agencyListMap['1']) {
        agencyListMap['1'] = 'Agency 1';
      }
      if (!agencyListMap['4']) {
        agencyListMap['4'] = 'Agency 4';
      }

      return agencyListMap;
    } catch (error) {
      this.logError('getAgencyList', error);
      throw error;
    }
  }
}
