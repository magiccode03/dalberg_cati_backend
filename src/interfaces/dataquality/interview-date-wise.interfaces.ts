/**
 * Interview Date Wise Report API Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for Interview Date Wise Report functionality
 */

// Interview Date Wise Report Filters (No parameters needed as per MD file)
export interface IInterviewDateWiseFilters {
  // No parameters - endpoint returns all interview dates with their comprehensive statistics
}

// Interview Date Wise Report Record
export interface IInterviewDateWiseRecord {
  interview_date: string;
  total_interview: number;
  valid_interview: number;
  reject_interview: number;
  qc_assigned: number;
  qc_pending: number;
  qc_completed: number;
}

// Pagination Information
export interface IPagination {
  page: number;
  pageSize: number;
  totalCount: number;
  pageCount: number;
}

// Interview Date Wise Report Response
export interface IInterviewDateWiseResponse {
  data: IInterviewDateWiseRecord[];
  pagination: IPagination;
}

// Interview Date Wise Report Service Interface
export interface IInterviewDateWiseService {
  getInterviewDateWiseReport(filters: IInterviewDateWiseFilters): Promise<IInterviewDateWiseResponse>;
}

// Interview Date Wise Report Repository Interface
export interface IInterviewDateWiseRepository {
  getInterviewDateWiseReport(filters: IInterviewDateWiseFilters): Promise<IInterviewDateWiseResponse>;
}
