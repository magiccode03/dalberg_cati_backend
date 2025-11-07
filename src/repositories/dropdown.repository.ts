import { executeAnalyticsQuery } from '@/database/analytics';
import { executeQuery } from '@/database/mysql';
import {
  AgencyDBResult,
  ACDBResult,
  PollingStationDBResult,
  UserDBResult,
  InterviewerDBResult,
  QCAgencyDBResult,
  QCUserDBResult,
  AgencyDropdownResponse,
  ACListDropdownResponse,
  PollingStationDropdownResponse,
  UserDropdownResponse,
  InterviewerDropdownResponse,
  QCAgencyDropdownResponse,
  QCUserDropdownResponse
} from '@/interfaces/dropdown.interfaces';

/**
 * Dropdown Repository
 * Handles database operations for dropdown data
 * Based on interview_log_related_api.md specifications
 */
export class DropdownRepository {

  /**
   * Get all agencies for agency filter dropdown
   */
  async getAgencies(): Promise<AgencyDropdownResponse> {
    try {
      const query = `
        SELECT id, agency_name 
        FROM agency 
        ORDER BY agency_name ASC
      `;
      
      const results = await executeAnalyticsQuery<AgencyDBResult>(query, []);
      
      // Transform to key-value object
      const data: Record<string, string> = {};
      results.forEach(row => {
        data[row.id.toString()] = row.agency_name;
      });

      return {
        status: 'success',
        data
      };
    } catch (error) {
      console.error('Error getting agencies:', error);
      throw new Error('Failed to retrieve agencies');
    }
  }

  /**
   * Get all Assembly Constituencies (filtered by agency_id if provided)
   */
  async getACList(agencyId?: number | null): Promise<ACListDropdownResponse> {
    try {
      let query = `
        SELECT ac_code, ac_name 
        FROM master_ac 
        WHERE ac_code != 0
      `;
      
      const params: any[] = [];
      
      // Filter by agency_id if provided
      if (agencyId !== undefined && agencyId !== null) {
        query += ` AND agency_id = ?`;
        params.push(agencyId);
      }
      
      query += ` ORDER BY ac_code ASC`;
      
      const results = await executeAnalyticsQuery<ACDBResult>(query, params);
      
      // Transform to key-value object
      const data: Record<string, string> = {};
      results.forEach(row => {
        data[row.ac_code.toString()] = row.ac_name;
      });

      return {
        status: 'success',
        data
      };
    } catch (error) {
      console.error('Error getting AC list:', error);
      throw new Error('Failed to retrieve AC list');
    }
  }

  /**
   * Get polling stations (filtered by ac_code if provided)
   */
  async getPollingStations(acCode?: number | null): Promise<PollingStationDropdownResponse> {
    try {
      let query = `
        SELECT DISTINCT polling_station_no, polling_station_name
        FROM master_polling_station
        WHERE 1=1
      `;
      
      const params: any[] = [];
      
      // Filter by ac_code if provided
      if (acCode !== undefined && acCode !== null) {
        query += ` AND ac_code = ?`;
        params.push(acCode);
      }
      
      query += ` ORDER BY polling_station_no ASC`;
      
      const results = await executeAnalyticsQuery<PollingStationDBResult>(query, params);
      
      // Transform to key-value object
      const data: Record<string, string> = {};
      results.forEach(row => {
        data[row.polling_station_no.toString()] = row.polling_station_name;
      });

      return {
        status: 'success',
        data
      };
    } catch (error) {
      console.error('Error getting polling stations:', error);
      throw new Error('Failed to retrieve polling stations');
    }
  }

  /**
   * Get all users (filtered by agency if provided)
   */
  async getUsers(agencyId?: number | null, isPpmUser?: boolean): Promise<UserDropdownResponse> {
    try {
      let query = `
        SELECT DISTINCT i.user_id
        FROM interview i
        WHERE i.user_id IS NOT NULL
      `;
      
      const params: any[] = [];
      
      // Add agency filter if provided - same approach as reports
      if (!isPpmUser && agencyId !== undefined && agencyId !== null) {
        query += ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ?)`;
        params.push(agencyId);
      }
      
      query += ` ORDER BY i.user_id ASC`;
      
      const results = await executeAnalyticsQuery<UserDBResult>(query, params);
      
      // Transform to key-value object (user_id as both key and value)
      const data: Record<string, string> = {};
      results.forEach(row => {
        data[row.user_id] = row.user_id;
      });

      return {
        status: 'success',
        data
      };
    } catch (error) {
      console.error('Error getting users:', error);
      throw new Error('Failed to retrieve users');
    }
  }

  /**
   * Get all interviewers (filtered by agency if provided)
   */
  async getInterviewers(agencyId?: number | null, isPpmUser?: boolean): Promise<InterviewerDropdownResponse> {
    try {
      let query = `
        SELECT DISTINCT i.interviewer_id
        FROM interview i
        WHERE i.interviewer_id IS NOT NULL
      `;
      
      const params: any[] = [];
      
      // Add agency filter if provided - same approach as reports
      if (!isPpmUser && agencyId !== undefined && agencyId !== null) {
        query += ` AND i.ac_code IN (SELECT ac_code FROM master_ac WHERE agency_id = ?)`;
        params.push(agencyId);
      }
      
      query += ` ORDER BY i.interviewer_id ASC`;
      
      const results = await executeAnalyticsQuery<InterviewerDBResult>(query, params);
      
      // Transform to key-value object (interviewer_id as both key and value)
      const data: Record<string, string> = {};
      results.forEach(row => {
        data[row.interviewer_id] = row.interviewer_id;
      });

      return {
        status: 'success',
        data
      };
    } catch (error) {
      console.error('Error getting interviewers:', error);
      throw new Error('Failed to retrieve interviewers');
    }
  }

  /**
   * Get all QC agencies for QC agency filter dropdown
   */
  async getQCAgencies(): Promise<QCAgencyDropdownResponse> {
    try {
      const query = `
        SELECT id, agency_name, username 
        FROM qc_agency 
        WHERE status = 1
        ORDER BY agency_name ASC
      `;
      
      const results = await executeAnalyticsQuery<QCAgencyDBResult>(query, []);
      
      // Transform to key-value object with formatted display text
      const data: Record<string, string> = {};
      results.forEach(row => {
        // Format: "Agency Name (Username)" or just "Agency Name" if no username
        const displayText = row.username 
          ? `${row.agency_name} (${row.username})`
          : row.agency_name;
        data[row.id.toString()] = displayText;
      });

      return {
        status: 'success',
        data
      };
    } catch (error) {
      console.error('Error getting QC agencies:', error);
      throw new Error('Failed to retrieve QC agencies');
    }
  }

  /**
   * Get all QC users for QC user filter dropdown
   */
  async getQCUsers(): Promise<QCUserDropdownResponse> {
    try {
      const query = `
        SELECT qc_id, name 
        FROM qc_user 
        WHERE status = 1
        ORDER BY qc_id ASC
      `;
      
      const results = await executeAnalyticsQuery<QCUserDBResult>(query, []);
      
      // Transform to key-value object (qc_id as key, name as value)
      const data: Record<string, string> = {};
      results.forEach(row => {
        data[row.qc_id.toString()] = row.name;
      });

      return {
        status: 'success',
        data
      };
    } catch (error) {
      console.error('Error getting QC users:', error);
      throw new Error('Failed to retrieve QC users');
    }
  }
}
