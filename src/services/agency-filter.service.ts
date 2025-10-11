/**
 * Agency Filter Service
 * Handles agency-based data filtering for role_id = 3 users
 */

import { logger } from '@/utils/logger';
import { getSelectedAgencyId } from '@/controllers/agency-selection.controller';

export class AgencyFilterService {
  
  /**
   * Get agency filter condition for SQL queries
   * For role_id = 3 users, returns agency filter condition
   * For other users, returns no filter (all data)
   */
  async getAgencyFilterCondition(roleId?: number, selectedAgencyId?: number): Promise<{ condition: string; params: any[] } | null> {
    try {
      // Only apply agency filtering for role_id = 3
      if (roleId !== 3) {
        return null;
      }

      // If no agency is selected, return no filter (show all data)
      if (!selectedAgencyId || selectedAgencyId === 0) {
        return null;
      }

      // Return agency filter condition
      return {
        condition: 'AND i.agency_id = ?',
        params: [selectedAgencyId]
      };
    } catch (error) {
      logger.error('AgencyFilterService: Error getting agency filter condition', { error, roleId, selectedAgencyId });
      return null;
    }
  }

  /**
   * Get agency filter condition for queries without interview table alias
   */
  async getAgencyFilterConditionNoAlias(roleId?: number, selectedAgencyId?: number): Promise<{ condition: string; params: any[] } | null> {
    try {
      // Only apply agency filtering for role_id = 3
      if (roleId !== 3) {
        return null;
      }

      // If no agency is selected, return no filter (show all data)
      if (!selectedAgencyId || selectedAgencyId === 0) {
        return null;
      }

      // Return agency filter condition without alias
      return {
        condition: 'AND agency_id = ?',
        params: [selectedAgencyId]
      };
    } catch (error) {
      logger.error('AgencyFilterService: Error getting agency filter condition (no alias)', { error, roleId, selectedAgencyId });
      return null;
    }
  }

  /**
   * Get selected agency ID from agency selection controller
   */
  async getSelectedAgencyId(userId?: number): Promise<number | null> {
    try {
      if (!userId) {
        return null;
      }
      
      const selectedAgencyId = getSelectedAgencyId(userId);
      logger.info('AgencyFilterService: Retrieved selected agency ID', { userId, selectedAgencyId });
      return selectedAgencyId;
    } catch (error) {
      logger.error('AgencyFilterService: Error getting selected agency ID', { error, userId });
      return null;
    }
  }
}
