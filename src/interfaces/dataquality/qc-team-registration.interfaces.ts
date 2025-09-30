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

// Service Interface
export interface IQCTeamRegistrationService {
  getQCTeamRegistration(): Promise<IQCTeamRegistrationResponse>;
}

// Repository Interface
export interface IQCTeamRegistrationRepository {
  getQCTeamRegistration(): Promise<IQCTeamRegistrationResponse>;
}
