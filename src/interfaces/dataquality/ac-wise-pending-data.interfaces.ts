/**
 * AC-wise Pending Data API Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for AC-wise Pending Data functionality
 */

// AC-wise Pending Data Filters (No parameters needed as per MD file)
export interface IACWisePendingDataFilters {
  // No parameters - endpoint returns all ACs with pending interviews and their QC breakdowns
}

// AC-wise Pending Data Record
export interface IACWisePendingDataRecord {
  sr_no: number;
  ac_code: number;
  ac_name: string;
  pending_interview: number;
  pending_interview_audio: number;
  pending_interview_tele: number;
  pending_interview_rechecking: number;
}

// AC-wise Pending Data Response
export interface IACWisePendingDataResponse {
  data: IACWisePendingDataRecord[];
}

// AC-wise Pending Data Service Interface
export interface IACWisePendingDataService {
  getACWisePendingData(filters: IACWisePendingDataFilters): Promise<IACWisePendingDataResponse>;
}

// AC-wise Pending Data Repository Interface
export interface IACWisePendingDataRepository {
  getACWisePendingData(filters: IACWisePendingDataFilters): Promise<IACWisePendingDataResponse>;
}
