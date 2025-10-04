/**
 * Interview Audio Interfaces
 * Type definitions for the Interview Audio module
 */

/**
 * Interview Audio Record Interface
 * Represents a single interview audio record
 */
export interface InterviewAudioRecord {
  server_token: string;
  ac_code: number;
  ac_name: string;
  interview_date: string;
  interview_audio: string | null;
  server_id?: number;
  status?: number;
  audio_qc?: number;
  audio_qc_status?: number;
  audio1?: string;
  audio2?: string;
  audio3?: string;
  audio1_status?: number;
  audio2_status?: number;
  audio3_status?: number;
}

/**
 * Interview Audio Search Parameters Interface
 * Parameters for filtering interview audio records
 */
export interface InterviewAudioSearchParams {
  server_id?: number;
  agency_id?: number;
  ac_code?: number;
  status?: number;
  audio_qc?: number;
  audio_qc_status?: number;
  interview_date?: string;
  server_date?: string;
  device_id?: string;
  submission_token?: string;
  page?: number;
  limit?: number;
}

/**
 * Interview Audio Response Interface
 * Complete response structure for the interview audio API
 */
export interface InterviewAudioResponse {
  success: boolean;
  data: InterviewAudioRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  filters: {
    ac_codes: Array<{ ac_code: number; ac_name: string }>;
    interview_dates: string[];
  };
  message: string;
  timestamp: string;
}

/**
 * Interview Audio Details Interface
 * Detailed information for a specific interview audio
 */
export interface InterviewAudioDetails {
  server_token: string;
  server_id: number;
  ac_code: number;
  ac_name: string;
  interview_date: string;
  status: number;
  audio_qc: number;
  audio_qc_status: number;
  audio1?: string;
  audio1_duration?: string;
  audio_files: {
    audio1?: {
      filename: string;
      duration?: string;
      status: number;
      url: string;
    };
  };
  instance_data?: {
    audio1?: string;
    audio1_duration?: string;
  };
}

/**
 * Interview Audio Statistics Interface
 * Statistics for the interview audio module
 */
export interface InterviewAudioStatistics {
  total_interviews: number;
  audio_qc_pending: number;
  audio_qc_failed: number;
  audio_qc_passed: number;
  total_audio_files: number;
  failed_audio_files: number;
  completion_percentage: number;
}

/**
 * Audio File Interface
 * Represents an audio file with metadata
 */
export interface AudioFile {
  filename: string;
  duration?: string;
  status: number;
  url: string;
  size?: number;
  format?: string;
}

/**
 * Interview Audio Filter Options Interface
 * Available filter options for the interview audio module
 */
export interface InterviewAudioFilterOptions {
  ac_codes: Array<{ ac_code: number; ac_name: string }>;
  interview_dates: string[];
  audio_qc_statuses: Array<{ value: number; label: string }>;
  agencies: Array<{ agency_id: number; agency_name: string }>;
}

/**
 * Interview Audio Summary Interface
 * Summary information for dashboard
 */
export interface InterviewAudioSummary {
  total_interviews: number;
  audio_qc_failed: number;
  audio_qc_passed: number;
  audio_qc_pending: number;
  completion_percentage: number;
  last_updated: string;
  quality_metrics: {
    total_audio_files: number;
    failed_audio_files: number;
    success_rate: number;
  };
}

/**
 * Interview Audio Export Interface
 * Data structure for CSV/Excel export
 */
export interface InterviewAudioExport {
  headers: string[];
  data: Array<{
    'Serial No': number;
    'Server Token': string;
    'AC Code': number;
    'AC Name': string;
    'Interview Date': string;
    'Audio QC Status': string;
    'Audio Files': string;
  }>;
  totals: {
    'Total Interviews': number;
    'Audio QC Failed': number;
    'Audio QC Passed': number;
    'Audio QC Pending': number;
  };
}
