/**
 * QC User Pending Data API Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for QC User Pending Data functionality
 */

// QC User Pending Data Filters (No parameters needed as per MD file)
export interface IQCUserPendingDataFilters {
  // No parameters - endpoint returns all active QC users for the agency
}

// QC User Pending Data Record
export interface IQCUserPendingDataRecord {
  qc_id: number;
  name: string;
  pending_interview: number;
}

// Pagination Information
export interface IPagination {
  page: number;
  pageSize: false; // No pagination as per MD file
  totalCount: number;
  pageCount: number;
}

// QC User Pending Data Response
export interface IQCUserPendingDataResponse {
  data: IQCUserPendingDataRecord[];
  pagination: IPagination;
}

// QC User Pending Data Service Interface
export interface IQCUserPendingDataService {
  getQCUserPendingData(filters: IQCUserPendingDataFilters): Promise<IQCUserPendingDataResponse>;
}

// QC User Pending Data Repository Interface
export interface IQCUserPendingDataRepository {
  getQCUserPendingData(filters: IQCUserPendingDataFilters): Promise<IQCUserPendingDataResponse>;
}
