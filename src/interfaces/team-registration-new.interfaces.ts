export interface ITeamRegistrationNew {
  // Agency table fields (analytics database)
  agency_name: string;
  qc_agency_id: number;
  show_second_level_column: number; // 1 = Yes, 2 = No
  status: number; // 1 = Active, 0 = Inactive
  qa_id: number;

  // Users table fields (main database)
  unique_id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface ITeamRegistrationUpdate {
  // Agency table fields (analytics database)
  agency_name: string;
  qc_agency_id: number;
  show_second_level_column: number; // 1 = Yes, 2 = No
  status: number; // 1 = Active, 0 = Inactive
  qa_id: number;

  // Users table fields (main database)
  unique_id: string;
  first_name: string;
  last_name: string;
  email: string;
  password?: string; // Optional for updates
}

export interface ITeamRegistrationUpdateResult {
  agencyId: number;
  userId: number;
  agency_name: string;
  unique_id: string;
  message: string;
}

export interface IReQCToggle {
  agency_id: number;
  data_send_for_reqc: number; // 1 = Enable, 2 = Disable
}

export interface IReQCToggleResult {
  agencyId: number;
  data_send_for_reqc: number;
  message: string;
}

export interface ITeamRegistrationNewRepository {
  createNewRegistration(registration: ITeamRegistrationNew): Promise<{ agencyId: number; userId: number }>;
  getQCAgencies(): Promise<Array<{ id: number; agency_name: string; username: string }>>;
  getTeamRegistrationById(agencyId: number): Promise<ITeamRegistrationUpdate | null>;
  updateTeamRegistration(agencyId: number, registration: ITeamRegistrationUpdate): Promise<ITeamRegistrationUpdateResult>;
  toggleReQCStatus(agencyId: number, dataSendForReQC: number): Promise<IReQCToggleResult>;
}

export interface ITeamRegistrationNewService {
  createNewRegistration(registration: ITeamRegistrationNew): Promise<{ agencyId: number; userId: number }>;
  getQCAgencies(): Promise<Array<{ id: number; agency_name: string; username: string }>>;
  getTeamRegistrationById(agencyId: number): Promise<ITeamRegistrationUpdate | null>;
  updateTeamRegistration(agencyId: number, registration: ITeamRegistrationUpdate): Promise<ITeamRegistrationUpdateResult>;
  toggleReQCStatus(agencyId: number, dataSendForReQC: number): Promise<IReQCToggleResult>;
}
