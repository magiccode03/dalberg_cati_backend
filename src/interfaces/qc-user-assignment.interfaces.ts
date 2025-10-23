/**
 * QC User Assignment Interfaces
 */

/**
 * Interviewer assignment details
 */
export interface IInterviewerAssignment {
  ac_code: number;
  ac_name: string;
  qc_pending: number;
  qc_completed: number;
  qc_total: number;
}

/**
 * QC User with assigned interviewers
 */
export interface IQcUserAssignment {
  qc_id: number;
  qc_user_name: string;
  qc_total: number;
  qc_pending: number;
  qc_completed: number;
  assignments: IInterviewerAssignment[];
}

/**
 * QC User Assignment filters
 */
export interface IQcUserAssignmentFilters {
  qc_id?: number;
  ac_code?: number;
  interviewer_id?: number;
  page?: number;
  pageSize?: number;
}

/**
 * Pagination info
 */
export interface IPagination {
  current_page: number;
  total_pages: number;
  total_count: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
}

/**
 * QC User Assignment response with pagination
 */
export interface IQcUserAssignmentResponse {
  data: IQcUserAssignment[];
  pagination: IPagination;
}

/**
 * QC User Assignment repository interface
 */
export interface IQcUserAssignmentRepository {
  getQcUserAssignments(filters: IQcUserAssignmentFilters): Promise<IQcUserAssignmentResponse>;
}

/**
 * QC User Assignment service interface
 */
export interface IQcUserAssignmentService {
  getQcUserAssignments(filters: IQcUserAssignmentFilters): Promise<IQcUserAssignmentResponse>;
}

