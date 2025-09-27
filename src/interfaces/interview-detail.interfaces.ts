/**
 * Interview Detail Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Interview Detail system interfaces
 */

export interface IInterviewDetail {
  server_id: number;
  interview_date: string;
  ac_name: string;
  acnameandcode: string;
  ps_name: string;
  device_id: string;
  interviewer_id: string;
  audio_qc_status: number;
  status: number;
  gender: number;
  mobile_no?: string;
  gps?: string;
  gps_lat?: number;
  gps_lng?: number;
  audio1?: string;
  created_at?: string;
  updated_at?: string;
}

export interface IInterviewDetailSearch {
  server_id?: number;
  agency_id: number;
  interview_date?: string;
  ac_code?: number;
  ps_code?: string;
  interviewer_id?: string;
  device_id?: string;
  audio_qc_status?: number;
  status?: number;
  mobile_no?: string;
  color_key?: number;
  page?: number;
  limit?: number;
}

export interface IInterviewDetailFilter {
  ac_codes: Array<{ac_code: number, ac_name: string}>;
  ps_codes: Array<{ps_code: string, ps_name: string}>;
  interviewer_ids: string[];
  audio_qc_statuses: Array<{value: number, label: string}>;
  statuses: Array<{value: number, label: string}>;
  gender_options: Array<{value: number, label: string}>;
}

export interface IInterviewDetailList {
  interviews: IInterviewDetail[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IInterviewDetailRepository {
  getInterviewList(searchParams: IInterviewDetailSearch): Promise<IInterviewDetailList>;
  getInterviewById(server_id: number, agency_id: number): Promise<IInterviewDetail | null>;
  getInterviewFilters(agency_id: number, ac_code?: number): Promise<IInterviewDetailFilter>;
  getInterviewAudioFiles(server_id: number): Promise<{audio1?: string}>;
  getInterviewGPSData(server_id: number): Promise<{gps?: string, gps_lat?: number, gps_lng?: number, status?: number}>;
}

export interface IInterviewDetailService {
  getInterviewList(searchParams: IInterviewDetailSearch): Promise<IInterviewDetailList>;
  getInterviewById(server_id: number, agency_id: number): Promise<IInterviewDetail | null>;
  getInterviewFilters(agency_id: number, ac_code?: number): Promise<IInterviewDetailFilter>;
  getInterviewAudioFiles(server_id: number): Promise<{audio1?: string}>;
  getInterviewGPSData(server_id: number): Promise<{gps?: string, gps_lat?: number, gps_lng?: number, status?: number}>;
}
