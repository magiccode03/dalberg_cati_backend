/**
 * QC User Registration Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for QC user registration functionality
 */

import { 
  IQCUserRegistrationRepository,
  IQCUserRegistrationResponse,
  IQCUser,
  IQCUserStatistics,
  IQCUserFilters
} from '@/interfaces/dataquality/qc-user-registration.interfaces';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { BaseRepository } from '../base.repository';

export class QCUserRegistrationRepository extends BaseRepository implements IQCUserRegistrationRepository {
  
  async getQCUserRegistration(filters?: IQCUserFilters): Promise<IQCUserRegistrationResponse> {
    try {
      // Build the main query with filters
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Default filter: only active users (status = 1)
      whereConditions.push('qu.status = 1');
      
      // Apply filters if provided
      if (filters?.qc_id) {
        whereConditions.push('qu.qc_id = ?');
        queryParams.push(filters.qc_id);
      }
      
      if (filters?.name) {
        whereConditions.push('qu.name LIKE ?');
        queryParams.push(`%${filters.name}%`);
      }
      
      if (filters?.mobile_number) {
        whereConditions.push('qu.mobile_number LIKE ?');
        queryParams.push(`%${filters.mobile_number}%`);
      }
      
      if (filters?.status !== undefined) {
        whereConditions.push('qu.status = ?');
        queryParams.push(filters.status);
      }
      
      if (filters?.gps !== undefined) {
        whereConditions.push('qu.gps = ?');
        queryParams.push(filters.gps);
      }
      
      if (filters?.audio !== undefined) {
        whereConditions.push('qu.audio = ?');
        queryParams.push(filters.audio);
      }
      
      if (filters?.clientaudiocheck !== undefined) {
        whereConditions.push('qu.clientaudiocheck = ?');
        queryParams.push(filters.clientaudiocheck);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Main query to get QC users with AC assignments
      const mainQuery = `
        SELECT 
          qu.id,
          qu.qc_id,
          qu.name,
          qu.mobile_number,
          qu.audio,
          qu.gps,
          qu.tele,
          qu.agency_id,
          qu.status,
          qu.clientaudiocheck,
          qu.created_at,
          qu.updated_at,
          qa.agency_name,
          GROUP_CONCAT(DISTINCT CONCAT(quai.ac_code, ':', quai.interviewer_id) SEPARATOR ',') as assigned_ac_interviewers,
          COUNT(DISTINCT quai.ac_code) as assigned_ac_count
        FROM qc_user qu
        LEFT JOIN qc_agency qa ON qu.agency_id = qa.id
        LEFT JOIN qc_user_ac_interviewer quai ON qu.qc_id = quai.qc_user_id AND quai.status = 1
        ${whereClause}
        GROUP BY qu.id, qu.qc_id, qu.name, qu.mobile_number, qu.audio, qu.gps, qu.tele, qu.agency_id, qu.status, qu.clientaudiocheck, qu.created_at, qu.updated_at, qa.agency_name
        ORDER BY qu.qc_id ASC
      `;

      const results = await executeAnalyticsQuery<any>(mainQuery, queryParams);

      // Process the results to create QC users
      const qcUsers: IQCUser[] = results.map((row: any) => {
        // Create access permissions object
        const accessPermissions = {
          audio_qc: row.audio === 1,
          gps_qc: row.gps === 1,
          tele_qc: row.tele === 1,
          rechecking: row.clientaudiocheck === 1
        };

        // Create QC user
        const qcUser: IQCUser = {
          id: row.id,
          qc_id: row.qc_id,
          name: row.name || '',
          mobile_number: row.mobile_number || '',
          audio: row.audio || 0,
          gps: row.gps || 0,
          tele: row.tele || 0,
          agency_id: row.agency_id || 0,
          status: row.status === 1 ? 'Active' : 'Inactive',
          clientaudiocheck: row.clientaudiocheck || 0,
          access_permissions: accessPermissions,
          assigned_ac_count: row.assigned_ac_count || 0,
          assigned_ac_interviewers: row.assigned_ac_interviewers || '',
          created_at: row.created_at || '',
          updated_at: row.updated_at || ''
        };

        return qcUser;
      });

      // Build statistics query with proper column references (no table aliases)
      const statisticsWhereConditions: string[] = [];
      const statisticsQueryParams: any[] = [];

      // Default filter: only active users (status = 1)
      statisticsWhereConditions.push('status = 1');
      
      // Apply filters if provided (without table aliases)
      if (filters?.qc_id) {
        statisticsWhereConditions.push('qc_id = ?');
        statisticsQueryParams.push(filters.qc_id);
      }
      
      if (filters?.name) {
        statisticsWhereConditions.push('name LIKE ?');
        statisticsQueryParams.push(`%${filters.name}%`);
      }
      
      if (filters?.mobile_number) {
        statisticsWhereConditions.push('mobile_number LIKE ?');
        statisticsQueryParams.push(`%${filters.mobile_number}%`);
      }
      
      if (filters?.status !== undefined) {
        statisticsWhereConditions.push('status = ?');
        statisticsQueryParams.push(filters.status);
      }
      
      if (filters?.gps !== undefined) {
        statisticsWhereConditions.push('gps = ?');
        statisticsQueryParams.push(filters.gps);
      }
      
      if (filters?.audio !== undefined) {
        statisticsWhereConditions.push('audio = ?');
        statisticsQueryParams.push(filters.audio);
      }
      
      if (filters?.clientaudiocheck !== undefined) {
        statisticsWhereConditions.push('clientaudiocheck = ?');
        statisticsQueryParams.push(filters.clientaudiocheck);
      }

      const statisticsWhereClause = statisticsWhereConditions.length > 0 ? `WHERE ${statisticsWhereConditions.join(' AND ')}` : '';

      // Get statistics
      const statisticsQuery = `
        SELECT 
          COUNT(*) as total_users,
          SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as active_users,
          SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as inactive_users,
          SUM(CASE WHEN audio = 1 THEN 1 ELSE 0 END) as audio_qc_users,
          SUM(CASE WHEN gps = 1 THEN 1 ELSE 0 END) as gps_qc_users,
          SUM(CASE WHEN clientaudiocheck = 1 THEN 1 ELSE 0 END) as rechecking_users
        FROM qc_user
        ${statisticsWhereClause}
      `;

      const statisticsResult = await executeAnalyticsQueryOne<any>(statisticsQuery, statisticsQueryParams);
      
      const statistics: IQCUserStatistics = {
        total_users: statisticsResult?.total_users || 0,
        active_users: statisticsResult?.active_users || 0,
        inactive_users: statisticsResult?.inactive_users || 0,
        audio_qc_users: statisticsResult?.audio_qc_users || 0,
        gps_qc_users: statisticsResult?.gps_qc_users || 0,
        rechecking_users: statisticsResult?.rechecking_users || 0
      };

      // Create pagination info
      const pagination = {
        total_count: qcUsers.length,
        page_count: 1,
        current_page: 1,
        per_page: qcUsers.length
      };

      return {
        qc_users: qcUsers,
        statistics,
        filters_applied: filters,
        pagination
      };
    } catch (error) {
      this.logError('getQCUserRegistration', error);
      throw error;
    }
  }
}
