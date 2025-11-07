/**
 * Interview Interfaces
 * Type definitions for Interview table operations
 */

export interface IInterviewFilters {
  status?: number;
  gps_qc_status?: number;
  audio_qc_status?: number;
  audio_qc_complete_date?: string;
  gps_qc_assigned_date?: string;
  gps_qc_complete_date?: string;
  audio_qc_assigned_date?: string;
  server_id?: number;
  ac_code?: number;
  qc_id?: number;
  ps_code?: string;
  polling_station_no?: number;
  gender?: number;
  instance?: number;
  master_polling_station?: number;
  master_ac?: number;
  columns?: string;
  limit?: number;
  page?: number;
  sort_by?: string;
  sort_order?: string;
}

export interface IInterviewItem {
  server_id: number;
  submission_token: string;
  server_time?: string;
  server_date?: string;
  user_id?: number;
  form_version?: string;
  app_id?: number;
  app_instance_id?: number;
  sample_type: number;
  form_id?: number;
  agency_id: number;
  interviewer_id?: string;
  supervisor_id?: string;
  interview_date?: string;
  device_id?: string;
  collect_device_id?: string;
  total_duration?: number;
  screen_duration?: number;
  imp_q_start?: number;
  imp_q_end?: number;
  total_duration_imp_q?: number;
  audio?: number;
  audio_duration: number;
  start_time?: string;
  end_time?: string;
  district_code?: number;
  region_code?: number;
  pc_code?: number;
  ac_code?: number;
  ps_code?: string;
  polling_station_no?: number;
  locality_type?: number;
  agree?: number;
  age?: number;
  age_group: number;
  register_constituency?: number;
  gender?: number;
  religion?: number;
  social_category?: number;
  caste?: number;
  education?: number;
  occupation?: number;
  respondent_name?: string;
  share_mobile_no?: number;
  mobile_no?: string;
  contact_future?: number;
  gps_lat?: number;
  gps_lng?: number;
  gps?: string;
  gps_accuracy?: number;
  photo_ps?: number;
  photo_selfie?: number;
  status?: number;
  status_client: number;
  show_to_client: number;
  client_audio_qc_id?: number;
  client_audio_qc_date?: string;
  status_reason_reject?: number;
  status_reason_onhold?: number;
  over_achievement: number;
  over_achievement_category?: number;
  timegap?: number;
  distance?: number;
  weight: number;
  nonweight: number;
  qc?: number;
  qc_id?: number;
  qc_agency_id: number;
  tele_qc: number;
  tele_qc_date?: string;
  tele_qc_call_status?: number;
  tele_qc_status: number;
  tele_qc_id?: number;
  web_form_id?: number;
  callid?: string;
  tele_qc_complete_date?: string;
  audio_qc: number;
  audio_qc_date?: string;
  audio_qc_status: number;
  audio_qc_id?: number;
  audio1_status: number;
  audio2_status: number;
  audio3_status: number;
  audio_qc_complete_date?: string;
  manual_qc: number;
  status_change?: number;
  manual_qc_asssign_date?: string;
  gps_qc: number;
  gps_qc_status: number;
  gps_qc_date?: string;
  gps_qc_id?: string;
  qc_rechek?: number;
  qc_recheck_tele?: number;
  qc_recheck_audio?: number;
  qc_rechek_assign_date?: string;
  qc_recheck_date?: string;
  qc_recheck_qc_id?: number;
  qc_recheck_audio_qc_id?: number;
  qc_recheck_tele_qc_id?: number;
  qc_recheck_tele_complete_date?: string;
  qc_recheck_audio_complete_date?: string;
  qc_recheck_status_before?: number;
  qc_recheck_status_after?: number;
  qc_recheck_status_tele?: number;
  qc_recheck_status_audio?: number;
  created_at?: number;
  updated_at?: number;
  audio_qc_rejection_level: number;
  audio_qc_assigned_date?: string;
  qc_audio_status: number;
  qc_q2: number;
  qc_q3: number;
  qc_q4: number;
  qc_q5: number;
  qc_q6: number;
  qc_q7: number;
  qc_q8: number;
  qc_q9?: string;
  gps_qc_assigned_date?: string;
  gps_qc_complete_date?: string;
  
  // Additional fields from joins
  instance_q5?: string;
  polling_station_name?: string;
  ac_name?: string;
  district_name?: string;
  zone_name?: string;
  pc_name?: string;
}

export interface IPagination {
  current_page: number;
  total_pages: number;
  total_count: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IInterviewResponse {
  data: IInterviewItem[];
  pagination: IPagination;
}

export interface IInterviewRepository {
  getInterviews(filters: IInterviewFilters): Promise<IInterviewResponse>;
}

export interface IInterviewService {
  getInterviews(filters: IInterviewFilters): Promise<IInterviewResponse>;
}
