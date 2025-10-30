/**
 * Instance data interface - represents all columns from instance table
 */
export interface IInstanceData {
  serial_no?: number | null;
  DeviceId?: string | null;
  StartTime?: string | null;
  EndTime?: string | null;
  form_name?: string | null;
  gp_sec1?: string | null;
  spd_sec1_iden?: string | null;
  gp_sec_a?: string | null;
  spd_sec_a_iden?: string | null;
  ac_code?: string | null;
  ac_name?: string | null;
  pc_name?: string | null;
  pc_code?: string | null;
  district_name?: string | null;
  district_code?: string | null;
  region_name?: string | null;
  region_code?: string | null;
  mla_name?: string | null;
  mp_name?: string | null;
  bye_poll?: string | null;
  gps_boundary?: string | null;
  survey_date?: string | null;
  day_no?: string | null;
  week_no?: string | null;
  ac_code_week_no?: string | null;
  user_name?: string | null;
  work_week?: string | null;
  lot_no?: string | null;
  ps_name?: string | null;
  spd_ps_data?: string | null;
  rt_polling_station_no?: string | null;
  rt_polling_station_english?: string | null;
  rt_gps_coordinates?: string | null;
  rt_booster?: string | null;
  sample_type?: string | null;
  locality?: string | null;
  spd_distance?: string | null;
  distance?: string | null;
  locality_original?: string | null;
  spd_int_name?: string | null;
  int_name?: string | null;
  int_id?: number | null;
  int_no?: number | null;
  spd_sup_name?: string | null;
  sup_name?: string | null;
  sup_id?: number | null;
  gp_sec2?: string | null;
  consent_info?: string | null;
  consent?: string | null;
  gp_sec3?: string | null;
  resp_age?: string | null;
  resp_registered_voter?: string | null;
  resp_gender?: string | null;
  q4_1?: number | null;
  q4_2?: number | null;
  q4_3?: number | null;
  q4_4?: number | null;
  q4_5?: number | null;
  q4_44?: number | null;
  q4_oth?: string | null;
  end_gp_consent?: string | null;
  gp_sec4?: string | null;
  q5?: string | null;
  q5_oth?: string | null;
  q5_ind?: string | null;
  q6?: string | null;
  q6_oth?: string | null;
  q6_ind?: string | null;
  q7?: string | null;
  q7_oth?: string | null;
  q7_ind?: string | null;
  q8?: string | null;
  q8_oth?: string | null;
  q8_ind?: string | null;
  q9?: string | null;
  q9_oth?: string | null;
  q9_ind?: string | null;
  q10_1?: number | null;
  q10_2?: number | null;
  q10_3?: number | null;
  q10_4?: number | null;
  q10_5?: number | null;
  q10_44?: number | null;
  q10_99?: number | null;
  q10_oth?: string | null;
  q11_1?: number | null;
  q11_2?: number | null;
  q11_3?: number | null;
  q11_4?: number | null;
  q11_5?: number | null;
  q11_6?: number | null;
  q11_7?: number | null;
  q11_8?: number | null;
  q11_9?: number | null;
  q11_11?: number | null;
  q11_13?: number | null;
  q11_14?: number | null;
  q11_15?: number | null;
  q11_44?: number | null;
  q11_99?: number | null;
  q11_oth?: string | null;
  q12_1?: number | null;
  q12_2?: number | null;
  q12_3?: number | null;
  q12_5?: number | null;
  q12_6?: number | null;
  q12_7?: number | null;
  q12_8?: number | null;
  q12_9?: number | null;
  q12_11?: number | null;
  q12_12?: number | null;
  q12_14?: number | null;
  q12_44?: number | null;
  q12_99?: number | null;
  q12_oth?: string | null;
  q13_2?: number | null;
  q13_3?: number | null;
  q13_4?: number | null;
  q13_5?: number | null;
  q13_6?: number | null;
  q13_7?: number | null;
  q13_8?: number | null;
  q13_9?: number | null;
  q13_10?: number | null;
  q13_11?: number | null;
  q13_12?: number | null;
  q13_13?: number | null;
  q13_44?: number | null;
  q13_oth?: string | null;
  gp_sec5?: string | null;
  q14?: string | null;
  q15?: string | null;
  spd_q16?: string | null;
  q16?: string | null;
  q16_a?: string | null;
  q16_b?: string | null;
  q17?: string | null;
  q17_oth?: string | null;
  q18?: string | null;
  q19?: string | null;
  q19_oth?: string | null;
  gp_sec6?: string | null;
  resp_religion?: string | null;
  resp_religion_oth?: string | null;
  resp_social_cat?: string | null;
  resp_caste_jati?: string | null;
  resp_caste_jati_oth?: string | null;
  resp_female_edu?: string | null;
  resp_male_edu?: string | null;
  resp_occupation?: string | null;
  resp_name?: string | null;
  resp_mobile?: string | null;
  resp_mobile_no?: string | null;
  thanks_future?: string | null;
  end_gp_sec_a?: string | null;
  user_id?: number | null;
  form_id?: number | null;
  form_version?: number | null;
  server_id: number;
  server_time?: string | null;
  app_version?: number | null;
  app_id?: number | null;
  app_sno?: number | null;
  open_count?: string | null;
  duration?: string | null;
  duration_mins?: string | null;
  gps?: string | null;
  meta?: string | null;
  gps_lat?: number | null;
  gps_lng?: number | null;
  gps_accuracy?: number | null;
  audit?: string | null;
  audio1?: string | null;
  audio1_duration?: string | null;
  instance_status?: number | null;
  survey_day?: number | null;
}

/**
 * Instance response interface
 */
export interface IInstanceResponse {
  success: boolean;
  data: IInstanceData | null;
  message: string;
}

/**
 * Instance repository interface
 */
export interface IInstanceRepository {
  getInstanceByServerId(serverId: number): Promise<IInstanceData | null>;
  updateInstanceByServerId(serverId: number, data: Partial<IInstanceData>): Promise<IInstanceData | null>;
}

/**
 * Instance service interface
 */
export interface IInstanceService {
  getInstanceByServerId(serverId: number): Promise<IInstanceResponse>;
  updateInstanceByServerId(serverId: number, data: Partial<IInstanceData>): Promise<IInstanceResponse>;
}

