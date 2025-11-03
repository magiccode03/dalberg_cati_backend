/**
 * Interview List API Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for Interview List functionality
 */

// Interview List Filters
export interface IInterviewListFilters {
  server_id?: string;
  interview_date?: string;
  ac_code?: number;
  interviewer_id?: string;
  qc_date?: string | string[];
  qc_id?: number;
  audio_qc_status?: number;
  audio1_status?: number;
  // qc_scenario_color?: string; // Column doesn't exist in MySQL
  status?: number;
  tele_qc_status?: number;
  gps_qc_status?: number;
  broadcast_status?: number;
  over_achievement?: number;
  ps_code?: string; // Can be integer string or compound format (AC_CODE_PS_CODE like "1_10")
  device_id?: string;
  collect_device_id?: string;
  // Pagination parameters
  page?: number; // Page number (default: 1)
  limit?: number; // Records per page (default: 50)
}

// Interview Record
export interface IInterviewRecord {
  server_id: string;
  server_date: string;
  interview_date: string;
  ac_code: number;
  ac_name: string;
  interviewer_id: string;
  respondent_name: string;
  gender: number;
  audio_qc_complete_date: string | null;
  audio_qc_status: number | null;
  audio_qc_id: number | null;
  audio1_status: number | null;
  audio1?: string | null;
  status: number;
  statusvalue: string;
  tele_qc_status: number | null;
  gps_qc_status: number | null;
  broadcast_status: number | null;
  over_achievement: number | null;
  ps_code: number | null;
  ps_name: string | null;
  device_id: string | null;
  collect_device_id: string | null;
  tele_qc_complete_date: string | null;
  tele_qc_id: number | null;
  qc_scenario: number | null;
  // qc_scenario_color: string | null; // Column doesn't exist in MySQL
}

// Pagination Information
// Sort Information
export interface ISort {
  defaultOrder: {
    server_id: string;
  };
}

// Pagination interface (same as interview-log)
export interface IPagination {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
}

// Interview List Response
export interface IInterviewListResponse {
  data: IInterviewRecord[];
  pagination: IPagination;
  sort: ISort;
}

// Interview List Service Interface
export interface IInterviewListService {
  getInterviewList(filters: IInterviewListFilters): Promise<IInterviewListResponse>;
}

// Interview List Repository Interface
export interface IInterviewListRepository {
  getInterviewList(filters: IInterviewListFilters): Promise<IInterviewListResponse>;
}
