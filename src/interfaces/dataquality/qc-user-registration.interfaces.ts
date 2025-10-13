/**
 * QC User Registration Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for QC user registration functionality
 */

export interface IQCUserAccessPermissions {
  audio_qc: boolean;
  gps_qc: boolean;
  tele_qc: boolean;
  rechecking: boolean;
}

export interface IQCUser {
  id: number;
  qc_id: number;
  name: string;
  mobile_number: string;
  audio: number;
  gps: number;
  tele: number;
  agency_id: number;
  status: string;
  clientaudiocheck: number;
  access_permissions: IQCUserAccessPermissions;
  assigned_ac_count: number;
  assigned_ac_interviewers: string;
  created_at: string;
  updated_at: string;
}

export interface IQCUserStatistics {
  total_users: number;
  active_users: number;
  inactive_users: number;
  audio_qc_users: number;
  gps_qc_users: number;
  rechecking_users: number;
}

export interface IQCUserFilters {
  qc_id?: number;
  name?: string;
  mobile_number?: string;
  status?: number;
  gps?: number;
  audio?: number;
  clientaudiocheck?: number;
  page?: number;
  limit?: number;
}

export interface IQCUserRegistrationResponse {
  qc_users: IQCUser[];
  statistics: IQCUserStatistics;
  filters_applied?: IQCUserFilters;
  pagination: {
    total_count: number;
    page_count: number;
    current_page: number;
    per_page: number;
  };
}

export interface IQCUserRegistrationRepository {
  getQCUserRegistration(filters?: IQCUserFilters): Promise<IQCUserRegistrationResponse>;
}

export interface IQCUserUpdate {
  qc_id: number;
  name: string;
  mobile_number: string;
  status: number;
  audio?: number;
  gps?: number;
  tele?: number;
  clientaudiocheck?: number;
}

export interface IQCUserUpdateResult {
  success: boolean;
  message: string;
  data?: {
    id: number;
    qc_id: number;
    name: string;
    mobile_number: string;
    status: number;
    audio: number;
    gps: number;
    tele: number;
    clientaudiocheck: number;
  };
}

export interface IQCUserCreateResult {
  success: boolean;
  message: string;
  data?: {
    id: number;
    qc_id: number;
    name: string;
    mobile_number: string;
    status: number;
    audio: number;
    gps: number;
    tele: number;
    clientaudiocheck: number;
  };
}

// QC User Assignment Dropdown Options Interface
export interface IQCAssignmentDropdownOptions {
  ac_codes: Array<{
    value: number;
    label: string; // "ac_name (ac_code)"
  }>;
  interviewers: Array<{
    value: string; // "ac_code_interviewer_id"
    label: string; // "ac_name (ac_code) - interviewer_id"
  }>;
  current_assignments: {
    ac_codes: number[];
    interviewers: string[]; // "ac_code_interviewer_id" format
  };
}

export interface IQCAssignment {
  qc_user_id: number;
  ac_codes: number[];
  interviewer_ids: string[];
}

export interface IQCAssignmentResult {
  success: boolean;
  message: string;
  assigned_count: number;
  assignments: Array<{
    qc_user_id: number;
    ac_code: number;
    interviewer_id: string;
  }>;
}

// QC User Verification Interfaces
export interface IQCUserVerifyRequest {
  qc_id: number;
  mobile_number: string;
}

export interface IQCUserVerifyResult {
  success: boolean;
  message: string;
  data?: {
    id: number;
    qc_id: number;
    name: string;
    mobile_number: string;
    status: string;
    access_permissions: IQCUserAccessPermissions;
    agency_id: number;
  };
}

export interface IQCUserRegistrationRepository {
  getQCUserRegistration(filters?: IQCUserFilters): Promise<IQCUserRegistrationResponse>;
  getQCUserById(qcUserId: number): Promise<IQCUser | null>;
  createQCUser(createData: IQCUserUpdate): Promise<IQCUserCreateResult>;
  updateQCUser(qcUserId: number, updateData: IQCUserUpdate): Promise<IQCUserUpdateResult>;
  getQCAssignmentDropdownOptions(qcUserId: number): Promise<IQCAssignmentDropdownOptions>;
  assignACInterviewer(assignmentData: IQCAssignment): Promise<IQCAssignmentResult>;
  verifyQCUser(verifyData: IQCUserVerifyRequest): Promise<IQCUserVerifyResult>;
}

export interface IQCUserRegistrationService {
  getQCUserRegistration(filters?: IQCUserFilters): Promise<IQCUserRegistrationResponse>;
  getQCUserById(qcUserId: number): Promise<IQCUser | null>;
  createQCUser(createData: IQCUserUpdate): Promise<IQCUserCreateResult>;
  updateQCUser(qcUserId: number, updateData: IQCUserUpdate): Promise<IQCUserUpdateResult>;
  getQCAssignmentDropdownOptions(qcUserId: number): Promise<IQCAssignmentDropdownOptions>;
  assignACInterviewer(assignmentData: IQCAssignment): Promise<IQCAssignmentResult>;
  verifyQCUser(verifyData: IQCUserVerifyRequest): Promise<IQCUserVerifyResult>;
}
