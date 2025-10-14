/**
 * Data Quality Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for data quality functionality
 */

// Summary Level Interfaces
export interface IDataQualitySummary {
  total_sample: number;
  sample_achieved_numbers: number;
  sample_achieved_percentage: number;
  acs_completed: number;
  acs_in_progress: number;
  acs_yet_to_initiate: number;
}

// AC-wise Progress Interfaces
export interface IACWiseProgress {
  ac_code: number;
  ac_name: string;
  district_name: string;
  target_sample: number;
  valid_interviews: number;
  under_qc_interviews: number;
  total_achieved: number;
  rejected_interviews: number;
  reject: number;
  reject_auto: number;
  completion_percentage: number;
  status: 'completed' | 'in_progress' | 'yet_to_initiate';
}

// Complete Data Quality Response Interface
export interface IDataQualityResponse {
  summary: IDataQualitySummary;
  ac_wise_progress: IACWiseProgress[];
}

// Service Interface
export interface IDataQualityService {
  getDataQuality(): Promise<IDataQualityResponse>;
}

// Repository Interface
export interface IDataQualityRepository {
  getDataQuality(): Promise<IDataQualityResponse>;
}
