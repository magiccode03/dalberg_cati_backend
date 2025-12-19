import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ICatiSurveyCallingInterview,
  ICatiSurveyCallingInterviewFilters,
  ICatiSurveyCallingInterviewPagination,
  ICatiSurveyCallingInterviewSummary,
  ICatiTeleformUserStatistics
} from '@/interfaces/cati-survey-calling-interview.interfaces';
import { ICatiSurveySaveFormLogRequest, ICatiSurveySaveFormLog } from '@/interfaces/cati-survey-save-form-log.interfaces';
import { ICatiSurveyQcLogRequest, ICatiSurveyQcLog } from '@/interfaces/cati-survey-qc-log.interfaces';
import { logger } from '@/utils/logger';
import { FormConfigService } from '@/utils/form-config.service';

export class CatiSurveyCallingInterviewRepository {
  private readonly TABLE_NAME = 'cati_survey_calling_interview';
  private readonly AC_TABLE_NAME = 'survey_master_ac';
  private readonly CALL_REPORTS_TABLE_NAME = 'call_reports';
  private readonly DATE_COLUMNS = new Set([
    'call_date',
    'generate_date',
    'survey_complete_date',
    'recomplete_date',
    'qc_assign_date',
    're_qc_assign_date',
    'invalid_phone_verify_date',
    'reject_date',
    'qc_complete_date',
    're_qc_complete_date'
  ]);
  private readonly DATETIME_COLUMNS = new Set([
    'call_date_time',
    'starttime',
    'endtime',
    'call_reschedule_datetime'
  ]);

  /**
   * Normalizes temporal inputs (date/datetime) to ensure MySQL-compatible values
   */
  private normalizeTemporalValue(column: string, input: any): any {
    if (input === null || input === undefined) {
      return input;
    }

    const isDateColumn = this.DATE_COLUMNS.has(column);
    const isDateTimeColumn = this.DATETIME_COLUMNS.has(column);

    if (!isDateColumn && !isDateTimeColumn) {
      return input;
    }

    const formatDate = (value: Date): string => {
      if (isDateColumn) {
        return value.toISOString().slice(0, 10);
      }
      if (isDateTimeColumn) {
        return value.toISOString().slice(0, 19).replace('T', ' ');
      }
      return value.toISOString();
    };

    const normalizeFromNumber = (numericValue: number): any => {
      if (!Number.isFinite(numericValue)) {
        return input;
      }

      // Treat 13-digit numbers as milliseconds, 10-digit as seconds
      const timestampMs = numericValue > 1e12 ? numericValue : numericValue * 1000;
      const date = new Date(timestampMs);

      if (Number.isNaN(date.getTime())) {
        return input;
      }

      return formatDate(date);
    };

    if (typeof input === 'string') {
      const trimmed = input.trim();

      if (trimmed.length === 0) {
        return input;
      }

      const upper = trimmed.toUpperCase();
      if (
        upper === 'UNIX_TIMESTAMP()' ||
        upper === 'NOW()' ||
        upper === 'CURRENT_TIMESTAMP' ||
        upper === 'CURRENT_TIMESTAMP()'
      ) {
        return formatDate(new Date());
      }

      if (/^\d+$/.test(trimmed)) {
        return normalizeFromNumber(Number(trimmed));
      }

      return input;
    }

    if (typeof input === 'number') {
      return normalizeFromNumber(input);
    }

    if (input instanceof Date) {
      if (Number.isNaN(input.getTime())) {
        return input;
      }
      return formatDate(input);
    }

    return input;
  }

  /**
   * Maps database row to ICatiSurveyCallingInterview interface
   */
  private mapRowToCatiSurveyCallingInterview(row: any): ICatiSurveyCallingInterview {
    return {
      // Main interview fields
      id: row.id,
      survey_data_id: row.survey_data_id,
      agency_id: row.agency_id,
      supervisor_id: row.supervisor_id,
      teleform_user_id: row.teleform_user_id,
      generate_date: row.generate_date,
      track: row.track,
      calling_group: row.calling_group,
      priority: row.priority,
      status: row.status,
      ac_code: row.ac_code,
      part_no: row.part_no,
      phone: row.phone,
      name: row.name,
      q_name: row.q_name,
      call_attempt: row.call_attempt,
      call_received: row.call_received,
      web_form_set: row.web_form_set,
      call_date: row.call_date,
      call_date_time: row.call_date_time,
      callid: row.callid,
      q_call_drop: row.q_call_drop,
      starttime: row.starttime,
      endtime: row.endtime,
      survey_complete_date: row.survey_complete_date,
      q_call_status: row.q_call_status,
      q_consent: row.q_consent,
      consent: row.consent,
      resp_age: row.resp_age,
      resp_registered_voter: row.resp_registered_voter,
      resp_gender: row.resp_gender,
      resp_name: row.resp_name,
      q_age: row.q_age,
      q_locality: row.q_locality,
      q_register_voter: row.q_register_voter,
      q_gender: row.q_gender,
      
      // Survey questions q1 series
      q1_1: row.q1_1,
      q1_2: row.q1_2,
      q1_3: row.q1_3,
      q1_4: row.q1_4,
      q1_5: row.q1_5,
      q1_44: row.q1_44,
      q1_other: row.q1_other,
      q5_ind: row.q5_ind,
      q5_oth: row.q5_oth,
      q6_ind: row.q6_ind,
      q6_oth: row.q6_oth,
      q7_ind: row.q7_ind,
      q7_oth: row.q7_oth,
      q8_ind: row.q8_ind,
      q8_oth: row.q8_oth,
      q9_oth: row.q9_oth,
      q10_oth: row.q10_oth,
      q19_oth: row.q19_oth,
      q11_oth: row.q11_oth,
      q12_oth: row.q12_oth,
      q13_oth: row.q13_oth,
      q16_a: row.q16_a,
      q16_b: row.q16_b,
      q7: row.q7,
      q8: row.q8,
      q9: row.q9,
      q16: row.q16,
      q17: row.q17,
      q17_oth: row.q17_oth,
      q18: row.q18,
      q19: row.q19,
      
      // Survey questions q2-q15
      q2: row.q2,
      q2_other: row.q2_other,
      q3: row.q3,
      q3_other: row.q3_other,
      q4: row.q4,
      q5: row.q5,
      q6: row.q6,
      q11: row.q11,
      q11_other: row.q11_other,
      q12: row.q12,
      q12_other: row.q12_other,
      q13: row.q13,
      q13_other: row.q13_other,
      q13_a: row.q13_a,
      q13_a_other: row.q13_a_other,
      q14: row.q14,
      q14_other: row.q14_other,
      q15: row.q15,
      q15_other: row.q15_other,
      
      // Survey questions q7 series
      q7_3: row.q7_3,
      q7_4: row.q7_4,
      q7_5: row.q7_5,
      q7_6: row.q7_6,
      q7_7: row.q7_7,
      q7_8: row.q7_8,
      q7_10: row.q7_10,
      q7_11: row.q7_11,
      q7_12: row.q7_12,
      q7_13: row.q7_13,
      q7_44: row.q7_44,
      q7_55: row.q7_55,
      q7_99: row.q7_99,
      q7_other: row.q7_other,
      
      // Survey questions q8 series
      q8_2: row.q8_2,
      q8_3: row.q8_3,
      q8_4: row.q8_4,
      q8_5: row.q8_5,
      q8_7: row.q8_7,
      q8_9: row.q8_9,
      q8_10: row.q8_10,
      q8_11: row.q8_11,
      q8_12: row.q8_12,
      q8_13: row.q8_13,
      q8_14: row.q8_14,
      q8_44: row.q8_44,
      q8_99: row.q8_99,
      q8_other: row.q8_other,
      
      // Survey questions q9 series
      q9_1: row.q9_1,
      q9_2: row.q9_2,
      q9_3: row.q9_3,
      q9_4: row.q9_4,
      q9_5: row.q9_5,
      q9_6: row.q9_6,
      q9_7: row.q9_7,
      q9_8: row.q9_8,
      q9_9: row.q9_9,
      q9_10: row.q9_10,
      q9_11: row.q9_11,
      q9_12: row.q9_12,
      q9_13: row.q9_13,
      q9_44: row.q9_44,
      q9_99: row.q9_99,
      q9_ind: row.q9_ind,
      q9_other: row.q9_other,
      
      // Survey questions q10 series
      q10_1: row.q10_1,
      q10_2: row.q10_2,
      q10_3: row.q10_3,
      q10_4: row.q10_4,
      q10_5: row.q10_5,
      q10_6: row.q10_6,
      q10_7: row.q10_7,
      q10_8: row.q10_8,
      q10_9: row.q10_9,
      q10_10: row.q10_10,
      q10_11: row.q10_11,
      q10_12: row.q10_12,
      q10_13: row.q10_13,
      q10_14: row.q10_14,
      q10_44: row.q10_44,
      q10_99: row.q10_99,
      q10_other: row.q10_other,
      
      // Additional questions
      q8a: row.q8a,
      q8b: row.q8b,
      q8c: row.q8c,
      
      // Religion and social category
      q_religion: row.q_religion,
      q_religion_other: row.q_religion_other,
      q_social_category: row.q_social_category,
      q_caste_jati: row.q_caste_jati,
      q_caste_jati_other: row.q_caste_jati_other,
      q_female_education: row.q_female_education,
      resp_education: row.resp_education,
      q_occupation: row.q_occupation,
      q_future_contact: row.q_future_contact,
      q_interview_status: row.q_interview_status,
      
      // Cloud API and calling request
      cloud_api_id: row.cloud_api_id,
      calling_request_id: row.calling_request_id,
      
      // Phone validation
      invalid_phone: row.invalid_phone,
      invalid_phone_verify_by: row.invalid_phone_verify_by,
      invalid_phone_verify_date: row.invalid_phone_verify_date,
      
      // Rejection handling
      reject_reason: row.reject_reason,
      reject_date: row.reject_date,
      
      // Recomplete handling
      recomplete: row.recomplete,
      recomplete_date: row.recomplete_date,
      recomplete_by: row.recomplete_by,
      pre_survey_calling_id: row.pre_survey_calling_id,
      re_sent_for_calling: row.re_sent_for_calling,
      
      // QC fields
      qc_teleform_user_id: row.qc_teleform_user_id,
      qc: row.qc,
      qc_assign_date: row.qc_assign_date,
      qc_q_intro: row.qc_q_intro,
      qc_q2: row.qc_q2,
      qc_q3: row.qc_q3,
      qc_q4: row.qc_q4,
      qc_q5: row.qc_q5,
      qc_q6: row.qc_q6,
      qc_q7: row.qc_q7,
      qc_q8: row.qc_q8,
      qc_q11: row.qc_q11,
      qc_q12: row.qc_q12,
      qc_q14: row.qc_q14,
      qc_q16: row.qc_q16,
      qc_q28: row.qc_q28,
      qc_audio_status: row.qc_audio_status,
      qc_remark: row.qc_remark,
      qc_complete_date: row.qc_complete_date,
      qc_status: row.qc_status,
      qc_q9: row.qc_q9,
      qc_rejection_level: row.qc_rejection_level,
      resp_caste_jati: row.resp_caste_jati,
      resp_caste_jati_oth: row.resp_caste_jati_oth,
      
      // Re-QC fields
      re_qc_teleform_user_id: row.re_qc_teleform_user_id,
      re_qc: row.re_qc,
      re_qc_assign_date: row.re_qc_assign_date,
      re_qc_q_intro: row.re_qc_q_intro,
      re_qc_q12: row.re_qc_q12,
      re_qc_q11: row.re_qc_q11,
      re_qc_q16: row.re_qc_q16,
      re_qc_q14: row.re_qc_q14,
      re_qc_q28: row.re_qc_q28,
      re_qc_remark: row.re_qc_remark,
      re_qc_complete_date: row.re_qc_complete_date,
      re_qc_status: row.re_qc_status,
      
      // Weight and non-weight
      weight: row.weight,
      non_weight: row.non_weight,
      
      // Timestamps and user tracking
      created_at: row.created_at,
      created_by: row.created_by,
      updated_at: row.updated_at,
      updated_by: row.updated_by,
      
      // q30a series fields
      q30a_1_1: row.q30a_1_1,
      q30a_1_2: row.q30a_1_2,
      q30a_1_3: row.q30a_1_3,
      q30a_1_4: row.q30a_1_4,
      q30a_1_5: row.q30a_1_5,
      q30a_1_other: row.q30a_1_other,
      q30a_2_1: row.q30a_2_1,
      q30a_2_2: row.q30a_2_2,
      q30a_2_3: row.q30a_2_3,
      q30a_2_4: row.q30a_2_4,
      q30a_2_5: row.q30a_2_5,
      q30a_2_other: row.q30a_2_other,
      q30a_3_1: row.q30a_3_1,
      q30a_3_2: row.q30a_3_2,
      q30a_3_3: row.q30a_3_3,
      q30a_3_4: row.q30a_3_4,
      q30a_3_5: row.q30a_3_5,
      q30a_3_other: row.q30a_3_other,
      q30a_4_1: row.q30a_4_1,
      q30a_4_2: row.q30a_4_2,
      q30a_4_3: row.q30a_4_3,
      q30a_4_4: row.q30a_4_4,
      q30a_4_5: row.q30a_4_5,
      q30a_4_other: row.q30a_4_other,
      
      // Joined fields from survey_master_ac table
      zone_code_custom: row.zone_code_custom,
      zone_name_custom: row.zone_name_custom,
      zone_code: row.zone_code,
      zone_name: row.zone_name,
      district_code: row.district_code,
      district_name: row.district_name,
      pc_code: row.pc_code,
      pc_name: row.pc_name,
      ac_name: row.ac_name,
      mla_name: row.mla_name,
      electorate: row.electorate,
      winner_2014: row.winner_2014,
      tdp_2014: row.tdp_2014,
      bjp_2014: row.bjp_2014,
      ysrcp_2014: row.ysrcp_2014,
      inc_2014: row.inc_2014,
      jsp_2014: row.jsp_2014,
      others_2014: row.others_2014,
      nota_2014: row.nota_2014,
      total_count: row.total_count,
      winner_2019_ae: row.winner_2019_ae,
      tdp_margin_2019_ae: row.tdp_margin_2019_ae,
      tdp_2019_ae: row.tdp_2019_ae,
      ysrcp_2019_ae: row.ysrcp_2019_ae,
      inc_2019_ae: row.inc_2019_ae,
      jsp_2019_ae: row.jsp_2019_ae,
      bjp_2019_ae: row.bjp_2019_ae,
      others_2019_ae: row.others_2019_ae,
      nota_2019_ae: row.nota_2019_ae,
      calling_data: row.calling_data,
      total_data: row.total_data,
      assigned_data: row.assigned_data,
      pending_data: row.pending_data,
      complete_data: row.complete_data,
      call_status1: row.call_status1,
      call_status2: row.call_status2,
      call_status3: row.call_status3,
      call_status4: row.call_status4,
      data_maharastra1: row.data_maharastra1,
      data_maharastra2: row.data_maharastra2,
      reject_call: row.reject_call,
      incomplete_call: row.incomplete_call,
      success_interview: row.success_interview,
      success_interview_below_18: row.success_interview_below_18,
      data_in_file: row.data_in_file,
      data_available: row.data_available,
      date_of_election: row.date_of_election ? new Date(row.date_of_election) : null,
      last_date_of_cati: row.last_date_of_cati ? new Date(row.last_date_of_cati) : null,
      tdp_margin_weight: row.tdp_margin_weight,
      tdp_margin_nonweight: row.tdp_margin_nonweight,
      tdp_margin_weight_2019: row.tdp_margin_weight_2019,
      tdp_margin_nonweight_2019: row.tdp_margin_nonweight_2019,
      
      // Audio fields from call_reports
      audio_file: row.audio_file,
      ivr_duration: row.ivr_duration,
      talk_duration: row.talk_duration,
      
      // Spread all remaining database columns that weren't explicitly mapped
      // This ensures we don't miss any columns from the database
      ...Object.keys(row).reduce((acc, key) => {
        // Skip keys that were already mapped explicitly
        const explicitlyMappedKeys = new Set([
          'id', 'survey_data_id', 'agency_id', 'supervisor_id', 'teleform_user_id',
          'generate_date', 'track', 'calling_group', 'priority', 'status', 'ac_code', 'part_no',
          'phone', 'name', 'q_name', 'call_attempt', 'call_received', 'call_date', 'call_date_time',
          'callid', 'q_call_drop', 'starttime', 'endtime', 'survey_complete_date', 'q_call_status',
          'q_consent', 'consent', 'resp_age', 'resp_registered_voter', 'resp_gender', 'resp_name',
          'q_age', 'q_locality', 'q_register_voter', 'q_gender',
          // All q1-q30a fields
          'q1_1', 'q1_2', 'q1_3', 'q1_4', 'q1_5', 'q1_44', 'q1_other',
          'q2', 'q2_other', 'q3', 'q3_other', 'q4', 'q5', 'q5_ind', 'q5_oth',
          'q6', 'q6_ind', 'q6_oth', 'q7', 'q7_3', 'q7_4', 'q7_5', 'q7_6', 'q7_7', 'q7_8',
          'q7_10', 'q7_11', 'q7_12', 'q7_13', 'q7_44', 'q7_55', 'q7_99', 'q7_other',
          'q7_ind', 'q8', 'q8_2', 'q8_3', 'q8_4', 'q8_5', 'q8_7', 'q8_9', 'q8_10', 'q8_11',
          'q8_12', 'q8_13', 'q8_14', 'q8_44', 'q8_99', 'q8_other', 'q8_ind', 'q8a', 'q8b', 'q8c',
          'q9', 'q9_1', 'q9_2', 'q9_3', 'q9_4', 'q9_5', 'q9_6', 'q9_7', 'q9_8', 'q9_9',
          'q9_10', 'q9_11', 'q9_12', 'q9_13', 'q9_44', 'q9_99', 'q9_ind', 'q9_oth', 'q9_other',
          'q10_1', 'q10_2', 'q10_3', 'q10_4', 'q10_5', 'q10_6', 'q10_7', 'q10_8',
          'q10_9', 'q10_10', 'q10_11', 'q10_12', 'q10_13', 'q10_14', 'q10_44', 'q10_99', 'q10_oth',
          'q11', 'q11_other', 'q12', 'q12_other', 'q13', 'q13_other', 'q13_a', 'q13_a_other',
          'q14', 'q14_other', 'q15', 'q15_other', 'q16', 'q16_a', 'q16_b', 'q17', 'q17_oth',
          'q18', 'q19', 'q19_oth',
          'q_religion', 'q_religion_other', 'q_social_category', 'q_caste_jati', 'q_caste_jati_other',
          'q_female_education', 'resp_education', 'q_occupation', 'q_future_contact', 'q_interview_status',
          'cloud_api_id', 'calling_request_id',
          'invalid_phone', 'invalid_phone_verify_by', 'invalid_phone_verify_date',
          'reject_reason', 'reject_date',
          'recomplete', 'recomplete_date', 'recomplete_by', 'pre_survey_calling_id', 're_sent_for_calling',
          'qc_teleform_user_id', 'qc', 'qc_assign_date', 'qc_q_intro', 'qc_q2', 'qc_q3', 'qc_q4',
          'qc_q5', 'qc_q6', 'qc_q7', 'qc_q8', 'qc_q11', 'qc_q12', 'qc_q14', 'qc_q16', 'qc_q28',
          'qc_audio_status', 'qc_remark', 'qc_complete_date', 'qc_status', 'qc_q9', 'qc_rejection_level',
          'resp_caste_jati', 'resp_caste_jati_oth',
          're_qc_teleform_user_id', 're_qc', 're_qc_assign_date', 're_qc_q_intro', 're_qc_q12',
          're_qc_q11', 're_qc_q16', 're_qc_q14', 're_qc_q28', 're_qc_remark', 're_qc_complete_date',
          're_qc_status',
          'weight', 'non_weight',
          'created_at', 'created_by', 'updated_at', 'updated_by',
          'q30a_1_1', 'q30a_1_2', 'q30a_1_3', 'q30a_1_4', 'q30a_1_5', 'q30a_1_other',
          'q30a_2_1', 'q30a_2_2', 'q30a_2_3', 'q30a_2_4', 'q30a_2_5', 'q30a_2_other',
          'q30a_3_1', 'q30a_3_2', 'q30a_3_3', 'q30a_3_4', 'q30a_3_5', 'q30a_3_other',
          'q30a_4_1', 'q30a_4_2', 'q30a_4_3', 'q30a_4_4', 'q30a_4_5', 'q30a_4_other',
          // AC table fields
          'zone_code_custom', 'zone_name_custom', 'zone_code', 'zone_name',
          'district_code', 'district_name', 'pc_code', 'pc_name', 'ac_name', 'mla_name',
          'electorate', 'winner_2014', 'tdp_2014', 'bjp_2014', 'ysrcp_2014', 'inc_2014',
          'jsp_2014', 'others_2014', 'nota_2014', 'total_count', 'winner_2019_ae',
          'tdp_margin_2019_ae', 'tdp_2019_ae', 'ysrcp_2019_ae', 'inc_2019_ae', 'jsp_2019_ae',
          'bjp_2019_ae', 'others_2019_ae', 'nota_2019_ae', 'calling_data', 'total_data',
          'assigned_data', 'pending_data', 'complete_data', 'call_status1', 'call_status2',
          'call_status3', 'call_status4', 'data_maharastra1', 'data_maharastra2',
          'reject_call', 'incomplete_call', 'success_interview', 'success_interview_below_18',
          'data_in_file', 'data_available', 'date_of_election', 'last_date_of_cati',
          'tdp_margin_weight', 'tdp_margin_nonweight', 'tdp_margin_weight_2019',
          'tdp_margin_nonweight_2019',
          // Call reports fields
          'audio_file', 'ivr_duration', 'talk_duration'
        ]);
        
        if (!explicitlyMappedKeys.has(key)) {
          acc[key] = row[key];
        }
        return acc;
      }, {} as Record<string, any>)
    };
  }

  /**
   * Builds WHERE clause and parameters based on filters
   */
  private buildWhereClause(filters: ICatiSurveyCallingInterviewFilters): { clause: string; params: any[] } {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.teleform_user_id !== undefined) {
      conditions.push(`${this.TABLE_NAME}.teleform_user_id = ?`);
      params.push(filters.teleform_user_id);
    }
    if (filters.status !== undefined) {
      conditions.push(`${this.TABLE_NAME}.status = ?`);
      params.push(filters.status);
    }
    if (filters.agency_id !== undefined) {
      conditions.push(`${this.TABLE_NAME}.agency_id = ?`);
      params.push(filters.agency_id);
    }
    if (filters.supervisor_id !== undefined) {
      conditions.push(`${this.TABLE_NAME}.supervisor_id = ?`);
      params.push(filters.supervisor_id);
    }
    if (filters.ac_code !== undefined) {
      conditions.push(`${this.TABLE_NAME}.ac_code = ?`);
      params.push(filters.ac_code);
    }
    if (filters.ac_name) {
      conditions.push(`${this.AC_TABLE_NAME}.ac_name LIKE ?`);
      params.push(`%${filters.ac_name}%`);
    }
    if (filters.district_name) {
      conditions.push(`${this.AC_TABLE_NAME}.district_name LIKE ?`);
      params.push(`%${filters.district_name}%`);
    }
    if (filters.zone_name) {
      conditions.push(`${this.AC_TABLE_NAME}.zone_name LIKE ?`);
      params.push(`%${filters.zone_name}%`);
    }
    if (filters.phone) {
      conditions.push(`${this.TABLE_NAME}.phone LIKE ?`);
      params.push(`%${filters.phone}%`);
    }
    if (filters.name) {
      conditions.push(`${this.TABLE_NAME}.name LIKE ?`);
      params.push(`%${filters.name}%`);
    }
    if (filters.min_call_attempt !== undefined) {
      conditions.push(`${this.TABLE_NAME}.call_attempt >= ?`);
      params.push(filters.min_call_attempt);
    }
    if (filters.max_call_attempt !== undefined) {
      conditions.push(`${this.TABLE_NAME}.call_attempt <= ?`);
      params.push(filters.max_call_attempt);
    }
    if (filters.call_received !== undefined) {
      conditions.push(`${this.TABLE_NAME}.call_received = ?`);
      params.push(filters.call_received);
    }
    if (filters.qc !== undefined) {
      conditions.push(`${this.TABLE_NAME}.qc = ?`);
      params.push(filters.qc);
    }
    if (filters.qc_status !== undefined) {
      conditions.push(`${this.TABLE_NAME}.qc_status = ?`);
      params.push(filters.qc_status);
    }
    if (filters.generate_date_from) {
      conditions.push(`${this.TABLE_NAME}.generate_date >= ?`);
      params.push(filters.generate_date_from);
    }
    if (filters.generate_date_to) {
      conditions.push(`${this.TABLE_NAME}.generate_date <= ?`);
      params.push(filters.generate_date_to);
    }
    if (filters.call_date_from) {
      conditions.push(`${this.TABLE_NAME}.call_date >= ?`);
      params.push(filters.call_date_from);
    }
    if (filters.call_date_to) {
      conditions.push(`${this.TABLE_NAME}.call_date <= ?`);
      params.push(filters.call_date_to);
    }
    if (filters.survey_complete_date_from) {
      conditions.push(`${this.TABLE_NAME}.survey_complete_date >= ?`);
      params.push(filters.survey_complete_date_from);
    }
    if (filters.survey_complete_date_to) {
      conditions.push(`${this.TABLE_NAME}.survey_complete_date <= ?`);
      params.push(filters.survey_complete_date_to);
    }
    if (filters.invalid_phone !== undefined) {
      conditions.push(`${this.TABLE_NAME}.invalid_phone = ?`);
      params.push(filters.invalid_phone);
    }
    if (filters.reject_reason !== undefined) {
      conditions.push(`${this.TABLE_NAME}.reject_reason = ?`);
      params.push(filters.reject_reason);
    }
    if (filters.recomplete !== undefined) {
      conditions.push(`${this.TABLE_NAME}.recomplete = ?`);
      params.push(filters.recomplete);
    }

    const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { clause, params };
  }

  /**
   * Get all interviews with AC details, filters, and pagination
   */
  async findAll(
    filters: ICatiSurveyCallingInterviewFilters = {},
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 },
    orderByField: string = 'id',
    sortBy: 'ASC' | 'DESC' = 'ASC'
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number }> {
    logger.debug('Fetching all CATI survey calling interviews with filters and pagination', { 
      filters, 
      pagination, 
      orderByField, 
      sortBy 
    });

    const { clause, params } = this.buildWhereClause(filters);
    const { limit, offset } = pagination;

    const dataQuery = `
      SELECT 
        i.*,
        ac.zone_code_custom,
        ac.zone_name_custom,
        ac.zone_code,
        ac.zone_name,
        ac.district_code,
        ac.district_name,
        ac.pc_code,
        ac.pc_name,
        ac.ac_name,
        ac.mla_name,
        ac.electorate,
        ac.winner_2014,
        ac.tdp_2014,
        ac.bjp_2014,
        ac.ysrcp_2014,
        ac.inc_2014,
        ac.jsp_2014,
        ac.others_2014,
        ac.nota_2014,
        ac.total_count,
        ac.winner_2019_ae,
        ac.tdp_margin_2019_ae,
        ac.tdp_2019_ae,
        ac.ysrcp_2019_ae,
        ac.inc_2019_ae,
        ac.jsp_2019_ae,
        ac.bjp_2019_ae,
        ac.others_2019_ae,
        ac.nota_2019_ae,
        ac.agency_id,
        ac.calling_data,
        ac.total_data,
        ac.assigned_data,
        ac.pending_data,
        ac.complete_data,
        ac.call_status1,
        ac.call_status2,
        ac.call_status3,
        ac.call_status4,
        ac.data_maharastra1,
        ac.data_maharastra2,
        ac.reject_call,
        ac.incomplete_call,
        ac.success_interview,
        ac.success_interview_below_18,
        ac.data_in_file,
        ac.data_available,
        ac.date_of_election,
        ac.last_date_of_cati,
        ac.tdp_margin_weight,
        ac.tdp_margin_nonweight,
        ac.tdp_margin_weight_2019,
        ac.tdp_margin_nonweight_2019
      FROM ${this.TABLE_NAME} i
      LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
      ${clause}
      ORDER BY i.${orderByField} ${sortBy}
      LIMIT ? OFFSET ?
    `;

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM ${this.TABLE_NAME} i
      LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
      ${clause}
    `;

    const [data, countResult] = await Promise.all([
      executeCatiQuery<any>(dataQuery, [...params, limit, offset]),
      executeCatiQueryOne<{ total: number }>(countQuery, params),
    ]);

    const total = countResult?.total || 0;
    return {
      data: data.map(row => this.mapRowToCatiSurveyCallingInterview(row)),
      total,
    };
  }

  /**
   * Get interviews by teleform user ID and status
   */
  async findByTeleformUserAndStatus(
    teleformUserId: number,
    status: number = 0,
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 }
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number }> {
    logger.debug(`Fetching CATI survey calling interviews for teleform user: ${teleformUserId}, status: ${status}`);

    const { limit, offset } = pagination;

    const dataQuery = `
      SELECT 
        i.*,
        ac.zone_code_custom,
        ac.zone_name_custom,
        ac.zone_code,
        ac.zone_name,
        ac.district_code,
        ac.district_name,
        ac.pc_code,
        ac.pc_name,
        ac.ac_name,
        ac.mla_name,
        ac.electorate,
        ac.winner_2014,
        ac.tdp_2014,
        ac.bjp_2014,
        ac.ysrcp_2014,
        ac.inc_2014,
        ac.jsp_2014,
        ac.others_2014,
        ac.nota_2014,
        ac.total_count,
        ac.winner_2019_ae,
        ac.tdp_margin_2019_ae,
        ac.tdp_2019_ae,
        ac.ysrcp_2019_ae,
        ac.inc_2019_ae,
        ac.jsp_2019_ae,
        ac.bjp_2019_ae,
        ac.others_2019_ae,
        ac.nota_2019_ae,
        ac.agency_id,
        ac.calling_data,
        ac.total_data,
        ac.assigned_data,
        ac.pending_data,
        ac.complete_data,
        ac.call_status1,
        ac.call_status2,
        ac.call_status3,
        ac.call_status4,
        ac.data_maharastra1,
        ac.data_maharastra2,
        ac.reject_call,
        ac.incomplete_call,
        ac.success_interview,
        ac.success_interview_below_18,
        ac.data_in_file,
        ac.data_available,
        ac.date_of_election,
        ac.last_date_of_cati,
        ac.tdp_margin_weight,
        ac.tdp_margin_nonweight,
        ac.tdp_margin_weight_2019,
        ac.tdp_margin_nonweight_2019
      FROM ${this.TABLE_NAME} i
      LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
      WHERE i.teleform_user_id = ? AND i.status = ?
      ORDER BY i.id ASC
      LIMIT ? OFFSET ?
    `;

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM ${this.TABLE_NAME} i
      WHERE i.teleform_user_id = ? AND i.status = ?
    `;

    const [data, countResult] = await Promise.all([
      executeCatiQuery<any>(dataQuery, [teleformUserId, status, limit, offset]),
      executeCatiQueryOne<{ total: number }>(countQuery, [teleformUserId, status]),
    ]);

    const total = countResult?.total || 0;
    return {
      data: data.map(row => this.mapRowToCatiSurveyCallingInterview(row)),
      total,
    };
  }

  /**
   * Get interview by ID with AC details and audio information
   */
  async findById(id: number): Promise<ICatiSurveyCallingInterview | null> {
    logger.debug(`Fetching CATI survey calling interview by ID: ${id}`);

    const query = `
      SELECT 
        i.*,
        ac.zone_code_custom,
        ac.zone_name_custom,
        ac.zone_code,
        ac.zone_name,
        ac.district_code,
        ac.district_name,
        ac.pc_code,
        ac.pc_name,
        ac.ac_name,
        ac.mla_name,
        ac.electorate,
        ac.winner_2014,
        ac.tdp_2014,
        ac.bjp_2014,
        ac.ysrcp_2014,
        ac.inc_2014,
        ac.jsp_2014,
        ac.others_2014,
        ac.nota_2014,
        ac.total_count,
        ac.winner_2019_ae,
        ac.tdp_margin_2019_ae,
        ac.tdp_2019_ae,
        ac.ysrcp_2019_ae,
        ac.inc_2019_ae,
        ac.jsp_2019_ae,
        ac.bjp_2019_ae,
        ac.others_2019_ae,
        ac.nota_2019_ae,
        ac.agency_id,
        ac.calling_data,
        ac.total_data,
        ac.assigned_data,
        ac.pending_data,
        ac.complete_data,
        ac.call_status1,
        ac.call_status2,
        ac.call_status3,
        ac.call_status4,
        ac.data_maharastra1,
        ac.data_maharastra2,
        ac.reject_call,
        ac.incomplete_call,
        ac.success_interview,
        ac.success_interview_below_18,
        ac.data_in_file,
        ac.data_available,
        ac.date_of_election,
        ac.last_date_of_cati,
        ac.tdp_margin_weight,
        ac.tdp_margin_nonweight,
        ac.tdp_margin_weight_2019,
        ac.tdp_margin_nonweight_2019,
        JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, '$[0].file')) AS audio_file,
        cr.ivr_duration,
        cr.talk_duration
      FROM ${this.TABLE_NAME} i
      LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
      LEFT JOIN ${this.CALL_REPORTS_TABLE_NAME} cr ON (
        cr.call_id = i.callid
        
      )
      WHERE i.id = ?
      LIMIT 1
    `;

    const result = await executeCatiQueryOne<any>(query, [id]);
    return result ? this.mapRowToCatiSurveyCallingInterview(result) : null;
  }

  /**
   * Get summary statistics for interviews
   */
  async getSummary(filters: ICatiSurveyCallingInterviewFilters = {}): Promise<ICatiSurveyCallingInterviewSummary> {
    logger.debug('Fetching CATI survey calling interview summary with filters', { filters });

    const { clause, params } = this.buildWhereClause(filters);

    const query = `
      SELECT
        COUNT(i.id) as total_interviews,
        SUM(i.call_attempt) as total_call_attempts,
        AVG(i.call_attempt) as avg_call_attempts,
        COUNT(CASE WHEN i.status = 1 THEN 1 END) as completed_interviews,
        COUNT(CASE WHEN i.status = 0 THEN 1 END) as pending_interviews,
        COUNT(CASE WHEN i.reject_reason IS NOT NULL THEN 1 END) as rejected_interviews,
        COUNT(CASE WHEN i.qc = 0 THEN 1 END) as qc_pending_interviews,
        COUNT(CASE WHEN i.qc = 1 THEN 1 END) as qc_completed_interviews,
        GROUP_CONCAT(DISTINCT CONCAT(i.status, ':', (SELECT COUNT(*) FROM ${this.TABLE_NAME} WHERE status = i.status ${clause})) SEPARATOR ';') as status_counts_raw,
        GROUP_CONCAT(DISTINCT CONCAT(i.ac_code, ':', (SELECT COUNT(*) FROM ${this.TABLE_NAME} WHERE ac_code = i.ac_code ${clause})) SEPARATOR ';') as ac_counts_raw,
        GROUP_CONCAT(DISTINCT CONCAT(i.teleform_user_id, ':', (SELECT COUNT(*) FROM ${this.TABLE_NAME} WHERE teleform_user_id = i.teleform_user_id ${clause})) SEPARATOR ';') as teleform_user_counts_raw
      FROM ${this.TABLE_NAME} i
      LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
      ${clause}
    `;

    const result = await executeCatiQueryOne<any>(query, params);

    const parseGroupConcat = (raw: string | null) => {
      const obj: { [key: string]: number } = {};
      if (raw) {
        raw.split(';').forEach(item => {
          const [key, value] = item.split(':');
          if (key && value) {
            obj[key] = parseInt(value, 10);
          }
        });
      }
      return obj;
    };

    return {
      total_interviews: result?.total_interviews || 0,
      interviews_by_status: parseGroupConcat(result?.status_counts_raw),
      interviews_by_ac: parseGroupConcat(result?.ac_counts_raw),
      interviews_by_teleform_user: parseGroupConcat(result?.teleform_user_counts_raw),
      total_call_attempts: result?.total_call_attempts || 0,
      avg_call_attempts: result?.avg_call_attempts || 0,
      completed_interviews: result?.completed_interviews || 0,
      pending_interviews: result?.pending_interviews || 0,
      rejected_interviews: result?.rejected_interviews || 0,
      qc_pending_interviews: result?.qc_pending_interviews || 0,
      qc_completed_interviews: result?.qc_completed_interviews || 0,
    };
  }

  /**
   * Search interviews with AC details
   */
  async search(
    searchTerm: string,
    filters: ICatiSurveyCallingInterviewFilters = {},
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 }
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number }> {
    logger.debug('Searching CATI survey calling interviews', { searchTerm, filters, pagination });

    const { clause, params } = this.buildWhereClause(filters);
    const { limit, offset } = pagination;

    // Add search conditions
    const searchConditions = [
      `i.name LIKE ?`,
      `i.phone LIKE ?`,
      `ac.ac_name LIKE ?`,
      `ac.district_name LIKE ?`,
      `ac.zone_name LIKE ?`
    ];
    const searchParams = Array(5).fill(`%${searchTerm}%`);

    const searchClause = clause 
      ? `${clause} AND (${searchConditions.join(' OR ')})`
      : `WHERE ${searchConditions.join(' OR ')}`;

    const dataQuery = `
      SELECT 
        i.*,
        ac.zone_code_custom,
        ac.zone_name_custom,
        ac.zone_code,
        ac.zone_name,
        ac.district_code,
        ac.district_name,
        ac.pc_code,
        ac.pc_name,
        ac.ac_name,
        ac.mla_name,
        ac.electorate,
        ac.winner_2014,
        ac.tdp_2014,
        ac.bjp_2014,
        ac.ysrcp_2014,
        ac.inc_2014,
        ac.jsp_2014,
        ac.others_2014,
        ac.nota_2014,
        ac.total_count,
        ac.winner_2019_ae,
        ac.tdp_margin_2019_ae,
        ac.tdp_2019_ae,
        ac.ysrcp_2019_ae,
        ac.inc_2019_ae,
        ac.jsp_2019_ae,
        ac.bjp_2019_ae,
        ac.others_2019_ae,
        ac.nota_2019_ae,
        ac.agency_id,
        ac.calling_data,
        ac.total_data,
        ac.assigned_data,
        ac.pending_data,
        ac.complete_data,
        ac.call_status1,
        ac.call_status2,
        ac.call_status3,
        ac.call_status4,
        ac.data_maharastra1,
        ac.data_maharastra2,
        ac.reject_call,
        ac.incomplete_call,
        ac.success_interview,
        ac.success_interview_below_18,
        ac.data_in_file,
        ac.data_available,
        ac.date_of_election,
        ac.last_date_of_cati,
        ac.tdp_margin_weight,
        ac.tdp_margin_nonweight,
        ac.tdp_margin_weight_2019,
        ac.tdp_margin_nonweight_2019
      FROM ${this.TABLE_NAME} i
      LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
      ${searchClause}
      ORDER BY i.id ASC
      LIMIT ? OFFSET ?
    `;

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM ${this.TABLE_NAME} i
      LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
      ${searchClause}
    `;

    const [data, countResult] = await Promise.all([
      executeCatiQuery<any>(dataQuery, [...params, ...searchParams, limit, offset]),
      executeCatiQueryOne<{ total: number }>(countQuery, [...params, ...searchParams]),
    ]);

    const total = countResult?.total || 0;
    return {
      data: data.map(row => this.mapRowToCatiSurveyCallingInterview(row)),      
      total,
    };
  }

  /**
   * Valid columns in cati_survey_calling_interview table
   * Used to filter out invalid column names from updates
   */
  public readonly VALID_COLUMNS = new Set([
    'supervisor_id', 'teleform_user_id', 'generate_date',
    'track', 'calling_group', 'priority', 'status', 'ac_code', 'part_no', 'phone',
    'name', 'q_name', 'call_attempt', 'call_received', 'web_form_set', 'call_date', 'call_date_time', 'callid',
    'starttime', 'endtime', 'survey_complete_date', 'q_call_status', 'q_consent',
    'q_age', 'q_locality', 'q_register_voter', 'q_gender',
    'q1_1', 'q1_2', 'q1_3', 'q1_4', 'q1_5', 'q1_44', 'q1_other',
    'q2', 'q2_other', 'q3', 'q3_other', 'q4', 'q5', 'q6',
    'q7_3', 'q7_4', 'q7_5', 'q7_6', 'q7_7', 'q7_8', 'q7_10', 'q7_11', 'q7_12', 'q7_13', 'q7_44', 'q7_55', 'q7_99', 'q7_other',
    'q8_2', 'q8_3', 'q8_4', 'q8_5', 'q8_7', 'q8_9', 'q8_10', 'q8_11', 'q8_12', 'q8_13', 'q8_14', 'q8_44', 'q8_99', 'q8_other',
    'q8a', 'q8b', 'q8c',
    'q9_1', 'q9_2', 'q9_3', 'q9_4', 'q9_5', 'q9_6', 'q9_7', 'q9_8', 'q9_9', 'q9_10', 'q9_11', 'q9_12', 'q9_13', 'q9_44', 'q9_99',
    'q10_1', 'q10_2', 'q10_3', 'q10_4', 'q10_5', 'q10_6', 'q10_7', 'q10_8', 'q10_9', 'q10_10', 'q10_11', 'q10_12', 'q10_13', 'q10_14', 'q10_44', 'q10_99',
    'q30a_1_1', 'q30a_1_2', 'q30a_1_3', 'q30a_1_4', 'q30a_1_5', 'q30a_1_other',
    'q30a_2_1', 'q30a_2_2', 'q30a_2_3', 'q30a_2_4', 'q30a_2_5', 'q30a_2_other',
    'q30a_3_1', 'q30a_3_2', 'q30a_3_3', 'q30a_3_4', 'q30a_3_5', 'q30a_3_other',
    'q30a_4_1', 'q30a_4_2', 'q30a_4_3', 'q30a_4_4', 'q30a_4_5', 'q30a_4_other',
    'q11', 'q11_other', 'q11_1', 'q11_2', 'q11_3', 'q11_4', 'q11_5', 'q11_6', 'q11_7', 'q11_8', 'q11_9', 'q11_11', 'q11_13', 'q11_14', 'q11_15', 'q11_44', 'q11_99',
    'q12', 'q12_other', 'q12_1', 'q12_2', 'q12_3', 'q12_5', 'q12_6', 'q12_7', 'q12_8', 'q12_9', 'q12_11', 'q12_12', 'q12_14', 'q12_44', 'q12_99',
    'q13', 'q13_other', 'q13_a', 'q13_a_other', 'q13_2', 'q13_3', 'q13_4', 'q13_5', 'q13_6', 'q13_7', 'q13_8', 'q13_9', 'q13_10', 'q13_11', 'q13_12', 'q13_13', 'q13_44',
    'q14', 'q14_other', 'q15', 'q15_other', 'q16', 'q16_a', 'q16_b', 'q17', 'q17_oth', 'q18', 'q19', 'q19_oth',
    'q5_oth', 'q7', 'q8', 'q8_oth', 'q9', 'q9_oth', 'q10_oth', 'q11_oth', 'q12_oth', 'q13_oth',
    'consent', 'resp_age', 'resp_registered_voter', 'resp_gender', 'q_call_drop',
    'q_religion', 'q_religion_other', 'q_social_category', 'q_caste_jati', 'q_caste_jati_other',
    'q_female_education', 'resp_education', 'q_occupation', 'q_future_contact', 'q_interview_status',
    'resp_religion', 'resp_religion_oth', 'resp_social_cat', 'resp_caste_jati', 'resp_caste_jati_oth', 'resp_female_edu', 'resp_male_edu', 'resp_occupation', 'resp_name', 'thanks_future',
  'cloud_api_id', 'calling_request_id', 'invalid_phone', 'invalid_phone_verify_by',
  'invalid_phone_verify_date', 'reject_reason', 'reject_date', 'recomplete', 'recomplete_date',
  'recomplete_by', 'pre_survey_calling_id', 're_sent_for_calling', 'data_entry_status','data_entry_complete_date',
    'qc_teleform_user_id', 'qc', 'qc_assign_date', 'qc_q_intro', 'qc_q12', 'qc_q11',
    'qc_q16', 'qc_q14', 'qc_q28', 'qc_remark', 'qc_complete_date', 'qc_status', 'qc_q9', 'qc_rejection_level',
    'qc_audio_status', 'qc_q2', 'qc_q3', 'qc_q4', 'qc_q5', 'qc_q6', 'qc_q7', 'qc_q8',
    're_qc_teleform_user_id', 're_qc', 're_qc_assign_date', 're_qc_q_intro', 're_qc_q12',
    're_qc_q11', 're_qc_q16', 're_qc_q14', 're_qc_q28', 're_qc_remark', 're_qc_complete_date', 're_qc_status',
    'weight', 'non_weight', 'created_at', 'created_by', 'call_date', 'updated_by',
    'form_duration_seconds', 'language_used', 'user_timezone', 'user_localdatetime',
    'final_submit', 'number_status', 'call_not_ring', 'call_ring_status', 'call_reschedule_datetime',
    'q5_ind', 'q6_oth', 'q6_ind', 'q7_oth', 'q7_ind', 'q8_ind', 'q9_ind', 'q10_other', 'q19_oth', 'response'
  ]);

  /**
   * Update interview by ID
   * @param id - Interview ID
   * @param data - Partial interview data to update
   * @returns Updated interview or null if not found
   */
  async update(id: number, data: Partial<ICatiSurveyCallingInterview>, allowNull: boolean = false): Promise<ICatiSurveyCallingInterview | null> {
    logger.debug(`Updating CATI survey calling interview ID: ${id}`, { data, allowNull });

    try {
      // Check if interview exists and get current qc_audio_status
      const existingInterview = await this.findById(id);
      if (!existingInterview) {
        return null;
      }

      // Build SET clause dynamically based on provided fields
      const updateFields: string[] = [];
      const values: any[] = [];
      const skippedFields: string[] = [];

      // Determine the effective qc_audio_status (use new value if updating, otherwise use existing)
      const effectiveQcAudioStatus = data.qc_audio_status !== undefined 
        ? data.qc_audio_status 
        : existingInterview.qc_audio_status;

      const allowedAudioStatuses = [1, 4, 7];
      const isQcAudioStatusAllowed = effectiveQcAudioStatus !== null && effectiveQcAudioStatus !== undefined && allowedAudioStatuses.includes(effectiveQcAudioStatus);

      // Track if qc_audio_status is being updated
      let qcAudioStatusUpdated = false;
      let newQcAudioStatus: number | undefined;

      Object.entries(data).forEach(([key, value]) => {
        // Skip id field
        if (key === 'id') return;
        
        // Skip undefined values (only update fields that are explicitly provided)
        if (value === undefined) return;

        // Normalize temporal values (e.g., UNIX timestamps, NOW())
        value = this.normalizeTemporalValue(key, value);

        // When allowNull is true and value is null, explicitly set column to NULL
        // When allowNull is false, skip null values (default behavior)
        if (value === null && !allowNull) {
          return;
        }
        
        // Track qc_audio_status update
        if (key === 'qc_audio_status') {
          qcAudioStatusUpdated = true;
          newQcAudioStatus = value as number;
        }

        // Skip qc_q2-qc_q8 fields if qc_audio_status is not 1, 4, or 7
        if (['qc_q2', 'qc_q3', 'qc_q4', 'qc_q5', 'qc_q6', 'qc_q7', 'qc_q8'].includes(key)) {
          if (!isQcAudioStatusAllowed) {
            skippedFields.push(key);
            logger.warn(`Skipping ${key} update - qc_audio_status must be 1, 4, or 7`);
            return;
          }
        }
        
        // Skip fields that don't exist in the database schema
        if (!this.VALID_COLUMNS.has(key)) {
          skippedFields.push(key);
          logger.warn(`Skipping unknown column: ${key}`);
          return;
        }
        
        // When allowNull is true and value is null, explicitly set to NULL
        if (value === null && allowNull) {
          updateFields.push(`${key} = NULL`);
          // Don't push to values array for NULL
        } else {
          updateFields.push(`${key} = ?`);
          
          // Convert ISO date string to MySQL format
          // DATE fields (YYYY-MM-DD)
          const dateFields = [
            'call_date',
            'generate_date',
            'survey_complete_date',
            'recomplete_date',
            'qc_assign_date',
            're_qc_assign_date',
            'invalid_phone_verify_date',
            'reject_date',
            'qc_complete_date',
            're_qc_complete_date'
          ];
          
          // DATETIME fields (YYYY-MM-DD HH:MM:SS)
          const datetimeFields = [
            'call_date_time',
            'starttime',
            'endtime',
            'call_reschedule_datetime'
          ];
          
          if (dateFields.includes(key) && typeof value === 'string') {
            // DATE type: extract only date part (YYYY-MM-DD)
            try {
              const date = new Date(value);
              if (!isNaN(date.getTime())) {
                const mysqlDate = date.toISOString().slice(0, 10); // YYYY-MM-DD format
                values.push(mysqlDate);
              } else {
                values.push(value); // Push as-is if not a valid date
              }
            } catch {
              values.push(value); // Push as-is if parsing fails
            }
          } else if (datetimeFields.includes(key) && typeof value === 'string') {
            // DATETIME type: convert to MySQL DATETIME format (YYYY-MM-DD HH:MM:SS)
            try {
              const date = new Date(value);
              if (!isNaN(date.getTime())) {
                const mysqlDateTime = date.toISOString().slice(0, 19).replace('T', ' ');
                values.push(mysqlDateTime);
              } else {
                values.push(value); // Push as-is if not a valid date
              }
            } catch {
              values.push(value); // Push as-is if parsing fails
            }
          } else {
            values.push(value);
          }
        }
      });

      // If qc_audio_status is being updated to a value NOT in [1, 4, 7], clear all qc_q fields (except qc_q9)
      if (qcAudioStatusUpdated && newQcAudioStatus !== undefined && !allowedAudioStatuses.includes(newQcAudioStatus)) {
        // Clear all qc_q fields (qc_q2-qc_q8) to 0 when qc_audio_status is not 1, 4, or 7
        // qc_q9 is not cleared as it's used for remarks
        updateFields.push('qc_q2 = ?');
        values.push(0);
        updateFields.push('qc_q3 = ?');
        values.push(0);
        updateFields.push('qc_q4 = ?');
        values.push(0);
        updateFields.push('qc_q5 = ?');
        values.push(0);
        updateFields.push('qc_q6 = ?');
        values.push(0);
        updateFields.push('qc_q7 = ?');
        values.push(0);
        updateFields.push('qc_q8 = ?');
        values.push(0);
        // qc_q9 is not cleared - it's a remark column and should remain unchanged
      }

      if (skippedFields.length > 0) {
        logger.warn(`Skipped ${skippedFields.length} unknown columns in update:`, { 
          interviewId: id, 
          skippedFields 
        });
      }

      if (updateFields.length === 0) {
        logger.warn(`No fields to update for interview ID: ${id}`);
        return this.findById(id);
      }

      // Add ID to values for WHERE clause
      values.push(id);

      const updateQuery = `
        UPDATE ${this.TABLE_NAME}
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      await executeCatiQuery(updateQuery, values);

      logger.debug(`Successfully updated interview ID: ${id}`);

      // Fetch and return updated record
      return this.findById(id);
    } catch (error) {
      logger.error(`Error updating interview ID: ${id}`, { error });
      throw error;
    }
  }

  /**
   * Update data entry teleform fields for interview by ID
   * Simplified version without date extraction logic
   * @param id - Interview ID
   * @param data - Partial interview data to update
   * @returns Updated interview or null if not found
   */
  async updatedataentryteleform(id: number, data: Partial<ICatiSurveyCallingInterview>): Promise<ICatiSurveyCallingInterview | null> {
    logger.debug(`Updating data entry teleform for CATI survey calling interview ID: ${id}`, { data });

    // Declare variables outside try block so they're accessible in catch block for error logging
    let updateFields: string[] = [];
    let values: any[] = [];

    try {
      // Check if interview exists and get current qc_audio_status
      const existingInterview = await this.findById(id);
      if (!existingInterview) {
        return null;
      }

      // Apply conditional form clearing rules based on form configuration
      const language = (data as any).language_used || (existingInterview as any).language_used || 'english';
      let dataWithConditionalClearing: any;
      
      try {
        dataWithConditionalClearing = FormConfigService.applyConditionalClearing(
          data as any,
          existingInterview as any,
          language,
          this.VALID_COLUMNS // Pass valid columns for validation
        );
      } catch (configError: any) {
        logger.error(`Error applying conditional clearing rules for interview ID: ${id}`, {
          message: configError?.message || 'Unknown error',
          stack: configError?.stack,
          language,
          dataKeys: Object.keys(data)
        });
        // If form config processing fails, continue with original data
        dataWithConditionalClearing = { ...data };
      }

      logger.debug('Applied conditional form clearing rules', {
        originalFields: Object.keys(data),
        clearedFields: Object.keys(dataWithConditionalClearing).filter(
          key => dataWithConditionalClearing[key] === null && !(key in data)
        ),
        language
      });

      // Always set data_entry_status = 1 for this API
      dataWithConditionalClearing.data_entry_status = 1;

      // Set data_entry_complete_date to current timestamp when form is submitted
      dataWithConditionalClearing.data_entry_complete_date = new Date();

      // Build SET clause dynamically based on provided fields (including conditionally cleared fields)
      updateFields = [];
      values = [];
      const skippedFields: string[] = [];

      // Determine the effective qc_audio_status (use new value if updating, otherwise use existing)
      const effectiveQcAudioStatus = data.qc_audio_status !== undefined 
        ? data.qc_audio_status 
        : existingInterview.qc_audio_status;

      const allowedAudioStatuses = [1, 4, 7];
      const isQcAudioStatusAllowed = effectiveQcAudioStatus !== null && effectiveQcAudioStatus !== undefined && allowedAudioStatuses.includes(effectiveQcAudioStatus);

      // Track if qc_audio_status is being updated
      let qcAudioStatusUpdated = false;
      let newQcAudioStatus: number | undefined;

      Object.entries(dataWithConditionalClearing).forEach(([key, value]) => {
        // Skip id field
        if (key === 'id') return;
        
        // Skip undefined values, but allow null (for conditional clearing)
        if (value === undefined) return;

        // Normalize temporal values (handles UNIX timestamps, NOW(), etc.)
        value = this.normalizeTemporalValue(key, value);
        
        // For null values from conditional clearing, set to NULL in database
        if (value === null) {
          // Check if this is a valid column before setting to NULL
          if (!this.VALID_COLUMNS.has(key)) {
            skippedFields.push(key);
            logger.warn(`Skipping unknown column for NULL clear: ${key}`);
            return;
          }
          updateFields.push(`${key} = NULL`);
          // Don't push to values array for NULL
          return;
        }
        
        // Track qc_audio_status update
        if (key === 'qc_audio_status') {
          qcAudioStatusUpdated = true;
          newQcAudioStatus = value as number;
        }

        // Skip qc_q2-qc_q8 fields if qc_audio_status is not 1, 4, or 7
        if (['qc_q2', 'qc_q3', 'qc_q4', 'qc_q5', 'qc_q6', 'qc_q7', 'qc_q8'].includes(key)) {
          if (!isQcAudioStatusAllowed) {
            skippedFields.push(key);
            logger.warn(`Skipping ${key} update - qc_audio_status must be 1, 4, or 7`);
            return;
          }
        }
        
        // Skip fields that don't exist in the database schema
        if (!this.VALID_COLUMNS.has(key)) {
          skippedFields.push(key);
          logger.warn(`Skipping unknown column: ${key}`);
          return;
        }
        
        // Add field to update (no date extraction - direct value assignment)
        updateFields.push(`${key} = ?`);
        values.push(value);
      });

      // If qc_audio_status is being updated to a value NOT in [1, 4, 7], clear all qc_q fields (except qc_q9)
      if (qcAudioStatusUpdated && newQcAudioStatus !== undefined && !allowedAudioStatuses.includes(newQcAudioStatus)) {
        // Clear all qc_q fields (qc_q2-qc_q8) to 0 when qc_audio_status is not 1, 4, or 7
        // qc_q9 is not cleared as it's used for remarks
        updateFields.push('qc_q2 = ?');
        values.push(0);
        updateFields.push('qc_q3 = ?');
        values.push(0);
        updateFields.push('qc_q4 = ?');
        values.push(0);
        updateFields.push('qc_q5 = ?');
        values.push(0);
        updateFields.push('qc_q6 = ?');
        values.push(0);
        updateFields.push('qc_q7 = ?');
        values.push(0);
        updateFields.push('qc_q8 = ?');
        values.push(0);
        // qc_q9 is not cleared - it's a remark column and should remain unchanged
      }

      if (skippedFields.length > 0) {
        logger.warn(`Skipped ${skippedFields.length} unknown columns in data entry teleform update:`, { 
          interviewId: id, 
          skippedFields 
        });
      }

      if (updateFields.length === 0) {
        logger.warn(`No fields to update for interview ID: ${id}`);
        return this.findById(id);
      }

      // Add ID to values for WHERE clause
      values.push(id);

      const updateQuery = `
        UPDATE ${this.TABLE_NAME}
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      await executeCatiQuery(updateQuery, values);

      logger.debug(`Successfully updated data entry teleform for interview ID: ${id}`);

      // Fetch and return updated record
      return this.findById(id);
    } catch (error: any) {
      const errorDetails = {
        message: error?.message || 'Unknown error',
        code: error?.code,
        errno: error?.errno,
        sqlState: error?.sqlState,
        sqlMessage: error?.sqlMessage,
        stack: error?.stack,
        interviewId: id,
        dataKeys: Object.keys(data),
        updateFieldsCount: updateFields.length
      };
      
      logger.error(`Error updating data entry teleform for interview ID: ${id}`, errorDetails);
      throw error;
    }
  }

  /**
   * Comprehensive update method for CATI survey calling interview
   * Supports updating ALL fields from the table schema
   * @param id - Interview ID
   * @param data - Complete interview data to update
   * @returns Updated interview or null if not found
   */
  async comprehensiveUpdate(id: number, data: any): Promise<ICatiSurveyCallingInterview | null> {
    logger.debug(`Comprehensive update for CATI survey calling interview ID: ${id}`, { data });

    try {
      // Build SET clause dynamically based on provided fields
      const updateFields: string[] = [];
      const values: any[] = [];
      const skippedFields: string[] = [];

      // Define all valid columns from the schema
      const validColumns = new Set([
        'teleform_user_id', 'generate_date', 'calling_group', 'status', 'ac_code', 'part_no',
        'phone', 'call_attempt', 'call_received', 'web_form_set', 'call_date', 'callid', 'starttime', 'endtime',
        'survey_complete_date', 'number_status', 'call_not_ring', 'call_ring_status', 'q_call_status',
        'consent', 'resp_age', 'resp_registered_voter', 'resp_gender', 'q5', 'q5_oth', 'q5_ind',
        'q6', 'q6_oth', 'q6_ind', 'q7', 'q7_oth', 'q7_ind', 'q8', 'q8_oth', 'q8_ind',
        'q9', 'q9_oth', 'q9_ind', 'q10_1', 'q10_2', 'q10_3', 'q10_4', 'q10_5', 'q10_44', 'q10_99', 'q10_oth',
        'q11_1', 'q11_2', 'q11_3', 'q11_4', 'q11_5', 'q11_6', 'q11_7', 'q11_8', 'q11_9', 'q11_10',
        'q11_11', 'q11_13', 'q11_14', 'q11_15', 'q11_44', 'q11_99', 'q11_oth',
        'q12_1', 'q12_2', 'q12_3', 'q12_5', 'q12_6', 'q12_7', 'q12_8', 'q12_9', 'q12_11', 'q12_12',
        'q12_14', 'q12_44', 'q12_99', 'q12_oth',
        'q13_2', 'q13_3', 'q13_4', 'q13_5', 'q13_6', 'q13_7', 'q13_8', 'q13_9', 'q13_10', 'q13_11',
        'q13_12', 'q13_13', 'q13_44', 'q13_oth',
        'q14', 'q15', 'q16', 'q16_a', 'q16_b', 'q17', 'q17_oth', 'q19', 'q19_oth',
        'resp_religion', 'resp_religion_oth', 'resp_caste_jati', 'resp_caste_jati_oth', 'resp_social_cat',
        'resp_female_edu', 'resp_male_edu', 'resp_occupation', 'resp_name', 'thanks_future',
        'cloud_api_id', 'calling_request_id', 'invalid_phone', 'invalid_phone_verify_by', 'invalid_phone_verify_date',
        'form_duration_seconds', 'language_used', 'user_timezone', 'user_localdatetime', 'final_submit',
        'call_reschedule_datetime', 'q_call_drop', 'qc_teleform_user_id', 'qc', 'qc_assign_date', 'qc_audio_status',
        'qc_q2', 'qc_q3', 'qc_q4', 'qc_q5', 'qc_q6', 'qc_q7', 'qc_q8', 'qc_q9',
        'q_consent', 'q_age', 'q_locality', 'q_register_voter', 'q_gender',
        'q1_1', 'q1_2', 'q1_3', 'q1_4', 'q1_5', 'q1_44', 'q1_other',
        'q2', 'q2_other', 'q3', 'q3_other', 'q4',
        'q7_3', 'q7_4', 'q7_5', 'q7_6', 'q7_7', 'q7_8', 'q7_10', 'q7_11', 'q7_12', 'q7_13', 'q7_55',
        'q7_44', 'q7_99', 'q7_other',
        'q8_2', 'q8_3', 'q8_4', 'q8_5', 'q8_7', 'q8_9', 'q8_10', 'q8_11', 'q8_12', 'q8_13', 'q8_14',
        'q8_44', 'q8_99', 'q8_other', 'q8a', 'q8b', 'q8c',
        'q9_1', 'q9_2', 'q9_3', 'q9_4', 'q9_5', 'q9_6', 'q9_7', 'q9_8', 'q9_9', 'q9_10', 'q9_11', 'q9_12',
        'q9_13', 'q9_44', 'q9_99', 'q9_other',
        'q10_6', 'q10_7', 'q10_8', 'q10_9', 'q10_10', 'q10_11', 'q10_12', 'q10_13', 'q10_14', 'q10_other',
        'q11', 'q11_other', 'q12', 'q12_other', 'q13', 'q13_other', 'q13_a', 'q13_a_other',
        'q14_other', 'q15_other', 'q_caste_jati', 'q_caste_jati_other', 'q_interview_status',
        'reject_reason', 'reject_date', 'recomplete', 'recomplete_date', 'recomplete_by',
        'pre_survey_calling_id', 're_sent_for_calling',
        'qc_q_intro', 'qc_q12', 'qc_q11', 'qc_q16', 'qc_q14', 'qc_q28', 'qc_remark', 'qc_complete_date', 'qc_status',
        're_qc_teleform_user_id', 're_qc', 're_qc_assign_date', 're_qc_q_intro', 're_qc_q12', 're_qc_q11',
        're_qc_q16', 're_qc_q14', 're_qc_q28', 're_qc_remark', 're_qc_complete_date', 're_qc_status',
        'weight', 'non_weight', 'created_at', 'created_by', 'call_date', 'updated_by',
        'q10_other', 'response', 'q18', 'qc_rejection_level', 'status_new', 'final_submit_new'
      ]);

      Object.entries(data).forEach(([key, value]) => {
        // Skip id field
        if (key === 'id') return;
        
        // Skip undefined values (only update fields that are explicitly provided)
        if (value === undefined) return;

        // Normalize temporal inputs (e.g., UNIX timestamps)
        value = this.normalizeTemporalValue(key, value);
        
        // Skip fields that don't exist in the database schema
        if (!validColumns.has(key)) {
          skippedFields.push(key);
          logger.warn(`Skipping unknown column: ${key}`);
          return;
        }
        
        updateFields.push(`${key} = ?`);
        values.push(value);
      });

      if (skippedFields.length > 0) {
        logger.warn(`Skipped ${skippedFields.length} unknown columns in comprehensive update:`, { 
          interviewId: id, 
          skippedFields 
        });
      }

      if (updateFields.length === 0) {
        logger.warn(`No fields to update for interview ID: ${id}`);
        return this.findById(id);
      }

      // Add call_date timestamp
      // updateFields.push('call_date = NOW()');
      
      // Add ID to values for WHERE clause
      values.push(id);

      const updateQuery = `
        UPDATE ${this.TABLE_NAME}
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      await executeCatiQuery(updateQuery, values);

      logger.debug(`Successfully completed comprehensive update for interview ID: ${id}`);

      // Fetch and return updated record
      return this.findById(id);
    } catch (error) {
      logger.error(`Error in comprehensive update for interview ID: ${id}`, { error });
      throw error;
    }
  }

  /**
   * Get teleform user statistics by teleform_user_id
   * @param teleformUserId - Teleform user ID
   * @returns Statistics including total count, AC details, and call status counts
   */
  async getTeleformUserStatistics(teleformUserId: number): Promise<ICatiTeleformUserStatistics> {
    logger.debug(`Fetching teleform user statistics for user ID: ${teleformUserId}`);

    try {
      // Query for AC-wise breakdown with call status counts
      const acDetailsQuery = `
        SELECT 
          i.ac_code,
          ac.ac_name,
          COUNT(*) as total_assigned,
          SUM(CASE WHEN i.status > 0 THEN 1 ELSE 0 END) as call_attempted,
          SUM(CASE WHEN i.status = 0 THEN 1 ELSE 0 END) as call_pending
        FROM ${this.TABLE_NAME} i
        LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
        WHERE i.teleform_user_id = ?
        GROUP BY i.ac_code, ac.ac_name
        ORDER BY i.ac_code ASC
      `;

      // Query for overall totals
      const totalsQuery = `
        SELECT 
          COUNT(*) as total_assigned_count,
          SUM(CASE WHEN status > 0 THEN 1 ELSE 0 END) as total_call_attempted,
          SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as total_call_pending
        FROM ${this.TABLE_NAME}
        WHERE teleform_user_id = ?
      `;

      const [acDetails, totals] = await Promise.all([
        executeCatiQuery<any>(acDetailsQuery, [teleformUserId]),
        executeCatiQueryOne<any>(totalsQuery, [teleformUserId])
      ]);

      const result = {
        total_assigned_count: totals?.total_assigned_count || 0,
        ac_detail: acDetails.map((row: any) => ({
          ac_code: row.ac_code,
          ac_name: row.ac_name || `AC ${row.ac_code}`,
          call_attempted: parseInt(row.call_attempted) || 0,
          call_pending: parseInt(row.call_pending) || 0
        })),
        total_call_attempted: parseInt(totals?.total_call_attempted) || 0,
        total_call_pending: parseInt(totals?.total_call_pending) || 0
      };

      logger.debug(`Teleform user statistics retrieved successfully for user ID: ${teleformUserId}`, {
        total_assigned_count: result.total_assigned_count,
        ac_count: result.ac_detail.length
      });

      return result;
    } catch (error) {
      logger.error(`Error fetching teleform user statistics for user ID: ${teleformUserId}`, { error });
      throw error;
    }
  }

  /**
   * Get AC-wise interview audio by joining call reports where recordings JSON has at least one file
   * Joins call_reports.customer_number to cati_survey_calling_interview.phone and AC table for ac_name
   */
  async findAcWiseAudio(acCode?: number, date?: string, dateFrom?: string, dateTo?: string, limit: number = 100, offset: number = 0): Promise<Array<{ id: number; ac_code: number | null; ac_name: string | null; file: string; interview_date: string | null }>> {
    try {
      const conditions: string[] = [
        // ensure recordings is valid JSON array with at least one item having a file
        `JSON_VALID(cr.recordings)`,
        `JSON_TYPE(JSON_EXTRACT(cr.recordings, '$')) = 'ARRAY'`,
        `JSON_LENGTH(JSON_EXTRACT(cr.recordings, '$')) > 0`,
        `JSON_EXTRACT(cr.recordings, '$[0].file') IS NOT NULL`,
        // Dynamic talk_duration: >= '2025-11-07' use > 180, else use > 60
        `((i.call_date < '2025-11-07' AND cr.talk_duration > 180) OR (i.call_date >= '2025-11-07' AND cr.talk_duration > 60))`
      ];
      const params: any[] = [];

      if (acCode !== undefined) {
        conditions.push('i.ac_code = ?');
        params.push(acCode);
      }

      // Date filtering using call_reports.created_at
      if (date) {
        conditions.push('DATE(cr.created_at) = ?');
        params.push(date);
      } else if (dateFrom && dateTo) {
        conditions.push('DATE(cr.created_at) BETWEEN ? AND ?');
        params.push(dateFrom, dateTo);
      } else if (dateFrom) {
        conditions.push('DATE(cr.created_at) >= ?');
        params.push(dateFrom);
      } else if (dateTo) {
        conditions.push('DATE(cr.created_at) <= ?');
        params.push(dateTo);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const query = `
        SELECT 
          i.id,
          i.ac_code,
          ac.ac_name,
          JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, '$[0].file')) AS file,
          i.call_date AS interview_date
        FROM ${this.CALL_REPORTS_TABLE_NAME} cr
        INNER JOIN ${this.TABLE_NAME} i ON (
          cr.call_id = i.callid
        )
        LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
        ${whereClause}
        ORDER BY i.id DESC
        LIMIT ? OFFSET ?
      `;

      const rows = await executeCatiQuery<any>(query, [...params, limit, offset]);
      return rows.map((r: any) => ({ id: r.id, ac_code: r.ac_code, ac_name: r.ac_name || null, file: r.file, interview_date: r.interview_date || null }));
    } catch (error) {
      logger.error('Error fetching AC-wise audio', { error, acCode, limit });
      throw error;
    }
  }

  /**
   * Get total count of AC-wise interview audio records for pagination
   */
  async getAcWiseAudioCount(acCode?: number, date?: string, dateFrom?: string, dateTo?: string): Promise<number> {
    try {
      const conditions: string[] = [
        // ensure recordings is valid JSON array with at least one item having a file
        `JSON_VALID(cr.recordings)`,
        `JSON_TYPE(JSON_EXTRACT(cr.recordings, '$')) = 'ARRAY'`,
        `JSON_LENGTH(JSON_EXTRACT(cr.recordings, '$')) > 0`,
        `JSON_EXTRACT(cr.recordings, '$[0].file') IS NOT NULL`,
        // Dynamic talk_duration: >= '2025-11-07' use > 180, else use > 60
        `((i.call_date < '2025-11-07' AND cr.talk_duration > 180) OR (i.call_date >= '2025-11-07' AND cr.talk_duration > 60))`
      ];
      const params: any[] = [];

      if (acCode !== undefined) {
        conditions.push('i.ac_code = ?');
        params.push(acCode);
      }

      // Date filtering using call_reports.created_at
      if (date) {
        conditions.push('DATE(cr.created_at) = ?');
        params.push(date);
      } else if (dateFrom && dateTo) {
        conditions.push('DATE(cr.created_at) BETWEEN ? AND ?');
        params.push(dateFrom, dateTo);
      } else if (dateFrom) {
        conditions.push('DATE(cr.created_at) >= ?');
        params.push(dateFrom);
      } else if (dateTo) {
        conditions.push('DATE(cr.created_at) <= ?');
        params.push(dateTo);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const query = `
        SELECT COUNT(*) as total
        FROM ${this.CALL_REPORTS_TABLE_NAME} cr
        INNER JOIN ${this.TABLE_NAME} i ON (
          cr.call_id = i.callid
        )
        LEFT JOIN ${this.AC_TABLE_NAME} ac ON i.ac_code = ac.ac_code
        ${whereClause}
      `;

      const result = await executeCatiQuery<{ total: number }>(query, params);
      return result[0]?.total || 0;
    } catch (error) {
      logger.error('Error fetching AC-wise audio count', { error, acCode });
      throw error;
    }
  }

  /**
   * Get call details by joining teleform_user, cati_survey_calling_interview, and call_reports
   */
  async findCallDetails(
    teleformUserId?: number,
    acCode?: number,
    callReceived?: number,
    duration?: number,
    telecallingGroupId?: number,
    filter?: 'today' | 'week',
    date?: string,
    dateFrom?: string,
    dateTo?: string,
    limit: number = 100,
    offset: number = 0,
    isaudio?: string,
    groupId?: number | null
  ): Promise<Array<{
    id: number;
    caller_id: number;
    caller_name: string | null;
    phone: string;
    ac_code: number | null;
    call_time: string | null;
    call_received: number;
    ivr_duration: number | null;
    talk_duration: number | null;
    audio_file: string | null;
    status: number;
    form_duration: number | null;
    telecalling_group_id: number | null;
    telecalling_group_name: string | null;
  }>> {
    try {
      const conditions: string[] = [];
      const params: any[] = [];

      if (teleformUserId !== undefined) {
        conditions.push('i.teleform_user_id = ?');
        params.push(teleformUserId);
      }

      if (acCode !== undefined) {
        conditions.push('i.ac_code = ?');
        params.push(acCode);
      }

      if (telecallingGroupId !== undefined) {
        conditions.push('tu.telecalling_group_id = ?');
        params.push(telecallingGroupId);
      }

      if (callReceived !== undefined) {
        conditions.push('i.call_received = ?');
        params.push(callReceived);
      }

      // Apply group filtering when groupId is provided
      if (groupId !== undefined && groupId !== null) {
        conditions.push('tu.telecalling_group_id = ?');
        params.push(groupId);
      }

      // Date filtering logic - use call_date from cati_survey_calling_interview
      // call_date is a DATETIME column in the format "2025-10-06 10:38:48"
      
      if (date) {
        conditions.push('DATE(i.call_date_time) = ?');
        params.push(date);
      } else if (filter === 'today') {
        conditions.push('DATE(i.call_date_time) = CURDATE()');
      } else if (filter === 'week') {
        conditions.push('DATE(i.call_date_time) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)');
      } else if (dateFrom && dateTo) {
        // Use >= for start_date and <= for end_date to include all records on both dates
        conditions.push('DATE(i.call_date_time) >= ? AND DATE(i.call_date_time) <= ?');
        params.push(dateFrom, dateTo);
      } else if (dateFrom) {
        conditions.push('DATE(i.call_date_time) >= ?');
        params.push(dateFrom);
      } else if (dateTo) {
        conditions.push('DATE(i.call_date_time) <= ?');
        params.push(dateTo);
      }

      // Audio file check existing or not
      if (isaudio !== undefined) {
        if (isaudio === 'available') {
          conditions.push('JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, \'$[0].file\')) IS NOT NULL');
        } else if (isaudio === 'not_available') {
          conditions.push('JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, \'$[0].file\')) IS NULL');
        }
      }

      const additionalConditions = conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : '';

      const query = `
        SELECT 
          i.id,
          i.teleform_user_id AS caller_id,
          COALESCE(tu.name, CONCAT('User_', i.teleform_user_id)) AS caller_name,
          i.phone,
          i.ac_code,
          i.call_date_time,
          i.call_received,
          cr.ivr_duration,
          cr.talk_duration,
          i.status,
          i.form_duration_seconds AS form_duration,
          JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, '$[0].file')) AS audio_file,
          tu.telecalling_group_id,
          tg.telecalling_group_name
        FROM ${this.TABLE_NAME} i
        LEFT JOIN teleform_user tu ON i.teleform_user_id = tu.teleform_user_id
        LEFT JOIN telecalling_group tg ON tu.telecalling_group_id = tg.id
        LEFT JOIN ${this.CALL_REPORTS_TABLE_NAME} cr ON (
          cr.call_id = i.callid
        )
        WHERE i.status > 0
        ${additionalConditions}
        ORDER BY i.call_date_time DESC
        LIMIT ? OFFSET ?
      `;

      const rows = await executeCatiQuery<any>(query, [...params, limit, offset]);
      return rows.map((r: any) => ({
        id: r.id,
        caller_id: r.caller_id,
        caller_name: r.caller_name || null,
        phone: r.phone,
        ac_code: r.ac_code,
        call_time: r.call_date_time,
        call_received: r.call_received,
        ivr_duration: r.ivr_duration,
        talk_duration: r.talk_duration,
        audio_file: r.audio_file,
        status: r.status,
        form_duration: r.form_duration,
        telecalling_group_id: r.telecalling_group_id || null,
        telecalling_group_name: r.telecalling_group_name || null,
        isaudio: r.audio_file ? 'yes' : 'no'
      }));
    } catch (error) {
      logger.error('Error fetching call details', { error, teleformUserId, acCode, callReceived });
      throw error;
    }
  }

  /**
   * Get total count of call details for pagination
   */
  async getCallDetailsCount(
    teleformUserId?: number,
    acCode?: number,
    callReceived?: number,
    duration?: number,
    telecallingGroupId?: number,
    filter?: 'today' | 'week',
    date?: string,
    dateFrom?: string,
    dateTo?: string,
    isaudio?: string,
    groupId?: number | null
  ): Promise<number> {
    try {
      const conditions: string[] = [];
      const params: any[] = [];

      if (teleformUserId !== undefined) {
        conditions.push('i.teleform_user_id = ?');
        params.push(teleformUserId);
      }

      if (acCode !== undefined) {
        conditions.push('i.ac_code = ?');
        params.push(acCode);
      }

      if (telecallingGroupId !== undefined) {
        conditions.push('tu.telecalling_group_id = ?');
        params.push(telecallingGroupId);
      }

      if (callReceived !== undefined) {
        conditions.push('i.call_received = ?');
        params.push(callReceived);
      }

      // Apply group filtering when groupId is provided
      if (groupId !== undefined && groupId !== null) {
        conditions.push('tu.telecalling_group_id = ?');
        params.push(groupId);
      }

      // Date filtering logic - use call_date from cati_survey_calling_interview
      // call_date is a DATETIME column in the format "2025-10-06 10:38:48"
      
      if (date) {
        conditions.push('DATE(i.call_date_time) = ?');
        params.push(date);
      } else if (filter === 'today') {
        conditions.push('DATE(i.call_date_time) = CURDATE()');
      } else if (filter === 'week') {
        conditions.push('DATE(i.call_date_time) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)');
      } else if (dateFrom && dateTo) {
        // Use >= for start_date and <= for end_date to include all records on both dates
        conditions.push('DATE(i.call_date_time) >= ? AND DATE(i.call_date_time) <= ?');
        params.push(dateFrom, dateTo);
      } else if (dateFrom) {
        conditions.push('DATE(i.call_date_time) >= ?');
        params.push(dateFrom);
      } else if (dateTo) {
        conditions.push('DATE(i.call_date_time) <= ?');
        params.push(dateTo);
      }

      // Audio file filtering: check if the extracted audio file path is NULL or NOT NULL
      if (isaudio !== undefined) {
        if (isaudio === 'available') {
          conditions.push('JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, \'$[0].file\')) IS NOT NULL');
        } else if (isaudio === 'not_available') {
          conditions.push('JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, \'$[0].file\')) IS NULL');
        }
      }

      const additionalConditions = conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : '';

      const query = `
        SELECT COUNT(*) as total
        FROM ${this.TABLE_NAME} i
        LEFT JOIN teleform_user tu ON i.teleform_user_id = tu.teleform_user_id
        LEFT JOIN ${this.CALL_REPORTS_TABLE_NAME} cr ON (
          cr.call_id = i.callid
        )
        WHERE i.status > 0
        ${additionalConditions}
      `;

      const result = await executeCatiQuery<{ total: number }>(query, params);
      return result[0]?.total || 0;
    } catch (error) {
      logger.error('Error fetching call details count', { error, teleformUserId, acCode, callReceived, groupId });
      throw error;
    }
  }

  /**
   * Save form data to log table
   * @param request - Form log request data
   * @returns Created form log entry
   */
  async saveFormLog(request: ICatiSurveySaveFormLogRequest): Promise<ICatiSurveySaveFormLog> {
    // COMMENTED OUT: Stopped saving to cati_survey_save_form_log
    // logger.debug('Saving form data to log table', { 
    //   surveyId: request.survey_id, 
    //   userId: request.teleform_user_id,
    //   saveType: request.save_type 
    // });

    // try {
    //   const insertQuery = `
    //     INSERT INTO cati_survey_save_form_log (
    //       survey_id, 
    //       teleform_user_id, 
    //       form_data, 
    //       save_type
    //     ) VALUES (?, ?, ?, ?)
    //   `;

    //   const formDataJson = JSON.stringify(request.form_data);
      
    //   const result = await executeCatiQuery(insertQuery, [
    //     request.survey_id,
    //     request.teleform_user_id,
    //     formDataJson,
    //     request.save_type
    //   ]);

    //   // Fetch the created record
    //   const selectQuery = `
    //     SELECT 
    //       id,
    //       survey_id,
    //       teleform_user_id,
    //       form_data,
    //       save_type,
    //       created_at
    //     FROM cati_survey_save_form_log
    //     WHERE id = LAST_INSERT_ID()
    //   `;

    //   const createdRecord = await executeCatiQueryOne<ICatiSurveySaveFormLog>(
    //     selectQuery, 
    //     []
    //   );

    //   logger.debug('Form data saved to log table successfully', { 
    //     logId: createdRecord?.id,
    //     surveyId: request.survey_id 
    //   });

    //   return createdRecord!;
    // } catch (error) {
    //   logger.error('Error saving form data to log table', { 
    //     request, 
    //     error 
    //   });
    //   throw error;
    // }

    // Return a mock record since we're not saving anymore
    logger.debug('Form log skipped (saving to cati_survey_save_form_log is disabled)', { 
      surveyId: request.survey_id,
      saveType: request.save_type 
    });

    // Return a mock record to maintain interface compatibility
    return {
      id: 0,
      survey_id: request.survey_id,
      teleform_user_id: request.teleform_user_id,
      form_data: request.form_data,
      save_type: request.save_type,
      created_at: new Date()
    } as ICatiSurveySaveFormLog;
  }

  /**
   * Get form logs by survey ID
   * @param surveyId - Survey ID
   * @returns Array of form log entries
   */
  async getFormLogsBySurveyId(surveyId: number): Promise<ICatiSurveySaveFormLog[]> {
    logger.debug('Getting form logs by survey ID', { surveyId });

    try {
      const query = `
        SELECT 
          id,
          survey_id,
          teleform_user_id,
          form_data,
          save_type,
          created_at
        FROM cati_survey_save_form_log
        WHERE survey_id = ?
        ORDER BY created_at DESC
      `;

      const results = await executeCatiQuery<ICatiSurveySaveFormLog>(query, [surveyId]);

      logger.debug('Form logs retrieved successfully', { 
        surveyId, 
        count: results.length 
      });

      return results;
    } catch (error) {
      logger.error('Error getting form logs by survey ID', { surveyId, error });
      throw error;
    }
  }

  /**
   * Get form logs by user ID
   * @param userId - User ID
   * @param limit - Maximum number of records to return
   * @returns Array of form log entries
   */
  async getFormLogsByUserId(userId: number, limit: number = 50): Promise<ICatiSurveySaveFormLog[]> {
    logger.debug('Getting form logs by user ID', { userId, limit });

    try {
      const query = `
        SELECT 
          id,
          survey_id,
          teleform_user_id,
          form_data,
          save_type,
          created_at
        FROM cati_survey_save_form_log
        WHERE teleform_user_id = ?
        ORDER BY created_at DESC
        LIMIT ?
      `;

      const results = await executeCatiQuery<ICatiSurveySaveFormLog>(query, [userId, limit]);

      logger.debug('Form logs retrieved successfully', { 
        userId, 
        limit,
        count: results.length 
      });

      return results;
    } catch (error) {
      logger.error('Error getting form logs by user ID', { userId, limit, error });
      throw error;
    }
  }

  /**
   * Comprehensive QC log method for CATI survey calling interview
   * Saves QC form data to cati_survey_qc_log table
   * @param id - Interview ID
   * @param qcData - Complete QC form data to log
   * @param qcTeleformUserId - QC user ID
   * @param saveType - Save type (1=onChange/onClick auto-save, 2=Submit button click)
   * @returns Created QC log entry
   */
  async qclogcomprehensive(
    id: number,
    qcData: any,
    qcTeleformUserId: number,
    saveType: number
  ): Promise<ICatiSurveyQcLog> {
    logger.debug(`Comprehensive QC log for CATI survey calling interview ID: ${id}`, { 
      qcTeleformUserId, 
      saveType 
    });

    try {
      // Validate save_type (must be 1 or 2)
      if (saveType !== 1 && saveType !== 2) {
        throw new Error('save_type must be 1 (onChange/onClick auto-save) or 2 (Submit button click)');
      }

      // Check if interview exists
      const existingInterview = await this.findById(id);
      if (!existingInterview) {
        throw new Error(`Interview with ID ${id} not found`);
      }

      // Create QC log request
      const qcLogRequest: ICatiSurveyQcLogRequest = {
        survey_id: id,
        qc_teleform_user_id: qcTeleformUserId,
        qc_data: qcData,
        save_type: saveType
      };

      // Save to QC log table - COMMENTED OUT: Stopped saving to cati_survey_qc_log
      // const insertQuery = `
      //   INSERT INTO cati_survey_qc_log (
      //     survey_id, 
      //     qc_teleform_user_id, 
      //     qc_data, 
      //     save_type
      //   ) VALUES (?, ?, ?, ?)
      // `;

      // const qcDataJson = JSON.stringify(qcData);
      
      // await executeCatiQuery(insertQuery, [
      //   qcLogRequest.survey_id,
      //   qcLogRequest.qc_teleform_user_id,
      //   qcDataJson,
      //   qcLogRequest.save_type
      // ]);

      // Fetch the created record - COMMENTED OUT: Stopped saving to cati_survey_qc_log
      // const selectQuery = `
      //   SELECT 
      //     id,
      //     survey_id,
      //     qc_teleform_user_id,
      //     qc_data,
      //     save_type,
      //     created_at
      //   FROM cati_survey_qc_log
      //   WHERE id = LAST_INSERT_ID()
      // `;

      // const createdRecord = await executeCatiQueryOne<ICatiSurveyQcLog>(
      //   selectQuery, 
      //   []
      // );

      // logger.debug(`Successfully completed comprehensive QC log for interview ID: ${id}`, { 
      //   logId: createdRecord?.id,
      //   saveType 
      // });

      // return createdRecord!;

      // Return a mock record since we're not saving anymore
      logger.debug(`QC log skipped for interview ID: ${id} (saving to cati_survey_qc_log is disabled)`, { 
        saveType 
      });

      // Return a mock record to maintain interface compatibility
      return {
        id: 0,
        survey_id: id,
        qc_teleform_user_id: qcTeleformUserId,
        qc_data: qcData,
        save_type: saveType,
        created_at: new Date()
      } as ICatiSurveyQcLog;
    } catch (error) {
      logger.error(`Error in comprehensive QC log for interview ID: ${id}`, { error });
      throw error;
    }
  }

  /**
   * Get QC logs by survey ID
   * @param surveyId - Survey ID
   * @returns Array of QC log entries
   */
  async getQcLogsBySurveyId(surveyId: number): Promise<ICatiSurveyQcLog[]> {
    logger.debug('Getting QC logs by survey ID', { surveyId });

    try {
      const query = `
        SELECT 
          id,
          survey_id,
          qc_teleform_user_id,
          qc_data,
          save_type,
          created_at
        FROM cati_survey_qc_log
        WHERE survey_id = ?
        ORDER BY created_at DESC
      `;

      const results = await executeCatiQuery<ICatiSurveyQcLog>(query, [surveyId]);

      logger.debug('QC logs retrieved successfully', { 
        surveyId, 
        count: results.length 
      });

      return results;
    } catch (error) {
      logger.error('Error getting QC logs by survey ID', { surveyId, error });
      throw error;
    }
  }

  /**
   * Get QC logs by QC user ID
   * @param userId - QC user ID
   * @param limit - Maximum number of records to return
   * @returns Array of QC log entries
   */
  async getQcLogsByUserId(userId: number, limit: number = 50): Promise<ICatiSurveyQcLog[]> {
    logger.debug('Getting QC logs by user ID', { userId, limit });

    try {
      const query = `
        SELECT 
          id,
          survey_id,
          qc_teleform_user_id,
          qc_data,
          save_type,
          created_at
        FROM cati_survey_qc_log
        WHERE qc_teleform_user_id = ?
        ORDER BY created_at DESC
        LIMIT ?
      `;

      const results = await executeCatiQuery<ICatiSurveyQcLog>(query, [userId, limit]);

      logger.debug('QC logs retrieved successfully', { 
        userId, 
        limit,
        count: results.length 
      });

      return results;
    } catch (error) {
      logger.error('Error getting QC logs by user ID', { userId, limit, error });
      throw error;
    }
  }
}
