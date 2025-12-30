/**
 * Teleform User Interfaces
 * Based on the teleform_user table schema in CATI_DB_DATABASE
 */

/**
 * Teleform User Entity Interface
 */
export interface ITeleformUser {
  id: number;
  teleform_user_id: number;
  name: string;
  mobile_number: string;
  form_id: number;
  fill_form: number;
  form_data: number;
  qc?: number;
  qc_recheck?: number;
  data_entry?: number;
  state_id?: number;
  supervisor_id: number;
  agency_id?: number;
  telecalling_group_id: number;
  under_training: number;
  created_at?: number;
  created_by?: number;
  updated_at?: number;
  updated_by?: number;
  status: number;
}

/**
 * Teleform User Creation Data Interface
 */
export interface ICreateTeleformUserData {
  teleform_user_id: number;
  name: string;
  mobile_number: string;
  form_id: number;
  fill_form?: number;
  form_data?: number;
  qc?: number;
  data_entry?: number;
  state_id?: number;
  qc_recheck?: number;
  supervisor_id?: number;
  agency_id?: number;
  telecalling_group_id?: number;
  under_training?: number;
  created_by?: number;
  status?: number;
}

/**
 * Teleform User Update Data Interface
 */
export interface IUpdateTeleformUserData {
  name: string;
  mobile_number: string;
  form_id?: number;
  fill_form?: number;
  form_data?: number;
  qc?: number;
  qc_recheck?: number;
  data_entry?: number;
  state_id?: number;
  supervisor_id?: number;
  agency_id?: number;
  telecalling_group_id?: number;
  under_training?: number;
  updated_by?: number;
  status?: number;
}

/**
 * Teleform User Filters Interface
 */
export interface ITeleformUserFilters {
  teleform_user_id?: number;
  mobile_number?: string;
  name?: string;
  form_id?: number;
  fill_form?: number;
  qc?: number;
  data_entry?: number;
  state_id?: number;
  supervisor_id?: number;
  agency_id?: number;
  telecalling_group_id?: number;
  under_training?: number;
  status?: number;
  page?: number;
  limit?: number;
  search?: string;
}

/**
 * Teleform User Verification Interface
 */
export interface ITeleformUserVerification {
  teleform_user_id?: number;
  mobile_number?: string;
}

/**
 * Teleform User Response Interface
 */
export interface ITeleformUserResponse {
  success: boolean;
  data: ITeleformUser | ITeleformUser[];
  message: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  timestamp: string;
}

/**
 * Teleform User Service Interface
 */
export interface ITeleformUserService {
  createTeleformUser(data: ICreateTeleformUserData, createdBy?: number): Promise<ITeleformUser>;
  getTeleformUserById(id: number): Promise<ITeleformUser>;
  getTeleformUserByTeleformId(teleformUserId: number): Promise<ITeleformUser>;
  getTeleformUserByMobileNumber(mobileNumber: string): Promise<ITeleformUser>;
  getAllTeleformUsers(filters?: ITeleformUserFilters): Promise<ITeleformUser[]>;
  updateTeleformUser(id: number, data: IUpdateTeleformUserData, updatedBy?: number): Promise<ITeleformUser>;
  deleteTeleformUser(id: number, deletedBy?: number): Promise<void>;
  verifyTeleformUser(verification: ITeleformUserVerification): Promise<ITeleformUser>;
  countTeleformUsers(filters?: ITeleformUserFilters): Promise<number>;
  getAllTelecallingGroups(): Promise<Array<{ id: number; telecalling_group_id: number; telecalling_group_name: string; user_count: number }>>;
  getAllStates(): Promise<Array<{ id: number; state_name: string; status: number }>>;
}

/**
 * Teleform User Repository Interface
 */
export interface ITeleformUserRepository {
  create(data: ICreateTeleformUserData): Promise<ITeleformUser>;
  findById(id: number): Promise<ITeleformUser | null>;
  findByTeleformId(teleformUserId: number): Promise<ITeleformUser | null>;
  findByMobileNumber(mobileNumber: string): Promise<ITeleformUser | null>;
  findAll(filters?: ITeleformUserFilters): Promise<ITeleformUser[]>;
  getAllTelecallingGroups(): Promise<Array<{ id: number; telecalling_group_id: number; telecalling_group_name: string; user_count: number }>>;
  getAllStates(): Promise<Array<{ id: number; state_name: string; status: number }>>;
  update(id: number, data: IUpdateTeleformUserData): Promise<ITeleformUser>;
  delete(id: number): Promise<void>;
  count(filters?: ITeleformUserFilters): Promise<number>;
  verify(verification: ITeleformUserVerification): Promise<ITeleformUser | null>;
}
