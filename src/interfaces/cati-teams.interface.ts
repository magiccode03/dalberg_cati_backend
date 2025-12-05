/**
 * Create CATI Team Request
 * Used when creating a new CATI team (user)
 */
export interface ICreateCatiTeam {
  name: string;
  username: string; // maps to unique_id in user table
  password: string;
  role_id?: number;
  group?: number | null;
  is_active?: number | boolean;
}

/**
 * Update CATI Team Request
 * Used when updating an existing CATI team
 */
export interface IUpdateCatiTeam {
  name?: string;
  username?: string;
  password?: string;
  role_id?: number;
  group?: number | null;
  is_active?: number | boolean;
}

/**
 * CATI Team Response
 * Returned from repository/service methods
 */
export interface ICatiTeam {
  id: number;
  username: string; // unique_id from DB
  email?: string | null;
  name?: string | null;
  lastName?: string | null;
  portalSlug?: string | null;
  roleId?: number | null;
  group?: number | null;
  isActive?: boolean;
  totalCallers?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/**
 * Paged CATI Team List
 * List response with pagination metadata
 */
export interface IPagedCatiTeamList {
  data: ICatiTeam[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * CATI Teams Repository Interface
 * Defines database operations contract
 */
export interface ICatiTeamsRepository {
  list(search?: string, page?: number, limit?: number): Promise<IPagedCatiTeamList>;
  findById(id: number): Promise<ICatiTeam | null>;
  findByUniqueId(uniqueId: string): Promise<{ id: number; unique_id: string; email: string } | null>;
  create(data: ICreateCatiTeam, createdBy: number): Promise<ICatiTeam>;
  update(id: number, data: Partial<IUpdateCatiTeam>): Promise<ICatiTeam>;
}

/**
 * CATI Teams Service Interface
 * Defines business logic contract
 */
export interface ICatiTeamsService {
  list(search?: string, page?: number, limit?: number): Promise<IPagedCatiTeamList>;
  getById(id: number): Promise<ICatiTeam>;
  create(data: ICreateCatiTeam, createdBy: number): Promise<ICatiTeam>;
  update(id: number, data: Partial<IUpdateCatiTeam>): Promise<ICatiTeam>;
}

export default ICatiTeam;
