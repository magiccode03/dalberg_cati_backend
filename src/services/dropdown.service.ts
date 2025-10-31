import { DropdownRepository } from '@/repositories/dropdown.repository';
import {
  AgencyDropdownResponse,
  ACListDropdownResponse,
  PollingStationDropdownResponse,
  UserDropdownResponse,
  InterviewerDropdownResponse,
  QCAgencyDropdownResponse,
  QCUserDropdownResponse
} from '@/interfaces/dropdown.interfaces';
import { logger } from '@/utils/logger';

/**
 * Dropdown Service
 * Business logic for dropdown operations
 * Based on interview_log_related_api.md specifications
 */
export class DropdownService {
  private repository: DropdownRepository;

  constructor() {
    this.repository = new DropdownRepository();
  }

  /**
   * Get all agencies for agency filter dropdown
   */
  async getAgencies(): Promise<AgencyDropdownResponse> {
    try {
      logger.info('DropdownService: Getting agencies');
      const result = await this.repository.getAgencies();
      logger.info('DropdownService: Successfully retrieved agencies', { count: Object.keys(result.data).length });
      return result;
    } catch (error) {
      logger.error('DropdownService: Error getting agencies', { error });
      throw error;
    }
  }

  /**
   * Get all Assembly Constituencies (filtered by agency_id if provided)
   */
  async getACList(agencyId?: number | null): Promise<ACListDropdownResponse> {
    try {
      logger.info('DropdownService: Getting AC list', { agencyId });
      const result = await this.repository.getACList(agencyId);
      logger.info('DropdownService: Successfully retrieved AC list', { 
        agencyId,
        count: Object.keys(result.data).length 
      });
      return result;
    } catch (error) {
      logger.error('DropdownService: Error getting AC list', { error, agencyId });
      throw error;
    }
  }

  /**
   * Get polling stations (filtered by ac_code if provided)
   */
  async getPollingStations(acCode?: number | null): Promise<PollingStationDropdownResponse> {
    try {
      logger.info('DropdownService: Getting polling stations', { acCode });
      const result = await this.repository.getPollingStations(acCode);
      logger.info('DropdownService: Successfully retrieved polling stations', { 
        acCode,
        count: Object.keys(result.data).length 
      });
      return result;
    } catch (error) {
      logger.error('DropdownService: Error getting polling stations', { error, acCode });
      throw error;
    }
  }

  /**
   * Get all users (filtered by agency if provided)
   */
  async getUsers(agencyId?: number | null, isPpmUser?: boolean): Promise<UserDropdownResponse> {
    try {
      logger.info('DropdownService: Getting all users', { agencyId, isPpmUser });
      const result = await this.repository.getUsers(agencyId, isPpmUser);
      logger.info('DropdownService: Successfully retrieved all users', { 
        agencyId,
        isPpmUser,
        count: Object.keys(result.data).length 
      });
      return result;
    } catch (error) {
      logger.error('DropdownService: Error getting users', { error, agencyId, isPpmUser });
      throw error;
    }
  }

  /**
   * Get all interviewers (filtered by agency if provided)
   */
  async getInterviewers(agencyId?: number | null, isPpmUser?: boolean): Promise<InterviewerDropdownResponse> {
    try {
      logger.info('DropdownService: Getting all interviewers', { agencyId, isPpmUser });
      const result = await this.repository.getInterviewers(agencyId, isPpmUser);
      logger.info('DropdownService: Successfully retrieved all interviewers', { 
        agencyId,
        isPpmUser,
        count: Object.keys(result.data).length 
      });
      return result;
    } catch (error) {
      logger.error('DropdownService: Error getting interviewers', { error, agencyId, isPpmUser });
      throw error;
    }
  }

  /**
   * Get all QC agencies for QC agency filter dropdown
   */
  async getQCAgencies(): Promise<QCAgencyDropdownResponse> {
    try {
      logger.info('DropdownService: Getting QC agencies');
      const result = await this.repository.getQCAgencies();
      logger.info('DropdownService: Successfully retrieved QC agencies', { count: Object.keys(result.data).length });
      return result;
    } catch (error) {
      logger.error('DropdownService: Error getting QC agencies', { error });
      throw error;
    }
  }

  /**
   * Get all QC users for QC user filter dropdown
   */
  async getQCUsers(): Promise<QCUserDropdownResponse> {
    try {
      logger.info('DropdownService: Getting QC users');
      const result = await this.repository.getQCUsers();
      logger.info('DropdownService: Successfully retrieved QC users', { count: Object.keys(result.data).length });
      return result;
    } catch (error) {
      logger.error('DropdownService: Error getting QC users', { error });
      throw error;
    }
  }
}
