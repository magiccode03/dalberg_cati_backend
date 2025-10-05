/**
 * QC User Registration Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for QC user registration functionality
 */

import { 
  IQCUserRegistrationRepository,
  IQCUserRegistrationResponse,
  IQCUser,
  IQCUserStatistics,
  IQCUserFilters,
  IQCUserUpdate,
  IQCUserUpdateResult,
  IQCUserCreateResult
} from '@/interfaces/dataquality/qc-user-registration.interfaces';
import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate, executeAnalyticsInsert } from '@/database/analytics';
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

  async getQCUserById(qcUserId: number): Promise<IQCUser | null> {
    try {
      // Get QC user by ID with AC assignments
      const query = `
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
        WHERE qu.id = ?
        GROUP BY qu.id, qu.qc_id, qu.name, qu.mobile_number, qu.audio, qu.gps, qu.tele, qu.agency_id, qu.status, qu.clientaudiocheck, qu.created_at, qu.updated_at, qa.agency_name
      `;

      const result = await executeAnalyticsQueryOne<any>(query, [qcUserId]);

      if (!result) {
        return null;
      }

      // Create access permissions object
      const accessPermissions = {
        audio_qc: result.audio === 1,
        gps_qc: result.gps === 1,
        tele_qc: result.tele === 1,
        rechecking: result.clientaudiocheck === 1
      };

      // Create QC user object
      const qcUser: IQCUser = {
        id: result.id,
        qc_id: result.qc_id,
        name: result.name || '',
        mobile_number: result.mobile_number || '',
        audio: result.audio || 0,
        gps: result.gps || 0,
        tele: result.tele || 0,
        agency_id: result.agency_id || 0,
        status: result.status === 1 ? 'Active' : 'Inactive',
        clientaudiocheck: result.clientaudiocheck || 0,
        access_permissions: accessPermissions,
        assigned_ac_count: result.assigned_ac_count || 0,
        assigned_ac_interviewers: result.assigned_ac_interviewers || '',
        created_at: result.created_at || '',
        updated_at: result.updated_at || ''
      };

      return qcUser;
    } catch (error) {
      this.logError('getQCUserById', error);
      throw error;
    }
  }

  async updateQCUser(qcUserId: number, updateData: IQCUserUpdate): Promise<IQCUserUpdateResult> {
    try {
      // First, check if QC user exists
      const checkQuery = `
        SELECT id, qc_id, name, mobile_number, status, audio, gps, tele, clientaudiocheck
        FROM qc_user 
        WHERE id = ?
      `;
      
      const existingUser = await executeAnalyticsQueryOne<any>(checkQuery, [qcUserId]);
      
      if (!existingUser) {
        return {
          success: false,
          message: 'QC user not found'
        };
      }

      // Check if QC ID is being changed and if the new QC ID already exists
      if (updateData.qc_id !== existingUser.qc_id) {
        const qcIdCheckQuery = `
          SELECT COUNT(*) as count 
          FROM qc_user 
          WHERE qc_id = ? AND id != ?
        `;
        
        const qcIdCheck = await executeAnalyticsQueryOne<any>(qcIdCheckQuery, [updateData.qc_id, qcUserId]);
        
        if (qcIdCheck.count > 0) {
          return {
            success: false,
            message: 'QC ID already exists. Please choose a different QC ID.'
          };
        }
      }

      // Update QC user
      const updateQuery = `
        UPDATE qc_user 
        SET 
          qc_id = ?,
          name = ?,
          mobile_number = ?,
          status = ?,
          audio = ?,
          gps = ?,
          tele = ?,
          clientaudiocheck = ?
        WHERE id = ?
      `;

      const updateParams = [
        updateData.qc_id,
        updateData.name,
        updateData.mobile_number,
        updateData.status,
        updateData.audio || 0,
        updateData.gps || 0,
        updateData.tele || 0,
        updateData.clientaudiocheck || 0,
        qcUserId
      ];

      const updateResult = await executeAnalyticsUpdate(updateQuery, updateParams);

      if (updateResult.affectedRows === 0) {
        return {
          success: false,
          message: 'Failed to update QC user'
        };
      }

      // Get updated user data
      const updatedUserQuery = `
        SELECT 
          id, qc_id, name, mobile_number, status, audio, gps, tele, clientaudiocheck
        FROM qc_user 
        WHERE id = ?
      `;
      
      const updatedUser = await executeAnalyticsQueryOne<any>(updatedUserQuery, [qcUserId]);

      return {
        success: true,
        message: 'QC user updated successfully',
        data: {
          id: updatedUser.id,
          qc_id: updatedUser.qc_id,
          name: updatedUser.name,
          mobile_number: updatedUser.mobile_number,
          status: updatedUser.status,
          audio: updatedUser.audio,
          gps: updatedUser.gps,
          tele: updatedUser.tele,
          clientaudiocheck: updatedUser.clientaudiocheck
        }
      };
    } catch (error) {
      this.logError('updateQCUser', error);
      throw error;
    }
  }

  async createQCUser(createData: IQCUserUpdate): Promise<IQCUserCreateResult> {
    try {
      // Check if QC ID already exists
      const qcIdCheckQuery = `
        SELECT COUNT(*) as count 
        FROM qc_user 
        WHERE qc_id = ?
      `;
      
      const qcIdCheck = await executeAnalyticsQueryOne<any>(qcIdCheckQuery, [createData.qc_id]);
      
      if (qcIdCheck.count > 0) {
        return {
          success: false,
          message: 'QC ID already exists. Please choose a different QC ID.'
        };
      }

      // Create QC user
      const insertQuery = `
        INSERT INTO qc_user (
          qc_id,
          name,
          mobile_number,
          status,
          audio,
          gps,
          tele,
          clientaudiocheck
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const insertParams = [
        createData.qc_id,
        createData.name,
        createData.mobile_number,
        createData.status,
        createData.audio || 0,
        createData.gps || 0,
        createData.tele || 0,
        createData.clientaudiocheck || 0
      ];

      const insertResult = await executeAnalyticsInsert(insertQuery, insertParams);

      if (insertResult.affectedRows === 0) {
        return {
          success: false,
          message: 'Failed to create QC user'
        };
      }

      // Get created user data
      const createdUserQuery = `
        SELECT 
          id, qc_id, name, mobile_number, status, audio, gps, tele, clientaudiocheck
        FROM qc_user 
        WHERE id = ?
      `;
      
      const createdUser = await executeAnalyticsQueryOne<any>(createdUserQuery, [insertResult.insertId]);

      return {
        success: true,
        message: 'QC user created successfully',
        data: {
          id: createdUser.id,
          qc_id: createdUser.qc_id,
          name: createdUser.name,
          mobile_number: createdUser.mobile_number,
          status: createdUser.status,
          audio: createdUser.audio,
          gps: createdUser.gps,
          tele: createdUser.tele,
          clientaudiocheck: createdUser.clientaudiocheck
        }
      };
    } catch (error) {
      this.logError('createQCUser', error);
      throw error;
    }
  }
}
