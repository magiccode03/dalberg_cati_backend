/**
 * GPS Map Interfaces
 * Complete interface definitions for GPS Map system
 */

export interface IGPSMapData {
  server_id: number;
  gps: string;
  gps_lat?: number;
  gps_lng?: number;
  status: number;
  app_instance_id: string;
  start_time: string;
  interviewer_id: string;
  interview_date: string;
  ac_code: number;
  ps_code: number;
  sample_type?: number;
  ac_name?: string;
  district_name?: string;
  polling_station_name?: string;
}

export interface IGPSSearch {
  server_id?: number;
  agency_id?: number;
  over_achievement?: number;
  ac_code?: number;
  status?: number;
  status_reason_reject?: number;
  photo_ps?: number;
  photo_selfie?: number;
  interviewer_id?: string;
  user_id?: number;
  ps_code?: number;
  interview_date?: string;
  server_date?: string;
  collect_device_id?: string;
  device_id?: string;
  page?: number;
  limit?: number;
}

export interface IGPSSearchFilters {
  interview_dates: string[];
  ac_codes: Array<{ac_code: number, ac_name: string}>;
  ps_codes: Array<{ps_code: number, polling_station_name: string}>;
  interviewer_ids: string[];
  statuses: Array<{status: number, status_name: string}>;
  server_ids: number[];
}

export interface IGPSSearchList {
  gps_data: IGPSMapData[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IPollingStationGPS {
  polling_station_no: number;
  polling_station_name: string;
  gps_lat: number;
  gps_lng: number;
  ac_code: number;
  ac_name: string;
}

export interface IInterviewDetail {
  server_id: number;
  gps: string;
  status: number;
  start_time: string;
  interviewer_id: string;
  interview_date: string;
  ac_code: number;
  ps_code: number;
  sample_type?: number;
  ac_name?: string;
  district_name?: string;
  polling_station_name?: string;
}

export interface IGPSSearchRepository {
  getGPSMapData(searchParams: IGPSSearch): Promise<IGPSSearchList>;
  getGPSSearchFilters(): Promise<IGPSSearchFilters>;
  getPollingStationGPS(ac_code: number, ps_code: number): Promise<IPollingStationGPS | null>;
  getInterviewDetail(server_id: number): Promise<IInterviewDetail | null>;
}

export interface IGPSSearchService {
  getGPSMapData(searchParams: IGPSSearch): Promise<IGPSSearchList>;
  getGPSSearchFilters(): Promise<IGPSSearchFilters>;
  getPollingStationGPS(ac_code: number, ps_code: number): Promise<IPollingStationGPS | null>;
  getInterviewDetail(server_id: number): Promise<IInterviewDetail | null>;
}
