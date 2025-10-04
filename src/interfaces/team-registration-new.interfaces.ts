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

export interface ITeamRegistrationNewRepository {
  createNewRegistration(registration: ITeamRegistrationNew): Promise<{ agencyId: number; userId: number }>;
  getQCAgencies(): Promise<Array<{ id: number; agency_name: string; username: string }>>;
}

export interface ITeamRegistrationNewService {
  createNewRegistration(registration: ITeamRegistrationNew): Promise<{ agencyId: number; userId: number }>;
  getQCAgencies(): Promise<Array<{ id: number; agency_name: string; username: string }>>;
}
