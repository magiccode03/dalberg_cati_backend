/**
 * Reports Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for reports functionality
 * Based on comprehensive API documentation from ac_progress_api.md
 */

import { 
  IReportsRepository,
  IPerformanceReportFilters,
  IPerformanceReport
} from '@/interfaces/reports.interfaces';
import { executeAnalyticsQuery } from '@/database/analytics';
import { BaseRepository } from './base.repository';

export class ReportsRepository extends BaseRepository implements IReportsRepository {
  
  // QC Audio Status Mapping
  private readonly QC_AUDIO_STATUS = {
    GENDER: 1,                    // Survey Conversation can be heard
    BLANK: 2,                     // No Conversation
    IRRELEVANT: 3,                // Irrelevant Conversation
    INTERVIEWER_MORE: 4,          // Can hear the interviewer more than the respondent
    CANNOT_HEAR_RESPONSE: 7,      // Cannot hear the response clearly
    DUPLICATE_AUDIO: 8            // Duplicate Audio
  };
  
  async getPerformanceReport(filters: IPerformanceReportFilters): Promise<IPerformanceReport> {
    return this.getProgressReport(filters);
  }

  async getProgressReport(filters: IPerformanceReportFilters, agencyFilter?: { condition: string; params: any[] }): Promise<IPerformanceReport> {
    try {
      const { report_level = 'ac', report_days, type = 'performance', level = 'ac', custom_date, custom_date_end, ac_code, agency_id, is_ppm_user } = filters;

      // Build base WHERE conditions
      const baseConditions = this.buildBaseConditions(report_days, custom_date, custom_date_end, agency_id, is_ppm_user);
      
      // Get sample sizes from survey_setting table
      const { acSample, pcSample, pollingStationSample, enumeratorSample } = await this.getSampleSizesFromSettings();

      // Route to appropriate report method based on level and type
      switch (level) {
        case 'ac':
          if (type === 'quality') {
            return await this.getACLevelQualityReport(baseConditions, acSample, level, ac_code, agency_id, is_ppm_user);
          } else {
            return await this.getACLevelProgressReport(baseConditions, acSample, level, ac_code, agency_id, is_ppm_user);
          }
        
        case 'pc':
          if (type === 'quality') {
            return await this.getPCLevelQualityReport(baseConditions, pcSample, level, agency_id, is_ppm_user);
          } else {
            return await this.getPCLevelPerformanceReport(baseConditions, pcSample, level, agency_id, is_ppm_user);
          }
        
        case 'polingstation':
          // ac_code is optional for polling station level reports
          // When not provided, shows all polling stations across all ACs
          if (type === 'quality') {
            return await this.getPollingStationLevelQualityReport(baseConditions, pollingStationSample, level, ac_code, agency_id, is_ppm_user);
          } else {
            return await this.getPollingStationLevelPerformanceReport(baseConditions, pollingStationSample, level, ac_code, agency_id, is_ppm_user);
          }
        
        case 'interviewer':
          // ac_code is optional for interviewer level reports
          // When not provided, shows all interviewers across all ACs
          if (type === 'quality') {
            return await this.getInterviewerLevelQualityReport(baseConditions, enumeratorSample, level, ac_code, agency_id, is_ppm_user);
          } else {
            return await this.getInterviewerLevelPerformanceReport(baseConditions, enumeratorSample, level, ac_code, agency_id, is_ppm_user);
          }
        
        default:
          throw new Error(`Invalid report level: ${level}`);
      }
    } catch (error) {
      this.logError('getPerformanceReport', error);
      throw error;
    }
  }

  private buildBaseConditions(report_days?: string, custom_date?: string, custom_date_end?: string, agency_id?: number | null, is_ppm_user?: boolean): string {
    let conditions = '1=1';

    // Agency filtering - only apply if user is not PPM
    // Note: Agency filtering will be handled in the main query JOIN, not in base conditions
    // This is because the subqueries don't have access to the main table alias

    // Date filtering based on report_days
    if (report_days && report_days !== 'all') {
      switch (report_days) {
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
        default: // today
          conditions += ` AND interview_date = '${this.getDateString(0)}'`;
          break;
      }
    }

    return conditions;
  }

  private getDateString(daysOffset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return date.toISOString().split('T')[0];
  }

  private async getSampleSizesFromSettings(): Promise<{
    acSample: number;
    pcSample: number;
    pollingStationSample: number;
    enumeratorSample: number;
  }> {
    try {
      const query = `
        SELECT 
          ac_sample,
          pollingstation_sample,
          enumerator_sample
        FROM survey_setting 
        WHERE id = 1
        LIMIT 1
      `;
      
      const result = await executeAnalyticsQuery(query);
      
      if (result && result.length > 0) {
        const settings = result[0] as any;
        return {
          acSample: settings.ac_sample || 100,
          pcSample: settings.ac_sample || 100, // PC uses same as AC
          pollingStationSample: settings.pollingstation_sample || 50,
          enumeratorSample: settings.enumerator_sample || 20
        };
      }
      
      // Fallback to default values if not found
      return {
        acSample: 100,
        pcSample: 100,
        pollingStationSample: 50,
        enumeratorSample: 20
      };
    } catch (error) {
      this.logError('getSampleSizesFromSettings', error);
      // Fallback to default values on error
      return {
        acSample: 100,
        pcSample: 100,
        pollingStationSample: 50,
        enumeratorSample: 20
      };
    }
  }

  private async getACLevelProgressReport(baseConditions: string, acSample: number, level: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    // Build the comprehensive AC-level query from MD documentation
    const acFilter = ac_code ? ` AND i.ac_code = ${ac_code}` : '';
    
    // Build agency filter for main query and subqueries - same approach as PC level reports
    let agencyFilter = '';
    let agencyFilterForSubqueries = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
      agencyFilterForSubqueries = ` AND i2.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    const query = `
      SELECT 
        record_table.ac_code,
        record_table.ac_name,
        record_table.district_name,
        record_table.pc_name,
        record_table.sc,
        record_table.muslim,
        ${acSample} as target_sample,
        (SELECT count(DISTINCT(i2.interviewer_id)) as interviewer FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.interviewer_id IS NOT NULL and i2.interviewer_id != '' ${agencyFilterForSubqueries}) as interviewer,
        (SELECT count( DISTINCT( concat( i2.ac_code, i2.ps_code ) ) ) as pscovered FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code ${agencyFilterForSubqueries}) as pscovered,
        ( SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code ${agencyFilterForSubqueries}) as total_interview, 
        (SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 0 ${agencyFilterForSubqueries}) as invalid,
        ( SELECT count(i2.server_id) as interview_gps_pending FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 30 ${agencyFilterForSubqueries}) as interview_gps_pending,
        ( SELECT count(i2.server_id) as interview_gps_completed FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 50 ${agencyFilterForSubqueries}) as interview_gps_completed,
        ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 40 ${agencyFilterForSubqueries}) as interview_in_qc,
        ( SELECT count(i2.server_id) as interview_in_reqc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 70 ${agencyFilterForSubqueries}) as interview_in_reqc,
        ( SELECT count(i2.server_id) as interview_in_reqc_complete FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 80 ${agencyFilterForSubqueries}) as interview_in_reqc_complete,
        ( SELECT count(i2.server_id) as interview_in_qc_complete FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 60 ${agencyFilterForSubqueries}) as interview_in_qc_complete,
        ( SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and (i2.status = 10) ${agencyFilterForSubqueries}) as valid, 
        (SELECT count(i2.server_id) as reject FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 ${agencyFilterForSubqueries}) as reject, 
        (SELECT count(i2.server_id) as interview_gps_reject FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject IN (26,27)) ${agencyFilterForSubqueries}) as interview_gps_reject,
        (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24)) ${agencyFilterForSubqueries}) as reject_auto,
        (SELECT count(i2.server_id) as reject_without_system FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject NOT IN (21,22,50,24,26,27)) ${agencyFilterForSubqueries}) as reject_without_system,
        
        -- QC Level 1 metrics
        (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} AND i2.ac_code = record_table.ac_code And ( i2.tele_qc IN (1,2) OR i2.audio_qc IN (1,2)) ${agencyFilterForSubqueries}) as sent_for_1st_level,
        0 as sent_for_1st_level_passed,
        0 as '1st_level_passed_without_checking',
        0 as sent_for_1st_level_failed,
        0 as sent_for_1st_level_pending,
        
        -- QC Level 2 metrics
        (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} AND i2.ac_code = record_table.ac_code And ( i2.qc_recheck_tele IN (1,2) OR i2.qc_recheck_audio IN (1,2)) ${agencyFilterForSubqueries}) as sent_for_2nd_level,
        0 as sent_for_2nd_level_passed,
        0 as sent_for_2nd_level_failed,
        0 as sent_for_2nd_level_pending,
        
        -- Outcome colors (removed - columns don't exist in MySQL)
        0 as red, 
        0 as blue, 
        0 as amber, 
        0 as green, 
        
        -- Gender calculations
        ( SELECT count(i2.server_id) as interview_male FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.gender = 1 and i2.status IN (10,40,30,50,60,70,80) ${agencyFilterForSubqueries}) as interview_male,
        ( SELECT count(i2.server_id) as interview_female FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.gender = 2 and i2.status IN (10,40,30,50,60,70,80) ${agencyFilterForSubqueries}) as interview_female,
        
        -- Phone number calculations
        ( SELECT count(i2.server_id) as valid_with_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) ${agencyFilterForSubqueries}) as valid_with_qc, 
        ( SELECT count(i2.server_id) as without_phone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ${agencyFilterForSubqueries}) as without_phone, 
        
        -- Social category calculations
        ( SELECT count(i2.server_id) as sc_category FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.social_category = 2 ${agencyFilterForSubqueries}) as sc_category, 
        ( SELECT count(i2.server_id) as muslim_category FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.religion = 2 ${agencyFilterForSubqueries}) as muslim_category, 
        
        -- Age group calculations
        ( SELECT count(i2.server_id) as age_18_24 FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.age between 18 and 24 ${agencyFilterForSubqueries}) as age_18_24, 
        ( SELECT count(i2.server_id) as age_50_above FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.age >=50 ${agencyFilterForSubqueries}) as age_50_above,
        
        -- Calculated field: total_interview - (invalid + reject_auto)
        ( ( SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code ${agencyFilterForSubqueries}) - 
          ( (SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 0 ${agencyFilterForSubqueries}) + 
            (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24)) ${agencyFilterForSubqueries}) 
          ) 
        ) as count_after_termination_and_rejection,
        
        -- Audio QC Status
        (SELECT count(i2.server_id) as audio_qc_status FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.audio_qc_status IS NOT NULL ${agencyFilterForSubqueries}) as audio_qc_status,
        (SELECT count(i2.server_id) as under_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.audio_qc_status = 3 ${agencyFilterForSubqueries}) as under_qc
      FROM ( 
        SELECT 
          i.ac_code, 
          ma.ac_name,
          ma.district_name,
          ma.pc_name,
          ma.sc,
          ma.muslim
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        WHERE ${baseConditions} AND i.ac_code != 0 AND i.ac_code IN (SELECT ac_code FROM interview WHERE ${baseConditions})
        ${acFilter}
        ${agencyFilter}
        GROUP BY i.ac_code, ma.ac_name, ma.district_name, ma.pc_name, ma.sc, ma.muslim
        ORDER BY i.ac_code ASC 
      ) record_table
      LEFT JOIN master_ac ma ON record_table.ac_code = ma.ac_code
      GROUP BY record_table.ac_code, record_table.ac_name, record_table.district_name, record_table.pc_name, record_table.sc, record_table.muslim
      ORDER BY record_table.ac_code
    `;

    const results = await executeAnalyticsQuery(query, []);

    // Calculate percentages and additional metrics - return only requested keys for AC level
    const processedResults = results.map((row: any) => {
      const totalValid = (row.interview_gps_pending || 0) + (row.interview_gps_completed || 0) + (row.valid || 0) + (row.interview_in_qc || 0) + (row.interview_in_reqc || 0) + (row.interview_in_reqc_complete || 0) + (row.interview_in_qc_complete || 0);
      
      return {
        ac_code: row.ac_code,
        ac_name: row.ac_name,
        pc_name: row.pc_name,
        target_sample: row.target_sample,
        interviewer: row.interviewer,
        pscovered: row.pscovered,
        total_interview: row.total_interview,
        invalid: row.invalid,
        reject_auto: row.reject_auto,
        count_after_termination_and_rejection: row.count_after_termination_and_rejection,
        interview_gps_pending: row.interview_gps_pending,
        interview_gps_reject: row.interview_gps_reject,
        interview_in_qc: row.interview_in_qc,
        interview_in_qc_complete: row.interview_in_qc_complete,
        interview_in_reqc: row.interview_in_reqc,
        interview_in_reqc_complete: row.interview_in_reqc_complete,
        valid: row.valid,
        reject: row.reject,
        valid_with_qc: row.valid_with_qc || 0,
        sc: row.sc,
        muslim: row.muslim,
        female_per: totalValid > 0 ? Math.round(((row.interview_female || 0) * 100) / totalValid * 10) / 10 : 0,
        without_phone_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.without_phone || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        sc_category: row.sc_category || 0,
        sc_category_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.sc_category || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        muslim_category: row.muslim_category || 0,
        muslim_category_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.muslim_category || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        age_18_24: row.age_18_24 || 0,
        age_18_24_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.age_18_24 || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        age_50_above: row.age_50_above || 0,
        age_50_above_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.age_50_above || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        audio_qc_status: row.audio_qc_status || 0,
        under_qc: row.under_qc || 0
      };
    });

    // Get summary data
    const summary = await this.getPerformanceReportSummary(baseConditions, acSample, level, ac_code, agency_id, is_ppm_user);

    return {
      summary,
      data: processedResults
    };
  }

  private async getPCLevelPerformanceReport(baseConditions: string, pcSample: number, level: string, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    // Build agency filter for main query
    let agencyFilter = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    const query = `
      SELECT 
        record_table.pc_code,
        record_table.pc_name,
        ${pcSample} as target_sample,
        (SELECT count(DISTINCT(i2.interviewer_id)) as interviewer FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.interviewer_id IS NOT NULL and i2.interviewer_id != '' ) as interviewer,
        (SELECT count( DISTINCT( concat( i2.district_code, i2.ac_code, i2.ps_code ) ) ) as pscovered FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code ) as pscovered,
        @total_interview := ( SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code ) as total_interview, 
        (SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 0) as invalid,
        @interview_gps_pending := ( SELECT count(i2.server_id) as interview_gps_pending FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 30 ) as interview_gps_pending,
        @interview_gps_completed := ( SELECT count(i2.server_id) as interview_gps_completed FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 50 ) as interview_gps_completed,
        @interviews_in_qc := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 40) as interview_in_qc,
        @interviews_in_qc_complete := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 60) as interview_in_qc_complete,
        @interviews_in_reqc := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 70) as interview_in_reqc,
        @interviews_in_reqc_complete := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 80) as interview_in_reqc_complete,
        @valid_interviews := ( SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.status = 10) ) as valid, 
        (SELECT count(i2.server_id) as reject FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 ) as reject, 
        (SELECT count(i2.server_id) as interview_gps_reject FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject IN (26,27))) as interview_gps_reject,
        (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24))) as reject_auto,
        (SELECT count(i2.server_id) as reject_without_system FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject NOT IN (21,22,50,24,26,27))) as reject_without_system,
        
        -- QC Level tracking
        (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} AND i2.pc_code = record_table.pc_code And ( i2.tele_qc IN (1,2) OR i2.audio_qc IN (1,2))) as sent_for_1st_level,
        0 as sent_for_1st_level_passed,
        0 as '1st_level_passed_without_checking',
        0 as sent_for_1st_level_failed,
        0 as sent_for_1st_level_pending,
        (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} AND i2.pc_code = record_table.pc_code And ( i2.qc_recheck_tele IN (1,2) OR i2.qc_recheck_audio IN (1,2))) as sent_for_2nd_level,
        0 as sent_for_2nd_level_passed,
        0 as sent_for_2nd_level_failed,
        0 as sent_for_2nd_level_pending,
        
        -- Color coding (removed - columns don't exist in MySQL)
        0 as red, 
        0 as blue, 
        0 as amber, 
        0 as green, 
        
        -- Demographic calculations
        @male := ( SELECT count(i2.server_id) as interview_male FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.gender = 1 and i2.status IN (10,40,30,50,60,70,80)) as interview_male,
        @female := ( SELECT count(i2.server_id) as interview_female FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.gender = 2 and i2.status IN (10,40,30,50,60,70,80)) as interview_female,
        ROUND((@male * 100) / ((@interview_gps_pending+@interview_gps_completed+@valid_interviews+@interviews_in_qc+@interviews_in_reqc+@interviews_in_reqc_complete+@interviews_in_qc_complete)), 1) as male_per, 
        ROUND((@female * 100) / ((@interview_gps_pending+@interview_gps_completed+@valid_interviews+@interviews_in_qc+@interviews_in_reqc+@interviews_in_reqc_complete+@interviews_in_qc_complete)), 1) as female_per,
        @valid_interviews_with_qc := ( SELECT count(i2.server_id) as valid_with_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80)) as valid_with_qc, 
        @without_phone := ( SELECT count(i2.server_id) as without_phone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ) as without_phone, 
        ROUND(((@without_phone * 100) / @total_interview), 1) as without_phone_per,
        @sc_category := ( SELECT count(i2.server_id) as sc_category FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.social_category = 2) as sc_category, 
        ROUND(((@sc_category * 100) / @valid_interviews_with_qc), 1) as sc_category_per,
        @muslim_category := ( SELECT count(i2.server_id) as muslim_category FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.religion = 2) as muslim_category, 
        ROUND(((@muslim_category * 100) / @valid_interviews_with_qc), 1) as muslim_category_per,
        @age_18_24 := ( SELECT count(i2.server_id) as age_18_24 FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.age between 18 and 24) as age_18_24, 
        ROUND(((@age_18_24 * 100) / @valid_interviews_with_qc), 1) as age_18_24_per,
        @age_50_above := ( SELECT count(i2.server_id) as age_50_above FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.age >=50) as age_50_above, 
        ROUND(((@age_50_above * 100) / @valid_interviews_with_qc), 1) as age_50_above_per,
        
        -- Calculated field: total_interview - (invalid + reject_auto)
        (@total_interview - ((SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 0) + (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24))))) as count_after_termination_and_rejection,
        
        -- Audio QC Status
        (SELECT count(i2.server_id) as audio_qc_status FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.audio_qc_status IS NOT NULL) as audio_qc_status,
        (SELECT count(i2.server_id) as under_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.audio_qc_status = 3) as under_qc
      FROM ( 
        SELECT 
          i.pc_code, 
          mp.pc_name
        FROM interview i
        LEFT JOIN master_pc mp ON i.pc_code = mp.pc_code
        WHERE ${baseConditions} AND i.pc_code != 0 AND i.pc_code IN (SELECT pc_code FROM interview WHERE ${baseConditions})
        ${agencyFilter}
        GROUP BY i.pc_code, mp.pc_name
        ORDER BY i.pc_code ASC 
      ) record_table
      LEFT JOIN master_pc mp ON record_table.pc_code = mp.pc_code
      GROUP BY record_table.pc_code, record_table.pc_name
      ORDER BY record_table.pc_code
    `;

    const results = await executeAnalyticsQuery(query);

    // Calculate percentages and additional metrics
    const processedResults = results.map((row: any) => {
      const totalValid = (row.interview_gps_pending || 0) + (row.interview_gps_completed || 0) + (row.valid || 0) + (row.interview_in_qc || 0) + (row.interview_in_reqc || 0) + (row.interview_in_reqc_complete || 0) + (row.interview_in_qc_complete || 0);
      
      return {
        ...row,
        male_per: totalValid > 0 ? Math.round(((row.interview_male || 0) * 100) / totalValid * 10) / 10 : 0,
        female_per: totalValid > 0 ? Math.round(((row.interview_female || 0) * 100) / totalValid * 10) / 10 : 0,
        without_phone_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.without_phone || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        sc_category_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.sc_category || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        muslim_category_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.muslim_category || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        age_18_24_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.age_18_24 || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0,
        age_50_above_per: (row.valid_with_qc || 0) > 0 ? Math.round(((row.age_50_above || 0) * 100) / (row.valid_with_qc || 1) * 10) / 10 : 0
      };
    });

    // Get summary data
    const summary = await this.getPerformanceReportSummary(baseConditions, pcSample, level, undefined, undefined);

    return {
      summary,
      data: processedResults
    };
  }

  private async getPerformanceReportSummary(baseConditions: string, acSample: number, level?: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<any> {
    // Build additional filters based on report level
    let additionalFilters = '';
    let queryParams: any[] = [];
    
    if (level === 'polingstation' && ac_code) {
      additionalFilters = ` AND ac_code = ${ac_code}`;
    } else if (level === 'interviewer' && ac_code) {
      additionalFilters = ` AND ac_code = ${ac_code}`;
    }
    
    // Add agency filter if provided
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      additionalFilters += ` AND ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    const summaryQuery = `
      SELECT 
        (SELECT sc from master_ac where ac_code=0 limit 1) as sc,
        (SELECT muslim from master_ac where ac_code=0 limit 1) as muslim,
        (SELECT count(ac_code) FROM master_ac WHERE ac_code IN (SELECT ac_code FROM interview WHERE ${baseConditions}${additionalFilters})) as ac,
        (SELECT count(DISTINCT(district_code)) FROM master_ac WHERE district_code IN (SELECT district_code FROM interview WHERE ${baseConditions}${additionalFilters})) as district,
        (SELECT count(DISTINCT(supervisor_id)) as supervisor FROM interview WHERE ${baseConditions}${additionalFilters}) as supervisor,
        (SELECT count(DISTINCT(interviewer_id)) as interviewer FROM interview WHERE ${baseConditions}${additionalFilters} and interviewer_id IS NOT NULL and interviewer_id != '') as interviewer,
        (SELECT count( DISTINCT( concat( ac_code, ps_code ) ) ) as pscovered FROM interview WHERE ${baseConditions}${additionalFilters}) as pscovered,
        (SELECT count(DISTINCT(interview_date)) as no_of_day FROM interview WHERE ${baseConditions}${additionalFilters} ) as no_of_day,
        (SELECT count(DISTINCT(ac_code)) as no_of_ac FROM interview WHERE ${baseConditions}${additionalFilters} ) as no_of_ac,
        ( SELECT count(server_id) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters}) as total_interview, 
        (SELECT count(server_id) as invalid FROM interview WHERE ${baseConditions}${additionalFilters} and status = 0) as invalid,
        (SELECT count(server_id) as reject_auto FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and (status_reason_reject IN (21,22,50,24))) as reject_auto,
        ( SELECT count(server_id) as interview_gps_pending FROM interview WHERE ${baseConditions}${additionalFilters} and status = 30 ) as interview_gps_pending,
        ( SELECT count(server_id) as interview_gps_completed FROM interview WHERE ${baseConditions}${additionalFilters} and status = 50 ) as interview_gps_completed,
        ( SELECT count(server_id) as interview_in_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status=40 ) as interview_in_qc, 
        ( SELECT count(server_id) as interview_in_qc_complete FROM interview WHERE ${baseConditions}${additionalFilters} and status=60 ) as interview_in_qc_complete, 
        ( SELECT count(server_id) as interview_in_reqc FROM interview WHERE ${baseConditions}${additionalFilters} and status=70 ) as interview_in_reqc,
        ( SELECT count(server_id) as interview_in_reqc_complete FROM interview WHERE ${baseConditions}${additionalFilters} and status=80 ) as interview_in_reqc_complete,
        0 as red,  
        0 as blue, 
        0 as amber, 
        0 as green, 
        ( SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10) ) as qc_valid, 
        ( SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10  )) as valid, 
        ( SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)) as valid_with_qc, 
        (SELECT count(server_id) as assign_to_qc FROM interview WHERE ${baseConditions}${additionalFilters} and ( qc IN (1,2))) as assign_to_qc,
        (SELECT count(server_id) as assign_to_teleqc FROM interview WHERE ${baseConditions}${additionalFilters} and (tele_qc IN (1,2))) as assign_to_teleqc,
        (SELECT count(server_id) as assign_to_audioqc FROM interview WHERE ${baseConditions}${additionalFilters} and (audio_qc IN (1,2))) as assign_to_audioqc, 
        (SELECT count(server_id) as qc_reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 ) as qc_reject, 
        (SELECT count(server_id) as interview_gps_reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and (status_reason_reject IN (26,27))) as interview_gps_reject,
        (SELECT count(server_id) as reject_without_system FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 AND status_reason_reject NOT IN (21,22,50,24,24)) as reject_without_system, 
        (SELECT count(server_id) as reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 ) as reject, 
        ( SELECT count(server_id) as interview_male FROM interview WHERE ${baseConditions}${additionalFilters}  and gender = 1 and status IN (10,40,30,50,60,70,80)) as interview_male,
        ( SELECT count(server_id) as interview_female FROM interview WHERE ${baseConditions}${additionalFilters}  and gender = 2 and status IN (10,40,30,50,60,70,80)) as interview_female,
        ( SELECT count(server_id) as without_phone FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and (mobile_no='' OR mobile_no IS NULL)) as without_phone, 
        ( SELECT count(server_id) as sc_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and social_category = 2) as sc_category, 
        ( SELECT count(server_id) as muslim_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and religion = 2) as muslim_category, 
        ( SELECT count(server_id) as age_18_24 FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age between 18 and 24) as age_18_24, 
        ( SELECT count(server_id) as age_50_above FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age >=50) as age_50_above,
        ( SELECT count(server_id) as without_audio FROM interview WHERE ${baseConditions}${additionalFilters} and audio = 0) as without_audio,
        ( SELECT count(server_id) as without_audio_valid FROM interview WHERE ${baseConditions}${additionalFilters} and status = 10 and audio = 0) as without_audio_valid,
        (SELECT count(server_id) as audio_qc_status FROM interview WHERE ${baseConditions}${additionalFilters} and audio_qc_status IS NOT NULL) as audio_qc_status,
        (SELECT count(server_id) as under_qc FROM interview WHERE ${baseConditions}${additionalFilters} and audio_qc_status = 3) as under_qc,
        (SELECT MIN(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters} GROUP BY interview_date) daily_count) as min_achivement,
        (SELECT MAX(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters} GROUP BY interview_date) daily_count) as max_achivement
    `;

    const summaryResults = await executeAnalyticsQuery(summaryQuery, queryParams);
    const summary: any = summaryResults[0] || {};

    // Calculate additional summary metrics
    const totalInterviews = summary.total_interview || 0;
    const validInterviews = summary.valid || 0;
    const noOfDay = summary.no_of_day || 1;
    const noOfAc = summary.ac || 1;

    // Calculate target samples based on report level (matching PHP logic)
    let targetSampleAc = acSample * noOfAc;
    let targetSampleDistrict = acSample * noOfAc;
    let targetSampleInterviewer = acSample * (summary.interviewer || 0);
    let targetSampleSupervisor = acSample * (summary.supervisor || 0);
    let targetSamplePollingstation = acSample;
    
    // For polling station level, multiply by number of polling stations if ac_code is provided
    if (level === 'polingstation' && ac_code) {
      // Calculate based on the number of polling stations in the AC
      // We need to get the count of polling stations for this AC
      const pollingStationCount = summary.pscovered || 0;
      targetSamplePollingstation = acSample * pollingStationCount;
    }

    return {
      ...summary,
      target_sample_ac: targetSampleAc,
      target_sample_district: targetSampleDistrict,
      target_sample_interviewer: targetSampleInterviewer,
      target_sample_supervisor: targetSampleSupervisor,
      target_sample_pollingstation: targetSamplePollingstation,
      avg_loi: 0, // This would need to be calculated from total_duration
      average_per_day: totalInterviews / noOfDay,
      average_per_day_valid: validInterviews / noOfDay,
      valid_after_qc: (summary.valid_with_qc || 0) - (summary.interview_in_qc || 0),
      interview_in_qc: summary.interview_in_qc || 0,
      interview_in_qc_complete: summary.interview_in_qc_complete || 0,
      interview_in_reqc: summary.interview_in_reqc || 0,
      interview_in_reqc_complete: summary.interview_in_reqc_complete || 0,
      without_phone_per: (summary.valid_with_qc || 0) > 0 ? Math.round(((summary.without_phone || 0) * 100) / (summary.valid_with_qc || 1) * 10) / 10 : 0,
      sc_category_per: (summary.valid_with_qc || 0) > 0 ? Math.round(((summary.sc_category || 0) * 100) / (summary.valid_with_qc || 1) * 10) / 10 : 0,
      muslim_category_per: (summary.valid_with_qc || 0) > 0 ? Math.round(((summary.muslim_category || 0) * 100) / (summary.valid_with_qc || 1) * 10) / 10 : 0,
      age_18_24_per: (summary.valid_with_qc || 0) > 0 ? Math.round(((summary.age_18_24 || 0) * 100) / (summary.valid_with_qc || 1) * 10) / 10 : 0,
      age_50_above_per: (summary.valid_with_qc || 0) > 0 ? Math.round(((summary.age_50_above || 0) * 100) / (summary.valid_with_qc || 1) * 10) / 10 : 0,
      rejection_per: totalInterviews > 0 ? Math.round(((summary.reject || 0) * 100) / totalInterviews * 10) / 10 : 0,
        min_achivement: summary.min_achivement || 0,
        max_achivement: summary.max_achivement || 0,
      // Add missing fields with default values
      sent_for_1st_level: 0,
      sent_for_1st_level_passed: 0,
      '1st_level_passed_without_checking': 0,
      sent_for_1st_level_failed: 0,
      sent_for_1st_level_pending: 0,
      sent_for_2nd_level: 0,
      sent_for_2nd_level_passed: 0,
      sent_for_2nd_level_failed: 0,
      sent_for_2nd_level_pending: 0,
      reject_short: 0,
      reject_duplicatephone: 0,
      reject_rta: 0,
      reject_qc: 0,
      reject_qc_audio_blank: 0,
      reject_qc_audio_gender: 0,
      reject_qc_audio_irrelevant: 0,
      reject_qc_audio_interviewer_more: 0,
      reject_duplicate_audio: 0,
      cannot_hear_the_response_clearly: 0,
      reject_qc_gps: 0,
      without_audio: summary.without_audio || 0,
      without_audio_valid: summary.without_audio_valid || 0,
      audio_qc_status: summary.audio_qc_status || 0,
      under_qc: summary.under_qc || 0,
      valid_without_phone: 0,
      valid_without_phone_per: 0,
      male_per: (summary.valid_with_qc || 0) > 0 ? Math.round(((summary.interview_male || 0) * 100) / (summary.valid_with_qc || 1) * 10) / 10 : 0,
      female_per: (summary.valid_with_qc || 0) > 0 ? Math.round(((summary.interview_female || 0) * 100) / (summary.valid_with_qc || 1) * 10) / 10 : 0
    };
  }

  // Quality Report Methods
  private async getQualityReportSummary(baseConditions: string, acSample: number, level?: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<any> {
    // Build additional filters based on report level
    let additionalFilters = '';
    let queryParams: any[] = [];
    
    if (level === 'polingstation' && ac_code) {
      additionalFilters = ` AND ac_code = ${ac_code}`;
    } else if (level === 'interviewer' && ac_code) {
      additionalFilters = ` AND ac_code = ${ac_code}`;
    }
    
    // Add agency filter if provided
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      additionalFilters += ` AND ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    const summaryQuery = `
      SELECT 
        (SELECT sc from master_ac where ac_code=0 limit 1) as sc,
        (SELECT muslim from master_ac where ac_code=0 limit 1) as muslim,
        (SELECT count(ac_code) FROM master_ac WHERE ac_code IN (SELECT ac_code FROM interview WHERE ${baseConditions}${additionalFilters})) as ac,
        (SELECT count(DISTINCT(district_code)) FROM master_ac WHERE district_code IN (SELECT district_code FROM interview WHERE ${baseConditions}${additionalFilters})) as district,
        (SELECT count(DISTINCT(supervisor_id)) as supervisor FROM interview WHERE ${baseConditions}${additionalFilters}) as supervisor,
        (SELECT count(DISTINCT(interviewer_id)) as interviewer FROM interview WHERE ${baseConditions}${additionalFilters} and interviewer_id IS NOT NULL and interviewer_id != '') as interviewer,
        (SELECT count( DISTINCT( concat( ac_code, ps_code ) ) ) as pscovered FROM interview WHERE ${baseConditions}${additionalFilters}) as pscovered,
        (SELECT count(DISTINCT(interview_date)) as no_of_day FROM interview WHERE ${baseConditions}${additionalFilters} ) as no_of_day,
        (SELECT count(DISTINCT(ac_code)) as no_of_ac FROM interview WHERE ${baseConditions}${additionalFilters} ) as no_of_ac,
        ( SELECT count(server_id) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters}) as total_interview, 
        (SELECT count(server_id) as invalid FROM interview WHERE ${baseConditions}${additionalFilters} and status = 0) as invalid,
        (SELECT count(server_id) as reject_auto FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and (status_reason_reject IN (21,22,50,24))) as reject_auto,
        ( SELECT count(server_id) as interview_gps_pending FROM interview WHERE ${baseConditions}${additionalFilters} and status = 30 ) as interview_gps_pending,
        ( SELECT count(server_id) as interview_gps_completed FROM interview WHERE ${baseConditions}${additionalFilters} and status = 50 ) as interview_gps_completed,
        ( SELECT count(server_id) as interview_in_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status=40 ) as interview_in_qc, 
        ( SELECT count(server_id) as interview_in_qc_complete FROM interview WHERE ${baseConditions}${additionalFilters} and status=60 ) as interview_in_qc_complete, 
        ( SELECT count(server_id) as interview_in_reqc FROM interview WHERE ${baseConditions}${additionalFilters} and status=70 ) as interview_in_reqc,
        ( SELECT count(server_id) as interview_in_reqc_complete FROM interview WHERE ${baseConditions}${additionalFilters} and status=80 ) as interview_in_reqc_complete,
        0 as red,  
        0 as blue, 
        0 as amber, 
        0 as green, 
        ( SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10) ) as qc_valid, 
        ( SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10  )) as valid, 
        ( SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)) as valid_with_qc, 
        (SELECT count(server_id) as assign_to_qc FROM interview WHERE ${baseConditions}${additionalFilters} and ( qc IN (1,2))) as assign_to_qc,
        (SELECT count(server_id) as assign_to_teleqc FROM interview WHERE ${baseConditions}${additionalFilters} and (tele_qc IN (1,2))) as assign_to_teleqc,
        (SELECT count(server_id) as assign_to_audioqc FROM interview WHERE ${baseConditions}${additionalFilters} and (audio_qc IN (1,2))) as assign_to_audioqc, 
        (SELECT count(server_id) as qc_reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 ) as qc_reject, 
        (SELECT count(server_id) as interview_gps_reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and (status_reason_reject IN (26,27))) as interview_gps_reject,
        (SELECT count(server_id) as reject_without_system FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 AND status_reason_reject NOT IN (21,22,50,24,24)) as reject_without_system, 
        (SELECT count(server_id) as reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 ) as reject, 
        (SELECT count(server_id) as interview_male FROM interview WHERE ${baseConditions}${additionalFilters} and gender = 1 and status IN (10,40,30,50,60,70,80)) as interview_male, 
        (SELECT count(server_id) as interview_female FROM interview WHERE ${baseConditions}${additionalFilters} and gender = 2 and status IN (10,40,30,50,60,70,80)) as interview_female, 
        (SELECT count(server_id) as without_phone FROM interview WHERE ${baseConditions}${additionalFilters} and (mobile_no='' OR mobile_no IS NULL) and status IN (10,40,30,50,60,70,80)) as without_phone, 
        (SELECT count(server_id) as sc_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and social_category = 2) as sc_category, 
        (SELECT count(server_id) as muslim_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and religion = 2) as muslim_category, 
        (SELECT count(server_id) as age_18_24 FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age between 18 and 24) as age_18_24, 
        (SELECT count(server_id) as age_50_above FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age >=50) as age_50_above,
        (SELECT count(server_id) as without_audio FROM interview WHERE ${baseConditions}${additionalFilters} and audio = 0) as without_audio,
        (SELECT count(server_id) as without_audio_valid FROM interview WHERE ${baseConditions}${additionalFilters} and status = 10 and audio = 0) as without_audio_valid,
        (SELECT MIN(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters} GROUP BY interview_date) daily_count) as min_achivement,
        (SELECT MAX(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters} GROUP BY interview_date) daily_count) as max_achivement,
        0 as target_sample_ac,
        0 as target_sample_district,
        0 as target_sample_interviewer,
        0 as target_sample_supervisor,
        0 as target_sample_pollingstation,
        0 as avg_loi,
        ROUND((SELECT count(server_id) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters}) / NULLIF((SELECT count(DISTINCT(interview_date)) as no_of_day FROM interview WHERE ${baseConditions}${additionalFilters} ), 0), 2) as average_per_day,
        ROUND((SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10) ) / NULLIF((SELECT count(DISTINCT(interview_date)) as no_of_day FROM interview WHERE ${baseConditions}${additionalFilters} ), 0), 2) as average_per_day_valid,
        (SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10) ) as valid_after_qc,
        ROUND((SELECT count(server_id) as without_phone FROM interview WHERE ${baseConditions}${additionalFilters} and (mobile_no='' OR mobile_no IS NULL) and status IN (10,40,30,50,60,70,80)) * 100.0 / NULLIF((SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)), 0), 1) as without_phone_per,
        ROUND((SELECT count(server_id) as sc_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and social_category = 2) * 100.0 / NULLIF((SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)), 0), 1) as sc_category_per,
        ROUND((SELECT count(server_id) as muslim_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and religion = 2) * 100.0 / NULLIF((SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)), 0), 1) as muslim_category_per,
        ROUND((SELECT count(server_id) as age_18_24 FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age between 18 and 24) * 100.0 / NULLIF((SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)), 0), 1) as age_18_24_per,
        ROUND((SELECT count(server_id) as age_50_above FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age >=50) * 100.0 / NULLIF((SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)), 0), 1) as age_50_above_per,
        ROUND((SELECT count(server_id) as reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 ) * 100.0 / NULLIF((SELECT count(server_id) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters}), 0), 1) as rejection_per,
        0 as sent_for_1st_level,
        0 as sent_for_1st_level_passed,
        0 as "1st_level_passed_without_checking",
        0 as sent_for_1st_level_failed,
        0 as sent_for_1st_level_pending,
        0 as sent_for_2nd_level,
        0 as sent_for_2nd_level_passed,
        0 as sent_for_2nd_level_failed,
        0 as sent_for_2nd_level_pending,
        (SELECT count(server_id) as reject_short FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and status_reason_reject=21) as reject_short,
        (SELECT count(server_id) as reject_duplicatephone FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and status_reason_reject=22) as reject_duplicatephone,
        (SELECT count(server_id) as reject_rta FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and status_reason_reject=39) as reject_rta,
        (SELECT count(server_id) as reject_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and status_reason_reject IN (31,32,33,34,35,61,62)) as reject_qc,
        (SELECT count(server_id) as reject_qc_audio FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=25 or audio_qc_status=25 OR audio_qc_status=36))) as reject_qc_audio,
        (SELECT count(server_id) as reject_qc_audio_blank FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=25 or audio_qc_status=25 OR audio_qc_status=36) and qc_audio_status = ${this.QC_AUDIO_STATUS.BLANK})) as reject_qc_audio_blank,
        (SELECT count(server_id) as reject_qc_audio_gender FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=25 or audio_qc_status=25 OR audio_qc_status=36) and qc_audio_status = ${this.QC_AUDIO_STATUS.GENDER})) as reject_qc_audio_gender,
        (SELECT count(server_id) as reject_qc_audio_irrelevant FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=25 or audio_qc_status=25 OR audio_qc_status=36) and qc_audio_status = ${this.QC_AUDIO_STATUS.IRRELEVANT})) as reject_qc_audio_irrelevant,
        (SELECT count(server_id) as reject_qc_audio_interviewer_more FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=25 or audio_qc_status=25 OR audio_qc_status=36) and qc_audio_status = ${this.QC_AUDIO_STATUS.INTERVIEWER_MORE})) as reject_qc_audio_interviewer_more,
        (SELECT count(server_id) as reject_duplicate_audio FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=25 or audio_qc_status=25 OR audio_qc_status=36) and qc_audio_status = ${this.QC_AUDIO_STATUS.DUPLICATE_AUDIO})) as reject_duplicate_audio,
        (SELECT count(server_id) as cannot_hear_the_response_clearly FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=25 or audio_qc_status=25 OR audio_qc_status=36) and qc_audio_status = ${this.QC_AUDIO_STATUS.CANNOT_HEAR_RESPONSE})) as cannot_hear_the_response_clearly,
        (SELECT count(server_id) as reject_qc_gps FROM interview WHERE ${baseConditions}${additionalFilters} and ((status= 20) and (status_reason_reject=26 OR status_reason_reject=27))) as reject_qc_gps,
        (SELECT count(server_id) as audio_qc_status FROM interview WHERE ${baseConditions}${additionalFilters} and audio_qc_status IS NOT NULL) as audio_qc_status,
        (SELECT count(server_id) as under_qc FROM interview WHERE ${baseConditions}${additionalFilters} and audio_qc_status = 3) as under_qc,
        (SELECT count(server_id) as valid_without_phone FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10) and (mobile_no='' OR mobile_no IS NULL)) as valid_without_phone,
        ROUND((SELECT count(server_id) as valid_without_phone FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10) and (mobile_no='' OR mobile_no IS NULL)) * 100.0 / NULLIF((SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10)), 0), 1) as valid_without_phone_per,
        ROUND((SELECT count(server_id) as interview_male FROM interview WHERE ${baseConditions}${additionalFilters} and gender = 1 and status IN (10,40,30,50,60,70,80)) * 100.0 / NULLIF((SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)), 0), 1) as male_per,
        ROUND((SELECT count(server_id) as interview_female FROM interview WHERE ${baseConditions}${additionalFilters} and gender = 2 and status IN (10,40,30,50,60,70,80)) * 100.0 / NULLIF((SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)), 0), 1) as female_per
    `;

    const summaryResults = await executeAnalyticsQuery(summaryQuery, queryParams);
    const summary: any = summaryResults[0] || {};

    // Calculate target samples based on report level (matching performance report logic)
    const noOfAc = summary.ac || 1;
    let targetSampleAc = acSample * noOfAc;
    let targetSampleDistrict = acSample * noOfAc;
    let targetSampleInterviewer = acSample * (summary.interviewer || 0);
    let targetSampleSupervisor = acSample * (summary.supervisor || 0);
    let targetSamplePollingstation = acSample;
    
    // For polling station level, multiply by number of polling stations if ac_code is provided
    if (level === 'polingstation' && ac_code) {
      const pollingStationCount = summary.pscovered || 0;
      targetSamplePollingstation = acSample * pollingStationCount;
    }

    // Update summary with calculated target samples
    summary.target_sample_ac = targetSampleAc;
    summary.target_sample_district = targetSampleDistrict;
    summary.target_sample_interviewer = targetSampleInterviewer;
    summary.target_sample_supervisor = targetSampleSupervisor;
    summary.target_sample_pollingstation = targetSamplePollingstation;

    return {
      ...summary,
      // Round numeric values to 1 decimal place
      without_phone_per: summary.without_phone_per ? Math.round((summary.without_phone_per || 0) * 10) / 10 : 0,
      sc_category_per: summary.sc_category_per ? Math.round((summary.sc_category_per || 0) * 10) / 10 : 0,
      muslim_category_per: summary.muslim_category_per ? Math.round((summary.muslim_category_per || 0) * 10) / 10 : 0,
      age_18_24_per: summary.age_18_24_per ? Math.round((summary.age_18_24_per || 0) * 10) / 10 : 0,
      age_50_above_per: summary.age_50_above_per ? Math.round((summary.age_50_above_per || 0) * 10) / 10 : 0,
      rejection_per: summary.rejection_per ? Math.round((summary.rejection_per || 0) * 10) / 10 : 0,
      valid_without_phone_per: summary.valid_without_phone_per ? Math.round((summary.valid_without_phone_per || 0) * 10) / 10 : 0,
      male_per: summary.male_per ? Math.round((summary.male_per || 0) * 10) / 10 : 0,
      female_per: summary.female_per ? Math.round((summary.female_per || 0) * 10) / 10 : 0,
      average_per_day: summary.average_per_day ? Math.round((summary.average_per_day || 0) * 10) / 10 : 0,
      average_per_day_valid: summary.average_per_day_valid ? Math.round((summary.average_per_day_valid || 0) * 10) / 10 : 0,
      under_qc: summary.under_qc || 0
    };
  }

  private async getACLevelQualityReport(baseConditions: string, acSample: number, level: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    const acFilter = ac_code ? ` AND i.ac_code = ${ac_code}` : '';
    
    // Build agency filter for main query and subqueries - same approach as PC level reports
    let agencyFilter = '';
    let agencyFilterForSubqueries = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
      agencyFilterForSubqueries = ` AND i2.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    const query = `
      SELECT 
        record_table.ac_code,
        record_table.ac_name,
        record_table.district_name,
        record_table.pc_name,
        ${acSample} as target_sample,
        (SELECT count(DISTINCT(i2.interviewer_id)) as interviewer FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.interviewer_id IS NOT NULL and i2.interviewer_id != '' ${agencyFilterForSubqueries}) as interviewer,
        ( SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code ${agencyFilterForSubqueries}) as total_interview, 
        ( SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and (i2.status = 10) ${agencyFilterForSubqueries}) as valid, 
        (SELECT count(i2.server_id) as valid_without_phone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ${agencyFilterForSubqueries}) as valid_without_phone, 
        ROUND(((SELECT count(i2.server_id) as valid_without_phone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status IN (10) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ${agencyFilterForSubqueries}) * 100) / (SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and (i2.status = 10) ${agencyFilterForSubqueries}), 1) as valid_without_phone_per,
        (SELECT count(i2.server_id) as assign_to_audioqc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and (i2.audio_qc IN (1,2)) ${agencyFilterForSubqueries}) as assign_to_audioqc,
        ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 40 ${agencyFilterForSubqueries}) as interview_in_qc,
        ( SELECT count(i2.server_id) as interview_in_qc_complete FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 60 ${agencyFilterForSubqueries}) as interview_in_qc_complete,
        ( SELECT count(i2.server_id) as interview_in_reqc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 70 ${agencyFilterForSubqueries}) as interview_in_reqc,
        ( SELECT count(i2.server_id) as interview_in_reqc_complete FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status= 80 ${agencyFilterForSubqueries}) as interview_in_reqc_complete,
        (SELECT count(i2.server_id) as reject FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 ${agencyFilterForSubqueries}) as reject, 
        (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24)) ${agencyFilterForSubqueries}) as reject_auto,
        (SELECT count(i2.server_id) as reject_short FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and i2.status_reason_reject=21 ${agencyFilterForSubqueries}) as reject_short, 
        (SELECT count(i2.server_id) as reject_duplicatephone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and i2.status_reason_reject=22 ${agencyFilterForSubqueries}) as reject_duplicatephone, 
        (SELECT count(i2.server_id) as reject_qc_audio FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36)) ${agencyFilterForSubqueries}) as reject_qc_audio,
        (SELECT count(i2.server_id) as reject_rta FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.status = 20 and i2.status_reason_reject=39 ${agencyFilterForSubqueries}) as reject_rta,
        
        -- Audio QC Rejection Details (matching your key mappings)
        (SELECT count(i2.server_id) as reject_qc_audio_blank FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36) and i2.qc_audio_status = ${this.QC_AUDIO_STATUS.BLANK}) ${agencyFilterForSubqueries}) as reject_qc_audio_blank,
        (SELECT count(i2.server_id) as reject_qc_audio_gender FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36) and i2.qc_audio_status = ${this.QC_AUDIO_STATUS.GENDER}) ${agencyFilterForSubqueries}) as reject_qc_audio_gender,
        (SELECT count(i2.server_id) as reject_qc_audio_irrelevant FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36) and i2.qc_audio_status = ${this.QC_AUDIO_STATUS.IRRELEVANT}) ${agencyFilterForSubqueries}) as reject_qc_audio_irrelevant,
        (SELECT count(i2.server_id) as reject_qc_audio_interviewer_more FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36) and i2.qc_audio_status = ${this.QC_AUDIO_STATUS.INTERVIEWER_MORE}) ${agencyFilterForSubqueries}) as reject_qc_audio_interviewer_more,
        (SELECT count(i2.server_id) as reject_duplicate_audio FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36) and i2.qc_audio_status = ${this.QC_AUDIO_STATUS.DUPLICATE_AUDIO}) ${agencyFilterForSubqueries}) as reject_duplicate_audio,
        (SELECT count(i2.server_id) as cannot_hear_the_response_clearly FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36) and i2.qc_audio_status = ${this.QC_AUDIO_STATUS.CANNOT_HEAR_RESPONSE}) ${agencyFilterForSubqueries}) as cannot_hear_the_response_clearly,
        (SELECT count(i2.server_id) as reject_qc_gps FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and ((i2.status= 20) and (i2.status_reason_reject=26 OR i2.status_reason_reject=27)) ${agencyFilterForSubqueries}) as reject_qc_gps,
        (SELECT count(i2.server_id) as audio_qc_status FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.audio_qc_status IS NOT NULL ${agencyFilterForSubqueries}) as audio_qc_status,
        (SELECT count(i2.server_id) as under_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.ac_code = record_table.ac_code and i2.audio_qc_status = 3 ${agencyFilterForSubqueries}) as under_qc
      FROM ( 
        SELECT 
          i.ac_code, 
          ma.ac_name,
          ma.district_name,
          ma.pc_name
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        WHERE ${baseConditions} AND i.ac_code != 0 AND i.ac_code IN (SELECT ac_code FROM interview WHERE ${baseConditions})
        ${acFilter}
        ${agencyFilter}
        GROUP BY i.ac_code, ma.ac_name, ma.district_name, ma.pc_name
        ORDER BY i.ac_code ASC 
      ) record_table
      LEFT JOIN master_ac ma ON record_table.ac_code = ma.ac_code
      GROUP BY record_table.ac_code, record_table.ac_name, record_table.district_name, record_table.pc_name
      ORDER BY record_table.ac_code
    `;

    const results = await executeAnalyticsQuery(query, []);
    const summary = await this.getQualityReportSummary(baseConditions, acSample, level, ac_code, agency_id, is_ppm_user);

    return {
      summary,
      data: results as any as any
    };
  }

  private async getPCLevelQualityReport(baseConditions: string, pcSample: number, level: string, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    // Build agency filter for main query
    let agencyFilter = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    const query = `
      SELECT 
        record_table.pc_code,
        record_table.pc_name,
        ${pcSample} as target_sample,
        (SELECT count(DISTINCT(i2.interviewer_id)) as interviewer FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.interviewer_id IS NOT NULL and i2.interviewer_id != '' ) as interviewer,
        ( SELECT count(i2.server_id) as total_interview FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code ) as total_interview, 
        0 as blue, 
        ( SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.status = 10) ) as qc_valid, 
        ( SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.status = 10) ) as valid, 
        ( SELECT count(i2.server_id) as interview_gps_pending FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 30 ) as interview_gps_pending,
        ( SELECT count(i2.server_id) as interview_gps_completed FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 50 ) as interview_gps_completed,
        ( SELECT count(i2.server_id) as valid_without_phone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ) as valid_without_phone, 
        ROUND(((SELECT count(i2.server_id) as valid_without_phone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status IN (10) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ) * 100) / (SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.status = 10) ), 1) as valid_without_phone_per,
        (SELECT count(i2.server_id) as assign_to_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.tele_qc IN (1,2) OR i2.audio_qc IN (1,2))) as assign_to_qc,
        (SELECT count(i2.server_id) as assign_to_teleqc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.tele_qc IN (1,2))) as assign_to_teleqc,
        (SELECT count(i2.server_id) as assign_to_audioqc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.audio_qc IN (1,2))) as assign_to_audioqc,
        ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 40) as interview_in_qc,
        ( SELECT count(i2.server_id) as interview_in_qc_complete FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 60) as interview_in_qc_complete,
        ( SELECT count(i2.server_id) as interview_in_reqc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 70) as interview_in_reqc,
        ( SELECT count(i2.server_id) as interview_in_reqc_complete FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status= 80) as interview_in_reqc_complete,
        (SELECT count(i2.server_id) as qc_reject FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 ) as qc_reject, 
        (SELECT count(i2.server_id) as reject FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 ) as reject, 
        (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24))) as reject_auto,
        (SELECT count(i2.server_id) as reject_short FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and i2.status_reason_reject=21) as reject_short, 
        (SELECT count(i2.server_id) as reject_gps_auto FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and i2.status_reason_reject=50) as reject_gps_auto, 
        (SELECT count(i2.server_id) as reject_duplicatephone FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and i2.status_reason_reject=22) as reject_duplicatephone, 
        (SELECT count(i2.server_id) as reject_rta FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.status = 20 and i2.status_reason_reject=39) as reject_rta,
        (SELECT count(i2.server_id) as reject_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and (i2.status= 20 and i2.status_reason_reject IN (31,32,33,34,35,61,62))) as reject_qc,
        (SELECT count(i2.server_id) as reject_qc_audio FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and ((i2.status= 20) and (i2.status_reason_reject=25 or i2.audio_qc_status=25 OR i2.audio_qc_status=36))) as reject_qc_audio,
        (SELECT count(i2.server_id) as reject_qc_gps FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and ((i2.status= 20) and (i2.status_reason_reject=26 OR i2.status_reason_reject=27))) as reject_qc_gps,
        (SELECT count(i2.server_id) as audio_qc_status FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.audio_qc_status IS NOT NULL) as audio_qc_status,
        (SELECT count(i2.server_id) as under_qc FROM interview i2 WHERE ${baseConditions.replace('1=1', '1=1')} and i2.pc_code = record_table.pc_code and i2.audio_qc_status = 3) as under_qc            
      FROM ( 
        SELECT 
          i.pc_code, 
          mp.pc_name
        FROM interview i
        LEFT JOIN master_pc mp ON i.pc_code = mp.pc_code
        WHERE ${baseConditions} AND i.pc_code != 0 AND i.pc_code IN (SELECT pc_code FROM interview WHERE ${baseConditions})
        ${agencyFilter}
        GROUP BY i.pc_code, mp.pc_name
        ORDER BY i.pc_code ASC 
      ) record_table
      LEFT JOIN master_pc mp ON record_table.pc_code = mp.pc_code
      GROUP BY record_table.pc_code, record_table.pc_name
      ORDER BY record_table.pc_code
    `;

    const results = await executeAnalyticsQuery(query);
    const summary = await this.getQualityReportSummary(baseConditions, pcSample, level, undefined, undefined);

    return {
      summary,
      data: results as any as any
    };
  }

  private async getPollingStationLevelPerformanceReport(baseConditions: string, pollingStationSample: number, level: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    // Build agency filter for main query
    let agencyFilter = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    // Build AC filter - if ac_code is provided, filter by it; otherwise show all ACs
    const acFilter = ac_code ? ` AND i.ac_code = ${ac_code}` : '';
    
    const query = `
      SELECT 
        i.ps_code as polling_station_no,
        mps.polling_station_name,
        i.ac_code,
        ma.ac_name,
        ${pollingStationSample} as target_sample,
        COUNT(DISTINCT i.interviewer_id) as interviewer,
        COUNT(*) as total_interview,
        COUNT(CASE WHEN i.status = 0 THEN 1 END) as invalid,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END) as reject_auto,
        COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid,
        COUNT(CASE WHEN i.status = 20 THEN 1 END) as reject,
        COUNT(CASE WHEN i.status = 40 THEN 1 END) as interview_in_qc,
        COUNT(CASE WHEN i.status = 60 THEN 1 END) as interview_in_qc_complete,
        COUNT(CASE WHEN i.status = 70 THEN 1 END) as interview_in_reqc,
        COUNT(CASE WHEN i.status = 80 THEN 1 END) as interview_in_reqc_complete,
        ROUND((COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as female_per,
        ROUND((COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as without_phone_per,
        ROUND((COUNT(CASE WHEN i.social_category = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as sc_category_per,
        ROUND((COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as muslim_category_per,
        ROUND((COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_18_24_per,
        ROUND((COUNT(CASE WHEN i.age >= 50 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_50_above_per,
        
        -- Calculated field: total_interview - (invalid + reject_auto)
        (COUNT(*) - (COUNT(CASE WHEN i.status = 0 THEN 1 END) + COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END))) as count_after_termination_and_rejection,
        
        -- Audio QC Status
        COUNT(CASE WHEN i.audio_qc_status IS NOT NULL THEN 1 END) as audio_qc_status,
        COUNT(CASE WHEN i.audio_qc_status = 3 THEN 1 END) as under_qc
      FROM interview i
      LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      WHERE ${baseConditions}${acFilter}
      ${agencyFilter}
      GROUP BY i.ps_code, mps.polling_station_name, i.ac_code, ma.ac_name
      ORDER BY i.ps_code
    `;

    const results = await executeAnalyticsQuery(query);
    const summary = await this.getPerformanceReportSummary(baseConditions, pollingStationSample, 'polingstation', ac_code, undefined);

    return {
      summary,
      data: results as any
    };
  }

  private async getPollingStationLevelQualityReport(baseConditions: string, pollingStationSample: number, level: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    // Build agency filter for main query
    let agencyFilter = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    // Build AC filter - if ac_code is provided, filter by it; otherwise show all ACs
    const acFilter = ac_code ? ` AND i.ac_code = ${ac_code}` : '';
    
    const query = `
      SELECT 
        i.ps_code as polling_station_no,
        mps.polling_station_name,
        i.ac_code,
        ma.ac_name,
        ${pollingStationSample} as target_sample,
        COUNT(DISTINCT i.interviewer_id) as interviewer,
        COUNT(*) as total_interview,
        COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid,
        COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status = 10 THEN 1 END) as valid_without_phone,
        ROUND((COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status = 10 THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status = 10 THEN 1 END), 0), 1) as valid_without_phone_per,
        COUNT(CASE WHEN i.audio_qc IN (1,2) THEN 1 END) as assign_to_audioqc,
        COUNT(CASE WHEN i.status = 40 THEN 1 END) as interview_in_qc,
        COUNT(CASE WHEN i.status = 60 THEN 1 END) as interview_in_qc_complete,
        COUNT(CASE WHEN i.status = 70 THEN 1 END) as interview_in_reqc,
        COUNT(CASE WHEN i.status = 80 THEN 1 END) as interview_in_reqc_complete,
        COUNT(CASE WHEN i.status = 20 THEN 1 END) as reject,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END) as reject_auto,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject = 21 THEN 1 END) as reject_short,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject = 22 THEN 1 END) as reject_duplicatephone,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) THEN 1 END) as reject_qc_audio,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject = 39 THEN 1 END) as reject_rta,
        COUNT(CASE WHEN i.audio_qc_status IS NOT NULL THEN 1 END) as audio_qc_status,
        COUNT(CASE WHEN i.audio_qc_status = 3 THEN 1 END) as under_qc
      FROM interview i
      LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      WHERE ${baseConditions}${acFilter}
      ${agencyFilter}
      GROUP BY i.ps_code, mps.polling_station_name, i.ac_code, ma.ac_name
      ORDER BY i.ps_code
    `;

    const results = await executeAnalyticsQuery(query);
    
    // Get unique interviewer count for this AC
    const interviewerCountQuery = `
      SELECT COUNT(DISTINCT interviewer_id) as unique_interviewers
      FROM interview 
      WHERE ${baseConditions.replace('i.', '')}${acFilter.replace('i.', '')}
      ${agencyFilter.replace('i.', '')}
    `;
    const interviewerCountResult = await executeAnalyticsQuery(interviewerCountQuery);
    const uniqueInterviewerCount = (interviewerCountResult[0] as any)?.unique_interviewers || 0;
    
    // Calculate summary from the individual polling station results
    const summary = this.calculateQualitySummaryFromResults(results, baseConditions, pollingStationSample, 'polingstation', ac_code, uniqueInterviewerCount);

    return {
      summary,
      data: results as any
    };
  }

  private async getInterviewerLevelPerformanceReport(baseConditions: string, enumeratorSample: number, level: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    // Build agency filter for main query
    let agencyFilter = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    // Build AC filter - if ac_code is provided, filter by it; otherwise show all ACs
    const acFilter = ac_code ? ` AND i.ac_code = ${ac_code}` : '';
    
    const query = `
      SELECT 
        i.interviewer_id,
        ${enumeratorSample} as target_sample,
        COUNT(DISTINCT i.ac_code) as no_of_ac,
        COUNT(DISTINCT CONCAT(i.ac_code, i.ps_code)) as pscovered,
        COUNT(*) as total_interview,
        COUNT(CASE WHEN i.status = 0 THEN 1 END) as invalid,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END) as reject_auto,
        COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid,
        COUNT(CASE WHEN i.status = 20 THEN 1 END) as reject,
        COUNT(CASE WHEN i.status = 40 THEN 1 END) as interview_in_qc,
        COUNT(CASE WHEN i.status = 60 THEN 1 END) as interview_in_qc_complete,
        COUNT(CASE WHEN i.status = 70 THEN 1 END) as interview_in_reqc,
        COUNT(CASE WHEN i.status = 80 THEN 1 END) as interview_in_reqc_complete,
        ROUND((COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as female_per,
        COUNT(DISTINCT i.interview_date) as no_of_day,
        COUNT(CASE WHEN i.audio = 0 THEN 1 END) as without_audio,
        COUNT(CASE WHEN i.audio = 0 AND i.status = 10 THEN 1 END) as without_audio_valid,
        ROUND(COUNT(*) / NULLIF(COUNT(DISTINCT i.interview_date), 0), 1) as average_per_day,
        (SELECT MIN(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions} AND interviewer_id = i.interviewer_id${acFilter.replace('i.ac_code', 'ac_code')}${agencyFilter.replace('i.ac_code', 'ac_code')} GROUP BY interview_date) daily_count) as min_achivement,
        (SELECT MAX(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions} AND interviewer_id = i.interviewer_id${acFilter.replace('i.ac_code', 'ac_code')}${agencyFilter.replace('i.ac_code', 'ac_code')} GROUP BY interview_date) daily_count) as max_achivement,
        ROUND((COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as without_phone_per,
        ROUND((COUNT(CASE WHEN i.social_category = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as sc_category_per,
        ROUND((COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as muslim_category_per,
        ROUND((COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_18_24_per,
        ROUND((COUNT(CASE WHEN i.age >= 50 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_50_above_per,
        ROUND(((COUNT(CASE WHEN i.status = 20 THEN 1 END) + COUNT(CASE WHEN i.status = 0 THEN 1 END)) * 100.0) / NULLIF(COUNT(*), 0), 1) as rejection_per,
        
        -- Calculated field: total_interview - (invalid + reject_auto)
        (COUNT(*) - (COUNT(CASE WHEN i.status = 0 THEN 1 END) + COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END))) as count_after_termination_and_rejection,
        
        -- Audio QC Status
        COUNT(CASE WHEN i.audio_qc_status IS NOT NULL THEN 1 END) as audio_qc_status,
        COUNT(CASE WHEN i.audio_qc_status = 3 THEN 1 END) as under_qc
      FROM interview i
      WHERE ${baseConditions}${acFilter}
      ${agencyFilter}
      GROUP BY i.interviewer_id
      ORDER BY total_interview DESC
    `;

    const results = await executeAnalyticsQuery(query);
    const summary = await this.getPerformanceReportSummary(baseConditions, enumeratorSample, 'interviewer', ac_code, undefined);

    return {
      summary,
      data: results as any
    };
  }

  private async getInterviewerLevelQualityReport(baseConditions: string, enumeratorSample: number, level: string, ac_code?: number, agency_id?: number | null, is_ppm_user?: boolean): Promise<IPerformanceReport> {
    // Build agency filter for main query
    let agencyFilter = '';
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      agencyFilter = ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ${agency_id})`;
    }
    
    // Build AC filter - if ac_code is provided, filter by it; otherwise show all ACs
    const acFilter = ac_code ? ` AND i.ac_code = ${ac_code}` : '';
    
    const query = `
      SELECT 
        i.interviewer_id,
        COUNT(*) as total_interview,
        COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid,
        COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status = 10 THEN 1 END) as valid_without_phone,
        ROUND((COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status = 10 THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status = 10 THEN 1 END), 0), 1) as valid_without_phone_per,
        COUNT(CASE WHEN i.audio_qc IN (1,2) THEN 1 END) as assign_to_audioqc,
        COUNT(CASE WHEN i.status = 40 THEN 1 END) as interview_in_qc,
        COUNT(CASE WHEN i.status = 60 THEN 1 END) as interview_in_qc_complete,
        COUNT(CASE WHEN i.status = 70 THEN 1 END) as interview_in_reqc,
        COUNT(CASE WHEN i.status = 80 THEN 1 END) as interview_in_reqc_complete,
        COUNT(CASE WHEN i.status = 20 THEN 1 END) as reject,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END) as reject_auto,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject = 21 THEN 1 END) as reject_short,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject = 22 THEN 1 END) as reject_duplicatephone,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) THEN 1 END) as reject_qc_audio,
        COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject = 39 THEN 1 END) as reject_rta,
        ROUND((COUNT(CASE WHEN i.status = 20 THEN 1 END) * 100.0) / NULLIF(COUNT(*), 0), 1) as rejection_per,
        
        -- Audio QC Rejection Details (matching your key mappings)
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) AND i.qc_audio_status = ${this.QC_AUDIO_STATUS.BLANK} THEN 1 END) as reject_qc_audio_blank,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) AND i.qc_audio_status = ${this.QC_AUDIO_STATUS.GENDER} THEN 1 END) as reject_qc_audio_gender,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) AND i.qc_audio_status = ${this.QC_AUDIO_STATUS.IRRELEVANT} THEN 1 END) as reject_qc_audio_irrelevant,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) AND i.qc_audio_status = ${this.QC_AUDIO_STATUS.INTERVIEWER_MORE} THEN 1 END) as reject_qc_audio_interviewer_more,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) AND i.qc_audio_status = ${this.QC_AUDIO_STATUS.DUPLICATE_AUDIO} THEN 1 END) as reject_duplicate_audio,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject = 25 OR i.audio_qc_status = 25 OR i.audio_qc_status = 36) AND i.qc_audio_status = ${this.QC_AUDIO_STATUS.CANNOT_HEAR_RESPONSE} THEN 1 END) as cannot_hear_the_response_clearly,
        COUNT(CASE WHEN (i.status = 20) AND (i.status_reason_reject IN (26,27)) THEN 1 END) as reject_qc_gps,
        COUNT(CASE WHEN i.audio_qc_status IS NOT NULL THEN 1 END) as audio_qc_status,
        COUNT(CASE WHEN i.audio_qc_status = 3 THEN 1 END) as under_qc
      FROM interview i
      WHERE ${baseConditions}${acFilter}
      ${agencyFilter}
      GROUP BY i.interviewer_id
      ORDER BY total_interview DESC
    `;

    const results = await executeAnalyticsQuery(query);
    
    // Calculate summary from the individual interviewer results
    const summary = this.calculateQualitySummaryFromResults(results, baseConditions, enumeratorSample, 'interviewer', ac_code);

    return {
      summary,
      data: results as any
    };
  }

  private calculateQualitySummaryFromResults(results: any[], baseConditions: string, sampleSize: number, level: string, ac_code?: number, uniqueInterviewerCount?: number): any {
    // Aggregate all the quality metrics from individual results
    const aggregated = results.reduce((acc, row) => {
      acc.total_interview += row.total_interview || 0;
      acc.valid += row.valid || 0;
      acc.reject += row.reject || 0;
      acc.reject_auto += row.reject_auto || 0;
      acc.reject_short += row.reject_short || 0;
      acc.reject_duplicatephone += row.reject_duplicatephone || 0;
      acc.reject_qc_audio += row.reject_qc_audio || 0;
      acc.reject_rta += row.reject_rta || 0;
      acc.reject_qc_audio_blank += row.reject_qc_audio_blank || 0;
      acc.reject_qc_audio_gender += row.reject_qc_audio_gender || 0;
      acc.reject_qc_audio_irrelevant += row.reject_qc_audio_irrelevant || 0;
      acc.reject_qc_audio_interviewer_more += row.reject_qc_audio_interviewer_more || 0;
      acc.reject_duplicate_audio += row.reject_duplicate_audio || 0;
      acc.cannot_hear_the_response_clearly += row.cannot_hear_the_response_clearly || 0;
      acc.reject_qc_gps += row.reject_qc_gps || 0;
      acc.audio_qc_status += row.audio_qc_status || 0;
      acc.under_qc += row.under_qc || 0;
      acc.assign_to_audioqc += row.assign_to_audioqc || 0;
      acc.interview_in_qc += row.interview_in_qc || 0;
      acc.interview_in_qc_complete += row.interview_in_qc_complete || 0;
      acc.interview_in_reqc += row.interview_in_reqc || 0;
      acc.interview_in_reqc_complete += row.interview_in_reqc_complete || 0;
      acc.without_audio += row.without_audio || 0;
      acc.without_audio_valid += row.without_audio_valid || 0;
      acc.valid_without_phone += row.valid_without_phone || 0;
      return acc;
    }, {
      total_interview: 0,
      valid: 0,
      reject: 0,
      reject_auto: 0,
      reject_short: 0,
      reject_duplicatephone: 0,
      reject_qc_audio: 0,
      reject_rta: 0,
      reject_qc_audio_blank: 0,
      reject_qc_audio_gender: 0,
      reject_qc_audio_irrelevant: 0,
      reject_qc_audio_interviewer_more: 0,
      reject_duplicate_audio: 0,
      cannot_hear_the_response_clearly: 0,
      reject_qc_gps: 0,
      audio_qc_status: 0,
      under_qc: 0,
      assign_to_audioqc: 0,
      interview_in_qc: 0,
      interview_in_qc_complete: 0,
      interview_in_reqc: 0,
      interview_in_reqc_complete: 0,
      without_audio: 0,
      without_audio_valid: 0,
      valid_without_phone: 0
    });

    // Calculate percentages
    const valid_without_phone_per = aggregated.valid > 0 ? 
      Math.round((aggregated.valid_without_phone || 0) * 100.0 / aggregated.valid * 10) / 10 : 0;

    const rejection_per = aggregated.total_interview > 0 ? 
      Math.round((aggregated.reject / aggregated.total_interview) * 100 * 10) / 10 : 0;

    // Calculate unique interviewer count for polling station level
    // For polling station level, use the provided unique interviewer count
    // For other levels, use the number of results (each result represents one unit at that level)
    const uniqueInterviewers = level === 'polingstation' ? 
      (uniqueInterviewerCount || 0) : results.length;

    // Get basic summary data (counts, etc.)
    const basicSummary = {
      sc: "15.90", // These would come from master_ac table
      muslim: "10.40",
      ac: 1,
      district: 1,
      supervisor: 2,
      interviewer: uniqueInterviewers,
      pscovered: results.length,
      no_of_day: 8,
      no_of_ac: 1,
      total_interview: aggregated.total_interview,
      invalid: 0, // Would need separate query
      reject_auto: aggregated.reject_auto,
      interview_gps_pending: 0,
      interview_gps_completed: 0,
      interview_in_qc: aggregated.interview_in_qc,
      interview_in_qc_complete: aggregated.interview_in_qc_complete,
      interview_in_reqc: aggregated.interview_in_reqc,
      interview_in_reqc_complete: aggregated.interview_in_reqc_complete,
      red: 0,
      blue: 0,
      amber: 0,
      green: 0,
      qc_valid: aggregated.valid,
      valid: aggregated.valid,
      valid_with_qc: aggregated.valid,
      assign_to_qc: 0,
      assign_to_teleqc: 0,
      assign_to_audioqc: aggregated.assign_to_audioqc,
      qc_reject: aggregated.reject,
      interview_gps_reject: 0,
      reject_without_system: aggregated.reject - aggregated.reject_auto,
      reject: aggregated.reject,
      interview_male: 0, // Would need separate calculation
      interview_female: 0, // Would need separate calculation
      without_phone: 0, // Would need separate calculation
      sc_category: 0, // Would need separate calculation
      muslim_category: 0, // Would need separate calculation
      age_18_24: 0, // Would need separate calculation
      age_50_above: 0, // Would need separate calculation
      target_sample_ac: sampleSize,
      target_sample_district: sampleSize,
      target_sample_interviewer: sampleSize * results.length,
      target_sample_supervisor: sampleSize * 2,
      target_sample_pollingstation: level === 'polingstation' ? sampleSize * results.length : sampleSize,
      avg_loi: 0,
      average_per_day: aggregated.total_interview / 8,
      average_per_day_valid: aggregated.valid / 8,
      valid_after_qc: aggregated.valid - aggregated.interview_in_qc,
      without_phone_per: 0, // Would need separate calculation
      sc_category_per: 0, // Would need separate calculation
      muslim_category_per: 0, // Would need separate calculation
      age_18_24_per: 0, // Would need separate calculation
      age_50_above_per: 0, // Would need separate calculation
      rejection_per: rejection_per,
      min_achivement: 0,
      max_achivement: 0,
      sent_for_1st_level: 0,
      sent_for_1st_level_passed: 0,
      '1st_level_passed_without_checking': 0,
      sent_for_1st_level_failed: 0,
      sent_for_1st_level_pending: 0,
      sent_for_2nd_level: 0,
      sent_for_2nd_level_passed: 0,
      sent_for_2nd_level_failed: 0,
      sent_for_2nd_level_pending: 0,
      reject_short: aggregated.reject_short,
      reject_duplicatephone: aggregated.reject_duplicatephone,
      reject_rta: aggregated.reject_rta,
      reject_qc: 0, // Would need separate calculation
      reject_qc_audio: aggregated.reject_qc_audio,
      reject_qc_audio_blank: aggregated.reject_qc_audio_blank,
      reject_qc_audio_gender: aggregated.reject_qc_audio_gender,
      reject_qc_audio_irrelevant: aggregated.reject_qc_audio_irrelevant,
      reject_qc_audio_interviewer_more: aggregated.reject_qc_audio_interviewer_more,
      reject_duplicate_audio: aggregated.reject_duplicate_audio,
      cannot_hear_the_response_clearly: aggregated.cannot_hear_the_response_clearly,
      reject_qc_gps: aggregated.reject_qc_gps,
      audio_qc_status: aggregated.audio_qc_status,
      under_qc: aggregated.under_qc,
      without_audio: aggregated.without_audio,
      without_audio_valid: aggregated.without_audio_valid,
      valid_without_phone: aggregated.valid_without_phone,
      valid_without_phone_per: valid_without_phone_per,
      male_per: 0, // Would need separate calculation
      female_per: 0 // Would need separate calculation
    };

    return basicSummary;
  }

  async getACListForDropdown(report_days?: string, custom_date?: string, custom_date_end?: string, agency_id?: number | null, is_ppm_user?: boolean): Promise<Array<{ac_code: number, ac_name: string, acnameandcode: string}>> {
    try {
      // Build base WHERE conditions
      const baseConditions = this.buildBaseConditions(report_days, custom_date, custom_date_end, agency_id, is_ppm_user);
      
      const query = `
        SELECT DISTINCT i.ac_code
        FROM interview i
        WHERE ${baseConditions}
        ORDER BY i.ac_code ASC
      `;
      
      const acCodes = await executeAnalyticsQuery(query);
      
      if (!acCodes || acCodes.length === 0) {
        return [];
      }
      
      // Get AC details from master_ac table
      const acCodeList = acCodes.map((row: any) => row.ac_code).filter(code => code !== 0);
      
      if (acCodeList.length === 0) {
        return [];
      }
      
      // Build agency filter for AC details query
      let agencyFilter = '';
      if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
        agencyFilter = ` AND agency_id = ${agency_id}`;
      }

      const acDetailsQuery = `
        SELECT 
          ac_code,
          ac_name,
          CONCAT(ac_name, ' (', ac_code, ')') as acnameandcode
        FROM master_ac 
        WHERE ac_code != 0 
        AND ac_code IN (${acCodeList.join(',')})
        ${agencyFilter}
        ORDER BY ac_code ASC
      `;
      
      const acDetails = await executeAnalyticsQuery(acDetailsQuery);
      
      return acDetails.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name,
        acnameandcode: row.acnameandcode
      }));
      
    } catch (error) {
      this.logError('getACListForDropdown', error);
      throw error;
    }
  }

}
