/**
 * Team Registration New Service
 * Business logic for creating new team registrations
 */

import { logger } from '@/utils/logger';
import { ITeamRegistrationNewService, ITeamRegistrationNewRepository, ITeamRegistrationNew, ITeamRegistrationUpdate, ITeamRegistrationUpdateResult, IReQCToggleResult } from '@/interfaces/team-registration-new.interfaces';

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

  /**
   * Get team registration by agency ID
   */
  async getTeamRegistrationById(agencyId: number): Promise<ITeamRegistrationUpdate | null> {
    try {
      return await this.teamRegistrationNewRepository.getTeamRegistrationById(agencyId);
    } catch (error) {
      logger.error('Error in getTeamRegistrationById service:', { error, agencyId });
      throw error;
    }
  }

  /**
   * Update team registration
   */
  async updateTeamRegistration(agencyId: number, registration: ITeamRegistrationUpdate): Promise<ITeamRegistrationUpdateResult> {
    try {
      return await this.teamRegistrationNewRepository.updateTeamRegistration(agencyId, registration);
    } catch (error) {
      logger.error('Error in updateTeamRegistration service:', { error, agencyId, registration });
      throw error;
    }
  }

  /**
   * Toggle Re-QC status for agency
   */
  async toggleReQCStatus(agencyId: number, dataSendForReQC: number): Promise<IReQCToggleResult> {
    try {
      // Validate Re-QC status value
      if (![1, 2].includes(dataSendForReQC)) {
        throw new Error('Invalid Re-QC status value. Must be 1 (Enable) or 2 (Disable)');
      }

      return await this.teamRegistrationNewRepository.toggleReQCStatus(agencyId, dataSendForReQC);
    } catch (error) {
      logger.error('Error in toggleReQCStatus service:', { error, agencyId, dataSendForReQC });
      throw error;
    }
  }
}
