/**
 * Team Registration Interfaces
 * 
 * This file defines TypeScript interfaces for the Team Registration API
 * which provides agency-wise team registration summary with interview statistics.
 */

// Team Registration entity with all 11 required keys
export interface ITeamRegistration {
  agency_id: number;
  agency_name: string;
  username: string;
  qc_agency: string;
  total_ac: number;
  total_interviews_conducted: number;
  valid: number;
  rejected: number;
  under_qc: number;
  show_second_level_column: boolean;
  status: string; // "Active" or "Inactive"
}

// Search/Filter parameters for Team Registration
export interface ITeamRegistrationSearch {
  agency_id?: number;
  agency_name?: string;
  username?: string;
  status?: number; // 1 for Active, 0 for Inactive
  page?: number;
  limit?: number;
}

// Paginated list response
export interface ITeamRegistrationList {
  team_registrations: ITeamRegistration[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  totals?: {
    total_interview: number;
    valid_interview: number;
    reject_interview: number;
    interview_under_qc: number;
  };
}

// Filter options for dropdowns
export interface ITeamRegistrationFilters {
  agencies: Array<{id: number, agency_name: string}>;
  qc_agencies: Array<{id: number, agency_name: string, username: string}>;
  statuses: Array<{value: number, label: string}>;
}

// Repository interface
export interface ITeamRegistrationRepository {
  getTeamRegistrationList(searchParams: ITeamRegistrationSearch): Promise<ITeamRegistrationList>;
  getTeamRegistrationFilters(): Promise<ITeamRegistrationFilters>;
  getTeamRegistrationTotals(): Promise<{
    total_interview: number;
    valid_interview: number;
    reject_interview: number;
    interview_under_qc: number;
  }>;
}

// Service interface
export interface ITeamRegistrationService {
  getTeamRegistrationList(searchParams: ITeamRegistrationSearch): Promise<ITeamRegistrationList>;
  getTeamRegistrationFilters(): Promise<ITeamRegistrationFilters>;
  getTeamRegistrationTotals(): Promise<{
    total_interview: number;
    valid_interview: number;
    reject_interview: number;
    interview_under_qc: number;
  }>;
}

// Interview Status Constants (from PHP documentation)
export const INTERVIEW_STATUS = {
  INVALID: 0,           // Invalid Interview
  VALID: 10,            // Valid Interview
  REJECT: 20,           // Rejected Interview
  RECEIVED: 30,         // Just Received (GPS Check Pending)
  UNDERQC: 40,          // Under QC
  GPS_PASS: 50,         // GPS Passed
  QC_COMPLETED: 60,     // QC Completed
  UNDERREQC: 70,        // Under Re-QC
  REQC_COMPLETED: 80    // Re-QC Completed
} as const;

// Valid interview status codes (matching PHP logic)
export const VALID_INTERVIEW_STATUSES = [10] as const;

// Rejected interview status codes (matching PHP logic)
export const REJECTED_INTERVIEW_STATUSES = [20, 0] as const;

// Under QC interview status codes (matching PHP logic)
export const UNDER_QC_INTERVIEW_STATUSES = [40, 30, 50, 60, 70, 80] as const;
