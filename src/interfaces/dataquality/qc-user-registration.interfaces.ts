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

export interface IQCUserRegistrationRepository {
  getQCUserRegistration(filters?: IQCUserFilters): Promise<IQCUserRegistrationResponse>;
  getQCUserById(qcUserId: number): Promise<IQCUser | null>;
  createQCUser(createData: IQCUserUpdate): Promise<IQCUserCreateResult>;
  updateQCUser(qcUserId: number, updateData: IQCUserUpdate): Promise<IQCUserUpdateResult>;
}

export interface IQCUserRegistrationService {
  getQCUserRegistration(filters?: IQCUserFilters): Promise<IQCUserRegistrationResponse>;
  getQCUserById(qcUserId: number): Promise<IQCUser | null>;
  createQCUser(createData: IQCUserUpdate): Promise<IQCUserCreateResult>;
  updateQCUser(qcUserId: number, updateData: IQCUserUpdate): Promise<IQCUserUpdateResult>;
}
