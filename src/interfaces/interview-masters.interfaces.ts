/**
 * Database result interface for interviewer_user table
 */
export interface IInterviewMasterDBResult {
  id: number;
  fullname: string;
  login_id: string;
  total_data_submitted: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Interview Master interface
 */
export interface IInterviewMaster {
  id: number;
  fullname: string;
  login_id: string;
  total_data_submitted: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Interview Masters list response interface
 */
export interface IInterviewMastersListResponse {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  data: IInterviewMaster[];
}

/**
 * Interview Masters query parameters interface
 */
export interface IInterviewMastersQuery {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
  login_id?: string;
}

/**
 * Interview Master statistics interface
 */
export interface IInterviewMasterStats {
  total_interviewers: number;
  active_interviewers: number;
  inactive_interviewers: number;
  total_data_submitted: number;
  average_data_per_interviewer: number;
}

/**
 * Interview Masters repository interface
 */
export interface IInterviewMastersRepository {
  getInterviewMasters(query: IInterviewMastersQuery): Promise<IInterviewMastersListResponse>;
  getInterviewMasterById(id: number): Promise<IInterviewMaster | null>;
  getInterviewMasterByLoginId(login_id: string): Promise<IInterviewMaster | null>;
  getInterviewMasterStats(): Promise<IInterviewMasterStats>;
  searchInterviewMasters(searchTerm: string, limit?: number): Promise<IInterviewMaster[]>;
}

/**
 * Interview Masters service interface
 */
export interface IInterviewMastersService {
  getInterviewMasters(query: IInterviewMastersQuery): Promise<IInterviewMastersListResponse>;
  getInterviewMasterById(id: number): Promise<IInterviewMaster | null>;
  getInterviewMasterByLoginId(login_id: string): Promise<IInterviewMaster | null>;
  getInterviewMasterStats(): Promise<IInterviewMasterStats>;
  searchInterviewMasters(searchTerm: string, limit?: number): Promise<IInterviewMaster[]>;
}
