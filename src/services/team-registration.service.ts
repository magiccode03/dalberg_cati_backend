/**
 * Team Registration Service
 * 
 * Business logic layer for Team Registration operations
 */

import { logger } from '@/utils/logger';
import { 
  ITeamRegistrationSearch, 
  ITeamRegistrationList,
  ITeamRegistrationFilters,
  ITeamRegistrationService,
  ITeamRegistrationRepository
} from '@/interfaces/team-registration.interfaces';

export class TeamRegistrationService implements ITeamRegistrationService {
  constructor(private teamRegistrationRepository: ITeamRegistrationRepository) {}

  async getTeamRegistrationList(searchParams: ITeamRegistrationSearch): Promise<ITeamRegistrationList> {
    try {
      // Set default pagination values
      const params = {
        page: 1,
        limit: 20,
        ...searchParams
      };

      return await this.teamRegistrationRepository.getTeamRegistrationList(params);
    } catch (error) {
      logger.error('Error in getTeamRegistrationList service:', { error, searchParams });
      throw error;
    }
  }

  async getTeamRegistrationFilters(): Promise<ITeamRegistrationFilters> {
    try {
      return await this.teamRegistrationRepository.getTeamRegistrationFilters();
    } catch (error) {
      logger.error('Error in getTeamRegistrationFilters service:', { error });
      throw error;
    }
  }
}
