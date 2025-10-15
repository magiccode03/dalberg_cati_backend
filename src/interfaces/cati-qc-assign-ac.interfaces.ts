/**
 * CATI QC Assign AC Interfaces
 */

/**
 * Assign AC request
 */
export interface ICatiQcAssignAcRequest {
  teleform_user_id: number;
  ac_code: number;
}

/**
 * Assign AC result
 */
export interface ICatiQcAssignAcResult {
  success: boolean;
  message: string;
  data: {
    teleform_user_id: number;
    ac_code: number;
    assigned_count: number;
    available_count: number;
    qc_assign_date: string;
  };
}

/**
 * CATI QC Assign AC repository interface
 */
export interface ICatiQcAssignAcRepository {
  assignAcToQc(assignData: ICatiQcAssignAcRequest): Promise<ICatiQcAssignAcResult>;
}

/**
 * CATI QC Assign AC service interface
 */
export interface ICatiQcAssignAcService {
  assignAcToQc(assignData: ICatiQcAssignAcRequest): Promise<ICatiQcAssignAcResult>;
}

