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
  fullname?: string;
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
 * Interview Master update data interface
 */
export interface IInterviewMasterUpdateData {
  fullname?: string;
  login_id?: string;
  total_data_submitted?: number;
  is_active?: boolean;
  assigned_ac?: number[];
}

/**
 * Interview Master update response interface
 */
export interface IInterviewMasterUpdateResponse {
  user_id: number;
  fullname: string;
  login_id: string;
  total_data_submitted: number;
  is_active: boolean;
  assigned_ac: number[];
  updated_at: string;
}

/**
 * Interview Master update form data interface (GET response)
 */
export interface IInterviewMasterUpdateForm {
  user_id: number;
  fullname: string;
  login_id: string;
  total_data_submitted: number;
  is_active: boolean;
  assigned_ac: number[];
  updated_at: string;
}

/**
 * Enumerator User database result interface
 */
export interface IEnumeratorUserDBResult {
  id: number;
  username: string;
  user_id: number;
  agency_id: number;
  ac_code: number;
  status: number;
  created_at: string;
  updated_at: string;
}

/**
 * Interview Masters repository interface
 */
export interface IUserACAssignment {
  user_id: number;
  assigned_ac: number[];
}

export interface IUserACAssignmentResult {
  user_id: number;
  fullname: string;
  success: boolean;
  assigned_ac: number[];
  error?: string;
}

export interface IBulkACAssignmentResponse {
  total_processed: number;
  successful_assignments: number;
  failed_assignments: number;
  results: IUserACAssignmentResult[];
}

export interface IInterviewMastersRepository {
  getInterviewMasters(query: IInterviewMastersQuery): Promise<IInterviewMastersListResponse>;
  getInterviewMasterById(id: number): Promise<IInterviewMaster | null>;
  getInterviewMasterByLoginId(login_id: string): Promise<IInterviewMaster | null>;
  getInterviewMasterStats(): Promise<IInterviewMasterStats>;
  searchInterviewMasters(searchTerm: string, limit?: number): Promise<IInterviewMaster[]>;
  getInterviewMasterForUpdate(user_id: number): Promise<IInterviewMasterUpdateForm | null>;
  updateInterviewMaster(user_id: number, updateData: IInterviewMasterUpdateData, agencyId?: number): Promise<IInterviewMasterUpdateResponse>;
  bulkAssignACs(userAssignments: IUserACAssignment[]): Promise<IBulkACAssignmentResponse>;
  getInterviewAssignedList(agencyId?: number, userId?: number, isPpmUser?: boolean, searchParams?: IInterviewAssignedListQuery): Promise<IInterviewAssignedListResponse>;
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
  getInterviewMasterForUpdate(user_id: number): Promise<IInterviewMasterUpdateForm | null>;
  updateInterviewMaster(user_id: number, updateData: IInterviewMasterUpdateData, agencyId?: number): Promise<IInterviewMasterUpdateResponse>;
  bulkAssignACs(userAssignments: IUserACAssignment[]): Promise<IBulkACAssignmentResponse>;
  getInterviewAssignedList(agencyId?: number, userId?: number, isPpmUser?: boolean, searchParams?: IInterviewAssignedListQuery): Promise<IInterviewAssignedListResponse>;
}

/**
 * Interface for interview assigned list item
 */
export interface IInterviewAssignedItem {
  user_id: number;
  fullname: string;
  login_id: string;
  assigned_ac: number[];
  agency_name?: string; // Only included for PPM users
}

/**
 * Interface for interview assigned list query parameters
 */
export interface IInterviewAssignedListQuery {
  fullname?: string;
  login_id?: string;
  agency_name?: string;
}

/**
 * Interface for interview assigned list response
 */
export interface IInterviewAssignedListResponse {
  total: number;
  data: IInterviewAssignedItem[];
}
