/**
 * CATI Survey Assignment Interfaces
 * For managing survey data assignment to telecallers
 */

/**
 * Caller Master Data Interface
 * Represents data from caller_master_data table
 */
export interface ICallerMasterData {
  /** Assembly Constituency code */
  ac_code: string;
  
  /** Phone number */
  phone: string;
  
  /** Status (1 = available, 0 = unavailable) */
  status: number;
}

/**
 * CATI Survey Assignment Request Interface
 */
export interface ICatiSurveyAssignmentRequest {
  /** Telecaller user ID */
  teleform_user_id: number;
  
  /** Assembly Constituency code */
  ac_code: number;
}

/**
 * CATI Survey Assignment Response Interface
 */
export interface ICatiSurveyAssignmentResponse {
  /** Number of records assigned */
  assigned_count: number;
  
  /** Telecaller user ID */
  teleform_user_id: number;
  
  /** Assembly Constituency code */
  ac_code: number;
  
  /** Assignment date */
  assignment_date: Date;
  
  /** List of assigned phone numbers */
  assigned_phones: string[];
  
  /** Success message */
  message: string;
}

/**
 * CATI Survey Calling Interview Interface
 * Represents data structure for cati_survey_calling_interview table
 */
export interface ICatiSurveyCallingInterview {
  /** Auto-generated ID */
  id?: number;
  
  /** Survey data ID */
  survey_data_id: number;
  
  /** Agency ID */
  agency_id: number;
  
  /** Supervisor ID */
  supervisor_id?: number;
  
  /** Telecaller user ID */
  teleform_user_id: number;
  
  /** Generate date */
  generate_date?: Date;
  
  /** Track */
  track: number;
  
  /** Calling group */
  calling_group?: number;
  
  /** Priority */
  priority: number;
  
  /** Status */
  status: number;
  
  /** Assembly Constituency code */
  ac_code: number;
  
  /** Part number */
  part_no?: number;
  
  /** Phone number */
  phone: string;
  
  /** Name */
  name?: string;
  
  /** Q name */
  q_name?: string;
  
  /** Call attempt count */
  call_attempt?: number;
  
  /** Call received count */
  call_received: number;
  
  /** Call date */
  call_date?: Date;
  
  /** Call ID */
  callid?: string;
  
  /** Start time */
  starttime?: number;
  
  /** End time */
  endtime?: number;
  
  /** Survey complete date */
  survey_complete_date?: Date;
  
  /** Q call status */
  q_call_status?: number;
  
  /** Q consent */
  q_consent?: number;
  
  /** Q age */
  q_age?: number;
  
  /** Q locality */
  q_locality?: number;
  
  /** Q register voter */
  q_register_voter?: number;
  
  /** Q gender */
  q_gender?: number;
  
  /** Created at timestamp */
  created_at?: number;
  
  /** Created by user ID */
  created_by?: number;
  
  /** Updated at timestamp */
  updated_at?: number;
  
  /** Updated by user ID */
  updated_by?: number;
}

/**
 * Assignment Statistics Interface
 */
export interface ICatiAssignmentStats {
  /** Total available records for AC */
  total_available: number;
  
  /** Records assigned in this batch */
  assigned_in_batch: number;
  
  /** Remaining available records */
  remaining_available: number;
  
  /** AC code */
  ac_code: number;
  
  /** Telecaller ID */
  teleform_user_id: number;
}

/**
 * Assignment Validation Interface
 */
export interface ICatiAssignmentValidation {
  /** Is valid request */
  isValid: boolean;
  
  /** Validation errors */
  errors: string[];
  
  /** AC code exists */
  acCodeExists: boolean;
  
  /** Telecaller exists */
  telecallerExists: boolean;
  
  /** Available data count */
  availableDataCount: number;
}

/**
 * CATI Survey Unassignment Request Interface
 */
export interface ICatiSurveyUnassignmentRequest {
  /** Telecaller user ID */
  teleform_user_id: number;
  
  /** Assembly Constituency code */
  ac_code: number;
}

/**
 * CATI Survey Unassignment Response Interface
 */
export interface ICatiSurveyUnassignmentResponse {
  /** Number of records unassigned */
  unassigned_count: number;
  
  /** Telecaller user ID */
  teleform_user_id: number;
  
  /** Assembly Constituency code */
  ac_code: number;
  
  /** Unassignment date */
  unassignment_date: Date;
  
  /** List of unassigned phone numbers */
  unassigned_phones: string[];
  
  /** Success message */
  message: string;
}

/**
 * CATI QC User Unassignment Request Interface
 */
export interface ICatiQcUserUnassignmentRequest {
  /** QC Telecaller user ID */
  qc_teleform_user_id: number;
  
  /** Assembly Constituency code */
  ac_code: number;
}

/**
 * CATI QC User Unassignment Response Interface
 */
export interface ICatiQcUserUnassignmentResponse {
  /** Number of records unassigned */
  unassigned_count: number;
  
  /** QC Telecaller user ID */
  qc_teleform_user_id: number;
  
  /** Assembly Constituency code */
  ac_code: number;
  
  /** Unassignment date */
  unassignment_date: Date;
  
  /** List of unassigned survey IDs */
  unassigned_survey_ids: number[];
  
  /** Success message */
  message: string;
}
