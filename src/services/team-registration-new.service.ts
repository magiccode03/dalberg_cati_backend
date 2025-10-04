/**
 * Team Registration New Service
 * Business logic for creating new team registrations
 */

import { logger } from '@/utils/logger';
import { ITeamRegistrationNewService, ITeamRegistrationNewRepository, ITeamRegistrationNew } from '@/interfaces/team-registration-new.interfaces';

export class TeamRegistrationNewService implements ITeamRegistrationNewService {
  constructor(private teamRegistrationNewRepository: ITeamRegistrationNewRepository) {}

  /**
   * Create new team registration
   */
  async createNewRegistration(registration: ITeamRegistrationNew): Promise<{ agencyId: number; userId: number }> {
    try {
      return await this.teamRegistrationNewRepository.createNewRegistration(registration);
    } catch (error) {
      logger.error('Error in createNewRegistration service:', { error, registration });
      throw error;
    }
  }

  /**
   * Get QC agencies for dropdown
   */
  async getQCAgencies(): Promise<Array<{ id: number; agency_name: string; username: string }>> {
    try {
      return await this.teamRegistrationNewRepository.getQCAgencies();
    } catch (error) {
      logger.error('Error in getQCAgencies service:', { error });
      throw error;
    }
  }
}
