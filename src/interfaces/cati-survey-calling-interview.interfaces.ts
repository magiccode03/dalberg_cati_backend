/**
 * CATI Survey Calling Interview Interface
 * Represents the structure of survey calling interview data from CATI database
 */
export interface ICatiSurveyCallingInterview {
  /** Primary key */
  id: number;

  /** Survey data ID (legacy field, not in current schema) */
  survey_data_id?: number;

  /** Agency ID */
  agency_id: number | null;

  /** Supervisor ID */
  supervisor_id: number | null;

  /** Teleform user ID */
  teleform_user_id: number | null;

  /** Generate date */
  generate_date: Date | null;

  /** Track */
  track: number;

  /** Calling group */
  calling_group: number | null;

  /** Priority */
  priority: number;

  /** Status (0 = pending, 1 = completed, etc.) */
  status: number;

  /** AC Code */
  ac_code: number | null;

  /** Part number */
  part_no: number | null;

  /** Phone number */
  phone: string;

  /** Name */
  name: string | null;

  /** Q Name */
  q_name: string | null;

  /** Call attempt */
  call_attempt: number | null;

  /** Call received */
  call_received: number;

  /** Flag to indicate if web form data is set */
  web_form_set: number | null;

  /** Call date */
  call_date: Date | null;

  /** Call date and time (DATETIME) */
  call_date_time: Date | null;

  /** Call ID */
  callid: string | null;

  /** Call drop field */
  q_call_drop: number | null;

  /** Start time */
  starttime: number | null;

  /** End time */
  endtime: number | null;

  /** Survey complete date */
  survey_complete_date: Date | null;

  /** Q Call status */
  q_call_status: number | null;

  /** Q Consent */
  q_consent: number | null;

  /** Consent field */
  consent: number | null;

  /** Respondent fields */
  resp_age: number | null;
  resp_registered_voter: number | null;
  resp_gender: number | null;
  resp_name: string | null;

  /** Q Age */
  q_age: number | null;

  /** Q Locality */
  q_locality: number | null;

  /** Q Register voter */
  q_register_voter: number | null;

  /** Q Gender */
  q_gender: number | null;

  /** Survey questions q1_1 to q1_5 */
  q1_1: number | null;
  q1_2: number | null;
  q1_3: number | null;
  q1_4: number | null;
  q1_5: number | null;
  q1_44: number | null;
  q1_other: string | null;

  /** Q5 Independent and Other fields */
  q5_ind: string | null;
  q5_oth: string | null;

  /** Q6 Independent and Other fields */
  q6_ind: string | null;
  q6_oth: string | null;

  /** Q7 Independent and Other fields */
  q7_ind: string | null;
  q7_oth: string | null;

  /** Q8 Independent and Other fields */
  q8_ind: string | null;
  q8_oth: string | null;

  /** Q9 Independent and Other fields */
  q9_oth: string | null;

  /** Q10 Other fields */
  q10_oth: string | null;

  /** Q19 Other field */
  q19_oth: string | null;

  /** Q11 Other field */
  q11_oth: string | null;

  /** Q12 Other field */
  q12_oth: string | null;

  /** Q13 Other field */
  q13_oth: string | null;

  /** Q16 A and B fields */
  q16_a: number | null;
  q16_b: number | null;

  /** Additional question fields */
  q7: number | null;
  q8: number | null;
  q9: number | null;
  q16: number | null;

  /** Q17, Q18, Q19 fields */
  q17: number | null;
  q17_oth: string | null;
  q18: number | null;
  q19: number | null;

  /** Survey questions q2 to q15 */
  q2: number | null;
  q2_other: string | null;
  q3: number | null;
  q3_other: string | null;
  q4: number | null;
  q5: number | null;
  q6: number | null;
  q11: number | null;
  q11_other: string | null;
  q12: number | null;
  q12_other: string | null;
  q13: number | null;
  q13_other: string | null;
  q13_a: number | null;
  q13_a_other: string | null;
  q14: number | null;
  q14_other: string | null;
  q15: number | null;
  q15_other: string | null;

  /** Survey questions q7_3 to q7_13 */
  q7_3: number | null;
  q7_4: number | null;
  q7_5: number | null;
  q7_6: number | null;
  q7_7: number | null;
  q7_8: number | null;
  q7_10: number | null;
  q7_11: number | null;
  q7_12: number | null;
  q7_13: number | null;
  q7_44: number | null;
  q7_55: number | null;
  q7_99: number | null;
  q7_other: string | null;

  /** Survey questions q8_2 to q8_14 */
  q8_2: number | null;
  q8_3: number | null;
  q8_4: number | null;
  q8_5: number | null;
  q8_7: number | null;
  q8_9: number | null;
  q8_10: number | null;
  q8_11: number | null;
  q8_12: number | null;
  q8_13: number | null;
  q8_14: number | null;
  q8_44: number | null;
  q8_99: number | null;
  q8_other: string | null;

  /** Survey questions q9_1 to q9_99 */
  q9_1: number | null;
  q9_2: number | null;
  q9_3: number | null;
  q9_4: number | null;
  q9_5: number | null;
  q9_6: number | null;
  q9_7: number | null;
  q9_8: number | null;
  q9_9: number | null;
  q9_10: number | null;
  q9_11: number | null;
  q9_12: number | null;
  q9_13: number | null;
  q9_44: number | null;
  q9_99: number | null;
  q9_ind: string | null;
  q9_other: string | null;

  /** Survey questions q10_1 to q10_99 */
  q10_1: number | null;
  q10_2: number | null;
  q10_3: number | null;
  q10_4: number | null;
  q10_5: number | null;
  q10_6: number | null;
  q10_7: number | null;
  q10_8: number | null;
  q10_9: number | null;
  q10_10: number | null;
  q10_11: number | null;
  q10_12: number | null;
  q10_13: number | null;
  q10_14: number | null;
  q10_44: number | null;
  q10_99: number | null;
  q10_other: string | null;

  /** Additional questions q8a, q8b, q8c */
  q8a: number | null;
  q8b: number | null;
  q8c: number | null;

  /** Religion and social category questions */
  q_religion: number | null;
  q_religion_other: string | null;
  q_social_category: number | null;
  q_caste_jati: number | null;
  q_caste_jati_other: string | null;
  q_female_education: number | null;
  resp_education: number | null;
  q_occupation: number | null;
  q_future_contact: number | null;
  q_interview_status: number | null;

  /** Cloud API and calling request */
  cloud_api_id: number | null;
  calling_request_id: number | null;

  /** Phone validation */
  invalid_phone: number;
  invalid_phone_verify_by: number | null;
  invalid_phone_verify_date: Date | null;

  /** Rejection handling */
  reject_reason: number | null;
  reject_date: Date | null;

  /** Recomplete handling */
  recomplete: number | null;
  recomplete_date: Date | null;
  recomplete_by: number | null;
  pre_survey_calling_id: number | null;
  re_sent_for_calling: number | null;

  /** QC (Quality Control) fields */
  qc_teleform_user_id: number | null;
  qc: number | null;
  qc_assign_date: Date | null;
  qc_q_intro: number | null;
  qc_q2: number | null;
  qc_q3: number | null;
  qc_q4: number | null;
  qc_q5: number | null;
  qc_q6: number | null;
  qc_q7: number | null;
  qc_q8: number | null;
  qc_q11: number | null;
  qc_q12: number | null;
  qc_q14: number | null;
  qc_q16: number | null;
  qc_q28: number | null;
  qc_audio_status: number | null;
  qc_remark: number | null;
  qc_complete_date: Date | null;
  qc_status: number | null;
  qc_rejection_level: number | null;
  resp_caste_jati: number | null;
  resp_caste_jati_oth: string | null;
  qc_q9: string | null;

  /** Re-QC fields */
  re_qc_teleform_user_id: number | null;
  re_qc: number | null;
  re_qc_assign_date: Date | null;
  re_qc_q_intro: number | null;
  re_qc_q12: number | null;
  re_qc_q11: number | null;
  re_qc_q16: number | null;
  re_qc_q14: number | null;
  re_qc_q28: number | null;
  re_qc_remark: string | null;
  re_qc_complete_date: Date | null;
  re_qc_status: number | null;

  /** Weight and non-weight */
  weight: number | null;
  non_weight: number;

  /** Timestamps and user tracking */
  created_at: number | null;
  created_by: number | null;
  updated_at: number | null;
  updated_by: number | null;

  /** Additional fields for q30a series (1-4) */
  q30a_1_1: number | null;
  q30a_1_2: number | null;
  q30a_1_3: number | null;
  q30a_1_4: number | null;
  q30a_1_5: number | null;
  q30a_1_other: string | null;
  q30a_2_1: number | null;
  q30a_2_2: number | null;
  q30a_2_3: number | null;
  q30a_2_4: number | null;
  q30a_2_5: number | null;
  q30a_2_other: string | null;
  q30a_3_1: number | null;
  q30a_3_2: number | null;
  q30a_3_3: number | null;
  q30a_3_4: number | null;
  q30a_3_5: number | null;
  q30a_3_other: string | null;
  q30a_4_1: number | null;
  q30a_4_2: number | null;
  q30a_4_3: number | null;
  q30a_4_4: number | null;
  q30a_4_5: number | null;
  q30a_4_other: string | null;

  // Joined fields from survey_master_ac table
  zone_code_custom?: number | null;
  zone_name_custom?: string | null;
  zone_code?: number | null;
  zone_name?: string | null;
  district_code?: number | null;
  district_name?: string | null;
  pc_code?: number | null;
  pc_name?: string | null;
  ac_name?: string | null;
  mla_name?: string | null;
  electorate?: number | null;
  winner_2014?: string | null;
  tdp_2014?: number | null;
  bjp_2014?: number | null;
  ysrcp_2014?: number | null;
  inc_2014?: number | null;
  jsp_2014?: number | null;
  others_2014?: number | null;
  nota_2014?: number | null;
  total_count?: number | null;
  winner_2019_ae?: string | null;
  tdp_margin_2019_ae?: number | null;
  tdp_2019_ae?: number | null;
  ysrcp_2019_ae?: number | null;
  inc_2019_ae?: number | null;
  jsp_2019_ae?: number | null;
  bjp_2019_ae?: number | null;
      others_2019_ae?: number | null;
      nota_2019_ae?: number | null;
      calling_data?: number | null;
  total_data?: number | null;
  assigned_data?: number | null;
  pending_data?: number | null;
  complete_data?: number | null;
  call_status1?: number | null;
  call_status2?: number | null;
  call_status3?: number | null;
  call_status4?: number | null;
  data_maharastra1?: number | null;
  data_maharastra2?: number | null;
  reject_call?: number | null;
  incomplete_call?: number | null;
  success_interview?: number | null;
  success_interview_below_18?: number | null;
  data_in_file?: number | null;
  data_available?: number | null;
  date_of_election?: Date | null;
  last_date_of_cati?: Date | null;
  tdp_margin_weight?: number | null;
  tdp_margin_nonweight?: number | null;
  tdp_margin_weight_2019?: number | null;
  tdp_margin_nonweight_2019?: number | null;

  /** Audio file path from call_reports */
  audio_file?: string | null;

  /** IVR duration from call_reports */
  ivr_duration?: number | null;

  /** Talk duration from call_reports */
  talk_duration?: number | null;

  /** Generated audio URL */
  audio_url?: string | null;
  

  // data entry assign and update date fields
  data_entry_assign_date?: Date | null;
  data_entry_complete_date?: Date | null;
}

// Note: ICatiSurveyCallingInterviewWithAC interface removed - all AC fields now included in main ICatiSurveyCallingInterview interface

/**
 * CATI Survey Calling Interview Query Parameters Interface
 * For filtering and searching interview data
 */
export interface ICatiSurveyCallingInterviewFilters {
  /** Filter by teleform user ID */
  teleform_user_id?: number;

  /** Filter by status */
  status?: number;

  /** Filter by agency ID */
  agency_id?: number;

  /** Filter by supervisor ID */
  supervisor_id?: number;

  /** Filter by AC code */
  ac_code?: number;

  /** Filter by AC name (partial match) */
  ac_name?: string;

  /** Filter by district name (partial match) */
  district_name?: string;

  /** Filter by zone name (partial match) */
  zone_name?: string;

  /** Filter by phone number (partial match) */
  phone?: string;

  /** Filter by name (partial match) */
  name?: string;

  /** Filter by call attempt range */
  min_call_attempt?: number;
  max_call_attempt?: number;

  /** Filter by call received */
  call_received?: number;

  /** Filter by QC status */
  qc?: number;

  /** Filter by QC status */
  qc_status?: number;

  /** Filter by generate date range */
  generate_date_from?: Date;
  generate_date_to?: Date;

  /** Filter by call date range */
  call_date_from?: Date;
  call_date_to?: Date;

  /** Filter by survey complete date range */
  survey_complete_date_from?: Date;
  survey_complete_date_to?: Date;

  /** Filter by invalid phone status */
  invalid_phone?: number;

  /** Filter by reject reason */
  reject_reason?: number;

  /** Filter by recomplete status */
  recomplete?: number;
}

/**
 * CATI Survey Calling Interview Pagination Interface
 * For pagination parameters
 */
export interface ICatiSurveyCallingInterviewPagination {
  /** Page number */
  page: number;

  /** Number of items per page */
  limit: number;

  /** Offset for pagination */
  offset: number;

  /** Field to order by */
  orderBy?: string;

  /** Sort order (ASC or DESC) */
  sortBy?: 'ASC' | 'DESC';
}

/**
 * CATI Survey Calling Interview Response Interface
 * Standardized response format for API endpoints
 */
export interface ICatiSurveyCallingInterviewResponse {
  /** Success status */
  success: boolean;

  /** Data payload */
  data: ICatiSurveyCallingInterview | ICatiSurveyCallingInterview[];

  /** Message */
  message: string;

  /** Pagination details */
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * CATI Survey Calling Interview Teleform User Statistics Interface
 * For teleform user performance tracking
 */
export interface ICatiTeleformUserAcDetail {
  ac_code: number;
  ac_name: string;
  call_attempted: number;
  call_pending: number;
}

export interface ICatiTeleformUserStatistics {
  total_assigned_count: number;
  ac_detail: ICatiTeleformUserAcDetail[];
  total_call_attempted: number;
  total_call_pending: number;
}

/**
 * CATI Survey Calling Interview Summary Interface
 * For dashboard and summary views
 */
export interface ICatiSurveyCallingInterviewSummary {
  /** Total number of interviews */
  total_interviews: number;

  /** Interviews by status */
  interviews_by_status: {
    [key: string]: number;
  };

  /** Interviews by AC code */
  interviews_by_ac: {
    [key: string]: number;
  };

  /** Interviews by teleform user */
  interviews_by_teleform_user: {
    [key: string]: number;
  };

  /** Total call attempts */
  total_call_attempts: number;

  /** Average call attempts per interview */
  avg_call_attempts: number;

  /** Completed interviews */
  completed_interviews: number;

  /** Pending interviews */
  pending_interviews: number;

  /** Rejected interviews */
  rejected_interviews: number;

  /** QC pending interviews */
  qc_pending_interviews: number;

  /** QC completed interviews */
  qc_completed_interviews: number;
}
