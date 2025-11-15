/**
 * Data Entry User Interfaces
 * Based on the data_entry_user table schema in CATI_DB_DATABASE
 */

/**
 * Data Entry User Entity Interface
 */
export interface IDataEntryUser {
  id: number;
  data_entry_user_id: number; // This maps to teleform_user_id in database
  name: string;
  mobile_number: string;
  form_id: number;
  fill_form: number;
  form_data: number;
  qc?: number;
  qc_recheck?: number;
  supervisor_id: number;
  agency_id?: number;
  data_entry_group_id: number; // This maps to telecalling_group_id in database
  under_training: number;
  data_entry?: number; // Data entry flag from teleform_user table
  created_at?: number;
  created_by?: number;
  updated_at?: number;
  updated_by?: number;
  status: number;
}

/**
 * Data Entry User Creation Data Interface
 */
export interface ICreateDataEntryUserData {
  data_entry_user_id: number;
  name: string;
  mobile_number: string;
  form_id: number;
  fill_form?: number;
  form_data?: number;
  qc?: number;
  qc_recheck?: number;
  data_entry?: number;
  supervisor_id?: number;
  agency_id?: number;
  data_entry_group_id?: number;
  under_training?: number;
  created_by?: number;
  status?: number;
}

/**
 * Data Entry User Update Data Interface
 */
export interface IUpdateDataEntryUserData {
  data_entry_user_id?: number;
  name?: string;
  mobile_number?: string;
  form_id?: number;
  fill_form?: number;
  form_data?: number;
  qc?: number;
  qc_recheck?: number;
  data_entry?: number;
  supervisor_id?: number;
  agency_id?: number;
  data_entry_group_id?: number;
  under_training?: number;
  updated_by?: number;
  status?: number;
}

/**
 * Data Entry User Filters Interface
 */
export interface IDataEntryUserFilters {
  data_entry_user_id?: number;
  mobile_number?: string;
  name?: string;
  form_id?: number;
  fill_form?: number;
  qc?: number;
  supervisor_id?: number;
  agency_id?: number;
  data_entry?: number;
  data_entry_group_id?: number;
  under_training?: number;
  status?: number;
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Data Entry User Verification Interface
 */
export interface IDataEntryUserVerification {
  data_entry_user_id?: number;
  mobile_number?: string;
}

/**
 * Data Entry User Response Interface
 */
export interface IDataEntryUserResponse {
  success: boolean;
  data: IDataEntryUser | IDataEntryUser[];
  message: string;
  pagination?: {
    current_page: number;
    total_pages: number;
    total_count: number;
    limit: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

/**
 * Data Entry User Service Interface
 */
export interface IDataEntryUserService {
  createDataEntryUser(data: ICreateDataEntryUserData, createdBy?: number): Promise<IDataEntryUser>;
  getDataEntryUserById(id: number): Promise<IDataEntryUser>;
  getDataEntryUserByDataEntryId(dataEntryUserId: number): Promise<IDataEntryUser>;
  getDataEntryUserByMobileNumber(mobileNumber: string): Promise<IDataEntryUser>;
  getAllDataEntryUsers(filters?: IDataEntryUserFilters): Promise<IDataEntryUser[]>;
  updateDataEntryUser(id: number, data: IUpdateDataEntryUserData, updatedBy?: number): Promise<IDataEntryUser>;
  deleteDataEntryUser(id: number, deletedBy?: number): Promise<void>;
  verifyDataEntryUser(verification: IDataEntryUserVerification): Promise<IDataEntryUser>;
  countDataEntryUsers(filters?: IDataEntryUserFilters): Promise<number>;
}

/**
 * Data Entry User Repository Interface
 */
export interface IDataEntryUserRepository {
  create(data: ICreateDataEntryUserData): Promise<IDataEntryUser>;
  findById(id: number): Promise<IDataEntryUser | null>;
  findByDataEntryId(dataEntryUserId: number): Promise<IDataEntryUser | null>;
  findByMobileNumber(mobileNumber: string): Promise<IDataEntryUser | null>;
  findAll(filters?: IDataEntryUserFilters): Promise<IDataEntryUser[]>;
  update(id: number, data: IUpdateDataEntryUserData): Promise<IDataEntryUser>;
  delete(id: number): Promise<void>;
  count(filters?: IDataEntryUserFilters): Promise<number>;
  verify(verification: IDataEntryUserVerification): Promise<IDataEntryUser | null>;
}
