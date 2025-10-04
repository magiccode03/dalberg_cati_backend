/**
 * Internal Dashboard Interfaces
 * Interfaces for the Internal Dashboard module in the Bihar Poll 202504 survey system
 */

/**
 * Internal Dashboard Record Interface
 * Represents a single AC record in the internal dashboard
 */
export interface InternalDashboardRecord {
  ac_code: number;
  ac_name: string;
  target_sample: number;
  valid_client: number;
  valid_pmt: number;
  difference: number;
  color_code?: string;
}

/**
 * Internal Dashboard Totals Interface
 * Represents the total statistics for the dashboard
 */
export interface InternalDashboardTotals {
  target_sample: number;
  valid_client: number;
  valid_pmt: number;
  difference: number;
  completion_percentage: number;
  data_sync_status: 'good' | 'warning' | 'critical';
}

/**
 * Internal Dashboard Response Interface
 * Complete response structure for the internal dashboard API
 */
export interface InternalDashboardResponse {
  success: boolean;
  data: InternalDashboardRecord[];
  pagination?: {
    total: number;
    page: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
  };
  totals: InternalDashboardTotals;
  message: string;
  timestamp: string;
  requestId?: string;
}

/**
 * Internal Dashboard Filters Interface
 * Optional filters for the dashboard data
 */
export interface InternalDashboardFilters {
  ac_code?: number;
  ac_name?: string;
  district_code?: number;
  district_name?: string;
  pc_code?: number;
  pc_name?: string;
  agency_id?: number;
  date_from?: string;
  date_to?: string;
}

/**
 * Internal Dashboard Statistics Interface
 * Key statistics for the dashboard cards
 */
export interface InternalDashboardStatistics {
  total_client_data: number;
  total_pmt_data: number;
  formatted_client_data: string;
  formatted_pmt_data: string;
  total_acs: number;
  completed_acs: number;
  in_progress_acs: number;
  yet_to_begin_acs: number;
  completion_percentage: number;
  data_sync_accuracy: number;
}

/**
 * Color Coding Interface
 * Defines color coding rules for difference values
 */
export interface ColorCodingRule {
  condition: string;
  color: string;
  description: string;
  min_value?: number;
  max_value?: number;
}

/**
 * Internal Dashboard Service Interface
 * Service methods for internal dashboard operations
 */
export interface IInternalDashboardService {
  getDashboardData(filters?: InternalDashboardFilters): Promise<InternalDashboardResponse>;
  getStatistics(): Promise<InternalDashboardStatistics>;
  getACDetails(acCode: number): Promise<InternalDashboardRecord | null>;
  getColorCodingRules(): ColorCodingRule[];
}

/**
 * Internal Dashboard Repository Interface
 * Repository methods for database operations
 */
export interface IInternalDashboardRepository {
  getMasterACData(filters?: InternalDashboardFilters): Promise<any[]>;
  getClientDataCount(acCode: number, dateFilter?: string): Promise<number>;
  getPMTDataCount(acCode: number, dateFilter?: string): Promise<number>;
  getTargetSample(acCode: number): Promise<number>;
  getTotalStatistics(): Promise<InternalDashboardTotals>;
  getACStatistics(acCode: number): Promise<{
    target_sample: number;
    valid_client: number;
    valid_pmt: number;
    difference: number;
  }>;
}

/**
 * Database Query Result Interface
 * Generic interface for database query results
 */
export interface DatabaseQueryResult<T = any> {
  data: T[];
  total: number;
  success: boolean;
  error?: string;
}

/**
 * AC Master Data Interface
 * Interface for master AC data from database
 */
export interface ACMasterData {
  ac_code: number;
  ac_name: string;
  pc_code: number;
  pc_name: string;
  district_code: number;
  district_name: string;
  total_electorate: number;
  male: number;
  female: number;
  others: number;
  rural: number;
  urban: number;
  sc: number;
  st: number;
  general: number;
  obc: number;
  hindu: number;
  muslim: number;
  christian: number;
  sikh: number;
  buddhist: number;
  jain: number;
  religion_others: number;
  religion_not_stated: number;
  age_18_24: number;
  age_25_34: number;
  age_35_50: number;
  age_50_above: number;
}

/**
 * Interview Data Interface
 * Interface for interview data from database
 */
export interface InterviewData {
  server_id: number;
  ac_code: number;
  status: number;
  interview_date: string;
  agency_id: number;
  interviewer_id?: string;
  device_id?: string;
  gps_latitude?: number;
  gps_longitude?: number;
  audio_qc?: number;
  tele_qc?: number;
  gps_qc?: number;
}

/**
 * Instance Data Interface (Client Portal)
 * Interface for client portal data
 */
export interface InstanceData {
  server_id: number;
  ac_code: string;
  ac_name: string;
  pc_code: string;
  pc_name: string;
  district_code: string;
  district_name: string;
  zone_code: string;
  zone_name: string;
  state_name: string;
  status: number;
  serial_no: number;
  StartTime: string;
  EndTime: string;
  locality: number;
  resp_caste_jati: number;
  consent: number;
  reg_voter: number;
  resp_age: number;
  resp_gender: number;
}

/**
 * Polling Station Data Interface
 * Interface for polling station data
 */
export interface PollingStationData {
  ps_code: number;
  ps_name: string;
  ac_code: number;
  ac_name: string;
  district_code: number;
  district_name: string;
  pc_code: number;
  pc_name: string;
  zone_code: number;
  zone_name: string;
  total_electorate: number;
  male: number;
  female: number;
  others: number;
  rural: number;
  urban: number;
  sc: number;
  st: number;
  general: number;
  obc: number;
}

/**
 * Dashboard Summary Interface
 * High-level summary for dashboard cards
 */
export interface DashboardSummary {
  total_target_sample: number;
  total_valid_client: number;
  total_valid_pmt: number;
  total_difference: number;
  completion_percentage: number;
  data_sync_status: 'good' | 'warning' | 'critical';
  last_updated: string;
  quality_metrics: DataQualityMetrics;
}

/**
 * AC Progress Status Interface
 * Status tracking for individual ACs
 */
export interface ACProgressStatus {
  ac_code: number;
  ac_name: string;
  status: 'completed' | 'in_progress' | 'yet_to_begin';
  completion_percentage: number;
  target_sample: number;
  achieved_sample: number;
  remaining_sample: number;
  last_interview_date?: string;
  color_code: string;
}

/**
 * Data Quality Metrics Interface
 * Quality metrics for data validation
 */
export interface DataQualityMetrics {
  total_records: number;
  valid_records: number;
  invalid_records: number;
  quality_percentage: number;
  sync_accuracy: number;
  data_consistency_score: number;
  last_validation_date: string;
}
