/**
 * GPS QC API Interfaces
 * Interface definitions for GPS Quality Control API endpoints
 */

export interface IGpsQcFilters {
  user_id?: number | number[];
  interview_date?: string | string[];
  device_id?: string;
  page?: number;
  limit?: number;
}

export interface IGpsQcRecord {
  ac_code: number;
  user_id: number;
  interview_date: string;
  device_id: string;
  interviewer_id: string;
  total_interview: number;
}

export interface IGpsQcResponse {
  dataProvider: {
    models: IGpsQcRecord[];
    pagination: {
      total_count: number;
      page_count: number;
      current_page: number;
      per_page: number;
    };
    sort: {
      field: string;
      direction: 'ASC' | 'DESC';
    };
  };
  model: {
    user_id: number | null;
    interview_date: string | null;
    device_id: string | null;
  };
}

export interface IGpsQcPageFilters {
  ac_code?: number;
  user_id?: number;
  interview_date?: string;
  device_id?: string;
  ps_code?: number;
  status?: number;
}

export interface IGpsMapData {
  server_id: number;
  gps: string;
  status: number;
  app_instance_id: number;
  start_time: string;
}

export interface IPollingStationData {
  ps_code: number;
  accode: number;
  total_interview: number;
  polling_station_name: string | null;
  polling_station_lat: string | null;
  polling_station_lng: string | null;
  ac_name: string | null;
  ps_photos: number;
}

export interface IEnumeratorProgress {
  user_id: number;
  interview_date: string;
  device_id: string;
  total_interview: number;
  gps_qc: number;
  gpsqcstatus: string;
}

export interface IGpsQcPageResponse {
  gps_all: IGpsMapData[];
  searchModel: IGpsQcPageFilters;
  total_interview: number;
  enumeratorprogress: IEnumeratorProgress | null;
  pscodes: IPollingStationData[];
}

export interface IInterviewDetail {
  server_id: number;
  interviewer_id: string;
  interview_date: string;
  ac_code: number;
  ac_name: string | null;
  district_name: string | null;
  ps_code: number;
  polling_station_name: string | null;
  status: number;
  status_reason_rejected: number | null;
  gps: string;
  gps_lat: number | null;
  gps_lng: number | null;
  qc_id: number | null;
}

export interface IRejectInterviewParams {
  ac_code: number;
  user_id: number;
  interview_date: string;
  device_id: string;
  ps_code?: number;
}

