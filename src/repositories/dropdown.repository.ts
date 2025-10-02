import { executeAnalyticsQuery } from '@/database/analytics';
import { executeQuery } from '@/database/mysql';
import {
  AgencyDBResult,
  ACDBResult,
  PollingStationDBResult,
  UserDBResult,
  InterviewerDBResult,
  AgencyDropdownResponse,
  ACListDropdownResponse,
  PollingStationDropdownResponse,
  UserDropdownResponse,
  InterviewerDropdownResponse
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
        SELECT id, name as agency_name 
        FROM agency 
        ORDER BY name ASC
      `;
      
      const results = await executeQuery<AgencyDBResult>(query, []);
      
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
   * Get all Assembly Constituencies
   */
  async getACList(): Promise<ACListDropdownResponse> {
    try {
      const query = `
        SELECT ac_code, ac_name 
        FROM master_ac 
        ORDER BY ac_code ASC
      `;
      
      const results = await executeAnalyticsQuery<ACDBResult>(query, []);
      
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
   * Get all polling stations
   */
  async getPollingStations(): Promise<PollingStationDropdownResponse> {
    try {
      const query = `
        SELECT DISTINCT polling_station_no, polling_station_name
        FROM master_polling_station
        ORDER BY polling_station_no ASC
      `;
      
      const results = await executeAnalyticsQuery<PollingStationDBResult>(query, []);
      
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
   * Get all users
   */
  async getUsers(): Promise<UserDropdownResponse> {
    try {
      const query = `
        SELECT DISTINCT user_id
        FROM interview
        WHERE user_id IS NOT NULL
        ORDER BY user_id ASC
      `;
      
      const results = await executeAnalyticsQuery<UserDBResult>(query, []);
      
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
   * Get all interviewers
   */
  async getInterviewers(): Promise<InterviewerDropdownResponse> {
    try {
      const query = `
        SELECT DISTINCT interviewer_id
        FROM interview
        WHERE interviewer_id IS NOT NULL
        ORDER BY interviewer_id ASC
      `;
      
      const results = await executeAnalyticsQuery<InterviewerDBResult>(query, []);
      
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
}
