import { CatiTeamsRepository } from '../../repositories/cati/teams.repository';
import { ICatiTeamsService, ICreateCatiTeam, IUpdateCatiTeam, ICatiTeam, IPagedCatiTeamList } from '../../interfaces/cati-teams.interface';
const bcrypt = require('bcrypt');

export class CatiTeamsService implements ICatiTeamsService {
  private repo: CatiTeamsRepository;

  constructor() {
    this.repo = new CatiTeamsRepository();
  }

  async list(search?: string, page?: number, limit?: number): Promise<IPagedCatiTeamList> {
    return await this.repo.list(search, page, limit);
  }

  async getById(id: number): Promise<ICatiTeam> {
    const team = await this.repo.findById(id);
    if (!team) throw new Error('Team not found');
    return team;
  }

  async create(data: ICreateCatiTeam, createdBy: number): Promise<ICatiTeam> {
    // Check username (unique_id) uniqueness
    const existing = await this.repo.findByUniqueId(data.username);
    if (existing) throw new Error('Username already exists');

    const hashed = await bcrypt.hash(data.password, 12);

    return await this.repo.create({ ...data, password: hashed }, createdBy);
  }

  async update(id: number, data: Partial<IUpdateCatiTeam>): Promise<ICatiTeam> {
    // If password provided, hash it
    if (data.password) {
      const hashed = await bcrypt.hash(data.password, 12);
      data.password = hashed;
    }

    return await this.repo.update(id, data);
  }
}

export default new CatiTeamsService();
