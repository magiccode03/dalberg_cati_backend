/**
 * Master AC Index Service - Simplified Version
 * Business logic for Master AC Index management with interview statistics
 * Returns only 6 fields: ac_code, ac_name, agency_id, agency_name, total_interview, valid_interview
 */

import { 
  IMasterACIndexService, 
  IMasterACIndexRepository, 
  IMasterACIndex, 
  IMasterACIndexSearch, 
  IMasterACIndexList, 
  IMasterACIndexFilters
} from '@/interfaces/master-ac-index.interfaces';
import { logger } from '@/utils/logger';

export class MasterACIndexService implements IMasterACIndexService {
  constructor(private masterACIndexRepository: IMasterACIndexRepository) {}

  async getMasterACIndexList(searchParams: IMasterACIndexSearch): Promise<IMasterACIndexList> {
    try {
      const result = await this.masterACIndexRepository.getMasterACIndexList(searchParams);
      return result;
    } catch (error) {
      logger.error('Error in getMasterACIndexList service:', { error, searchParams });
      throw error;
    }
  }

  async getMasterACIndexFilters(): Promise<IMasterACIndexFilters> {
    try {
      return await this.masterACIndexRepository.getMasterACIndexFilters();
    } catch (error) {
      logger.error('Error in getMasterACIndexFilters service:', { error });
      throw error;
    }
  }

  async getMasterACIndexSearch(searchParams: { agency_id?: number, ac_code?: number, page: number, limit: number }): Promise<IMasterACIndexList> {
    try {
      return await this.masterACIndexRepository.getMasterACIndexSearch(searchParams);
    } catch (error) {
      logger.error('Error in getMasterACIndexSearch service:', { error, searchParams });
      throw error;
    }
  }

  async getMasterACForUpdate(ac_code: number): Promise<IMasterACIndex | null> {
    try {
      return await this.masterACIndexRepository.getMasterACForUpdate(ac_code);
    } catch (error) {
      logger.error('Error in getMasterACForUpdate service:', { error, ac_code });
      throw error;
    }
  }

  async updateMasterAC(ac_code: number, agency_id: number): Promise<boolean> {
    try {
      return await this.masterACIndexRepository.updateMasterAC(ac_code, agency_id);
    } catch (error) {
      logger.error('Error in updateMasterAC service:', { error, ac_code, agency_id });
      throw error;
    }
  }

  /**
   * Update agency assignment for a specific AC
   */
  async updateMasterACIndexAgency(ac_code: number, agency_id: number): Promise<boolean> {
    try {
      return await this.masterACIndexRepository.updateMasterACIndexAgency(ac_code, agency_id);
    } catch (error) {
      logger.error('Error in updateMasterACIndexAgency service:', { error, ac_code, agency_id });
      throw error;
    }
  }
}
