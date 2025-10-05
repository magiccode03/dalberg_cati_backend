/**
 * QC Team Registration Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for QC team registration functionality
 */

// Supervisor Details Interface
export interface ISupervisorDetails {
  agency_id: number;
  agency_name: string;
  username: string;
  status: 'Active' | 'Inactive';
  created_at: string;
  updated_at: string;
}

// QC Agency Interfaces
export interface IQCAgency {
  agency_id: number;
  agency_name: string;
  supervisor_username: string;
  status: 'Active' | 'Inactive';
  total_users: number;
  supervisor_details: ISupervisorDetails | null;
  created_at: string;
  updated_at: string;
}


// Pagination Interface
export interface IPagination {
  total_count: number;
  page_count: number;
  current_page: number;
  per_page: number;
}

// Complete QC Team Registration Response Interface
export interface IQCTeamRegistrationResponse {
  agencies: IQCAgency[];
  pagination: IPagination;
}

// QC Team Registration Create/Update Interfaces
export interface IQCTeamRegistrationCreate {
  agency_name: string;
  status: number; // 1=Active, 0=Inactive
  unique_id: string;
  password: string;
}

export interface IQCTeamRegistrationUpdate {
  agency_name: string;
  status: number; // 1=Active, 0=Inactive
  unique_id: string;
  password?: string; // Optional for update
}

export interface IQCTeamRegistrationCreateResult {
  success: boolean;
  message: string;
  data?: {
    agency_id: number;
    user_id: number;
    agency_name: string;
    status: number;
    unique_id: string;
  };
}

export interface IQCTeamRegistrationUpdateResult {
  success: boolean;
  message: string;
  data?: {
    agency_id: number;
    user_id: number;
    agency_name: string;
    status: number;
    unique_id: string;
  };
}

// QC Team Registration Get By ID Interface
export interface IQCTeamRegistrationGetById {
  agency_id: number;
  agency_name: string;
  status: number; // 1=Active, 0=Inactive
  unique_id: string;
  password: string; // Will be blank for security
}

// Service Interface
export interface IQCTeamRegistrationService {
  getQCTeamRegistration(): Promise<IQCTeamRegistrationResponse>;
  getQCTeamRegistrationById(agencyId: number): Promise<IQCTeamRegistrationGetById | null>;
  createQCTeamRegistration(createData: IQCTeamRegistrationCreate): Promise<IQCTeamRegistrationCreateResult>;
  updateQCTeamRegistration(agencyId: number, updateData: IQCTeamRegistrationUpdate): Promise<IQCTeamRegistrationUpdateResult>;
}

// Repository Interface
export interface IQCTeamRegistrationRepository {
  getQCTeamRegistration(): Promise<IQCTeamRegistrationResponse>;
  getQCTeamRegistrationById(agencyId: number): Promise<IQCTeamRegistrationGetById | null>;
  createQCTeamRegistration(createData: IQCTeamRegistrationCreate): Promise<IQCTeamRegistrationCreateResult>;
  updateQCTeamRegistration(agencyId: number, updateData: IQCTeamRegistrationUpdate): Promise<IQCTeamRegistrationUpdateResult>;
}
