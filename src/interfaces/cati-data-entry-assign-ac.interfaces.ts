/**
 * CATI Data-Entry Assign AC Interfaces
 */

export interface ICatiDataEntryAssignAcRequest {
  teleform_user_id: number;
  ac_code: number;
}

export interface ICatiDataEntryAssignAcResult {
  success: boolean;
  message: string;
  data: {
    teleform_user_id: number;
    ac_code: number;
    assigned_count: number;
    available_count: number;
    data_entry_assign_date: string;
  };
}

export interface ICatiDataEntryUnassignAcRequest {
  teleform_user_id: number;
  ac_code: number;
}

export interface ICatiDataEntryUnassignAcResult {
  unassigned_count: number;
  teleform_user_id: number;
  ac_code: number;
  unassignment_date: string;
  unassigned_survey_ids: number[];
  message: string;
}

export interface ICatiDataEntryAssignAcRepository {
  assignAcToDataEntry(assignData: ICatiDataEntryAssignAcRequest): Promise<ICatiDataEntryAssignAcResult>;
  unassignAcFromDataEntry(unassignData: ICatiDataEntryUnassignAcRequest): Promise<ICatiDataEntryUnassignAcResult>;
}

export interface ICatiDataEntryAssignAcService {
  assignAcToDataEntry(assignData: ICatiDataEntryAssignAcRequest): Promise<ICatiDataEntryAssignAcResult>;
  unassignAcFromDataEntry(unassignData: ICatiDataEntryUnassignAcRequest): Promise<ICatiDataEntryUnassignAcResult>;
}
