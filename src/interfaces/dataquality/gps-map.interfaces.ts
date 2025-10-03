/**
 * GPS Map API Interfaces
 * Provides interfaces for GPS mapping functionality and interview visualization
 */

// Interview status constants matching the PHP implementation
export const INTERVIEW_STATUS = {
  DUMMY: -1,
  INVALID: 0,
  VALID: 10,
  REJECT: 20,
  RECEIVED: 30,
  UNDER_QC: 40,
  GPS_PASS: 50,
  QC_COMPLETED: 60,
  UNDER_REQC: 70,
  REQC_COMPLETED: 80,
  REMOVE_FROM_QC: 90
} as const;

// Status labels for human-readable display
export const STATUS_LABELS = {
  [INTERVIEW_STATUS.DUMMY]: 'Dummy',
  [INTERVIEW_STATUS.INVALID]: 'Terminated',
  [INTERVIEW_STATUS.VALID]: 'Valid',
  [INTERVIEW_STATUS.REJECT]: 'Rejected',
  [INTERVIEW_STATUS.RECEIVED]: 'GPS Check Pending',
  [INTERVIEW_STATUS.UNDER_QC]: 'Under QC',
  [INTERVIEW_STATUS.GPS_PASS]: 'GPS Check Passed',
  [INTERVIEW_STATUS.QC_COMPLETED]: 'QC Completed',
  [INTERVIEW_STATUS.UNDER_REQC]: 'Under RE-QC',
  [INTERVIEW_STATUS.REQC_COMPLETED]: 'RE-QC Completed',
  [INTERVIEW_STATUS.REMOVE_FROM_QC]: 'Remove From QC'
} as const;

// Marker colors for map display
export const MARKER_COLORS = {
  GREEN: 'green',
  RED: 'red',
  YELLOW: 'yellow',
  ORANGE: 'orange',
  BLUE: 'blue',
  PINK: 'pink'
} as const;

// GPS Map interview data structure
export interface GpsMapInterview {
  server_id: number;
  gps: string; // Format: "lat,lng"
  status: number;
  app_instance_id: string;
  start_time: string;
  status_label: string;
  marker_color: string;
  sample_type?: number; // 1: Sample, 2: Booster
}

// Interview detail data structure
export interface InterviewDetail {
  server_id: number;
  interviewer_id: string;
  user_id: number;
  interview_date: string;
  ac_code: number;
  ac_name: string;
  district_name: string;
  ps_code: string;
  polling_station_name: string;
  status: number;
  status_value: string;
  gps: string;
  google_maps_url: string;
  start_time?: string;
  end_time?: string;
  duration?: number;
  device_id?: string;
  collect_device_id?: string;
  over_achievement?: number;
  photo_ps?: number;
  photo_selfie?: number;
}

// GPS Map search parameters
export interface GpsMapQueryParams {
  interview_date?: string;
  ac_code?: number;
  ps_code?: string;
  user_id?: number;
  interviewer_id?: string;
  status?: number;
  status_reason_reject?: number;
  server_id?: number;
  server_date?: string;
  collect_device_id?: string;
  device_id?: string;
  over_achievement?: number;
  photo_ps?: number;
  photo_selfie?: number;
  agency_id?: number;
  limit?: number;
  offset?: number;
}

// GPS Map response structure
export interface GpsMapResponse {
  interviews: GpsMapInterview[];
  total_count: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

// Interview detail response structure
export interface InterviewDetailResponse {
  interview: InterviewDetail;
}

// Database interview record structure
export interface InterviewRecord {
  server_id: number;
  gps: string;
  status: number;
  app_instance_id: string;
  start_time: string;
  interviewer_id: string;
  user_id: number;
  interview_date: string;
  ac_code: number;
  ps_code: string;
  device_id: string;
  collect_device_id: string;
  over_achievement: number;
  photo_ps: number;
  photo_selfie: number;
  status_reason_reject: number;
  server_date: string;
  agency_id: number;
  sample_type?: number;
}

// Database interview detail record with joins
export interface InterviewDetailRecord extends InterviewRecord {
  ac_name: string;
  district_name: string;
  polling_station_name: string;
  polling_station_no: string;
  end_time?: string;
}

// Master AC record structure
export interface MasterAcRecord {
  ac_code: number;
  ac_name: string;
  district: string;
  district_code: number;
}

// Master Polling Station record structure
export interface MasterPollingStationRecord {
  ac_code: number;
  polling_station_no: string;
  polling_station_name: string;
  gps: string;
}

// GPS Map search filters
export interface GpsMapFilters {
  exact_match: {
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
    ps_code?: string;
  };
  like_match: {
    interview_date?: string;
    server_date?: string;
    collect_device_id?: string;
    device_id?: string;
  };
}

// Repository response structure
export interface GpsMapRepositoryResponse<T> {
  data: T[];
  total_count: number;
  limit: number;
  offset: number;
}

// Service response types
export type GpsMapServiceResponse = GpsMapResponse;
export type InterviewDetailServiceResponse = InterviewDetailResponse;

// Error response interface
export interface GpsMapErrorResponse {
  success: false;
  message: string;
  error_code?: string;
  details?: any;
}

// Success response wrapper
export interface GpsMapSuccessResponse<T = any> {
  success: true;
  data: T;
  message: string;
  timestamp: string;
}

// Union type for all possible responses
export type GpsMapAPIResponse<T = any> = GpsMapSuccessResponse<T> | GpsMapErrorResponse;

// Map configuration interface
export interface MapConfig {
  center: {
    lat: number;
    lng: number;
  };
  zoom: number;
  map_type: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
  marker_cluster: boolean;
  max_markers: number;
}

// Marker configuration interface
export interface MarkerConfig {
  size: 'small' | 'medium' | 'large';
  animation: 'none' | 'bounce' | 'drop';
  draggable: boolean;
  clickable: boolean;
}

// Info window configuration interface
export interface InfoWindowConfig {
  max_width: number;
  pixel_offset: {
    width: number;
    height: number;
  };
  close_box_url: string;
  disable_auto_pan: boolean;
}

// Export utility types
export interface GpsMapExportParams extends GpsMapQueryParams {
  format?: 'csv' | 'excel' | 'json';
  include_details?: boolean;
}

// Map legend item interface
export interface MapLegendItem {
  color: string;
  label: string;
  description: string;
  count?: number;
}

// Map legend interface
export interface MapLegend {
  title: string;
  items: MapLegendItem[];
  total_interviews: number;
  total_polling_stations: number;
}
