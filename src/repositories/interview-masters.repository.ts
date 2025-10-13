/**
 * Interview Masters Repository
 * Data access layer for interviewer_user table operations
 * Database: convergentview_portal (main database)
 */

import { BaseRepository } from './base.repository';
import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate, executeAnalyticsInsert } from '@/database/analytics';
import { 
  IInterviewMastersRepository,
  IInterviewMaster,
  IInterviewMastersListResponse,
  IInterviewMastersQuery,
  IInterviewMasterStats,
  IInterviewMasterDBResult,
  IInterviewMasterUpdateData,
  IInterviewMasterUpdateResponse,
  IInterviewMasterUpdateForm,
  IEnumeratorUserDBResult,
  IUserACAssignment,
  IUserACAssignmentResult,
  IBulkACAssignmentResponse,
  IInterviewAssignedItem,
  IInterviewAssignedListResponse,
  IInterviewAssignedListQuery
} from '@/interfaces/interview-masters.interfaces';

export class InterviewMastersRepository extends BaseRepository implements IInterviewMastersRepository {
  
  /**
   * Get all interview masters with pagination and filters
   */
  async getInterviewMasters(query: IInterviewMastersQuery): Promise<IInterviewMastersListResponse> {
    try {
      const { page = 1, limit = 20, search, is_active, login_id, fullname } = query;
      const offset = (page - 1) * limit;

      // Build WHERE conditions
      const whereConditions: string[] = [];
      const params: any[] = [];

      if (search) {
        whereConditions.push('(fullname LIKE ? OR login_id LIKE ?)');
        const searchTerm = `%${search}%`;
        params.push(searchTerm, searchTerm);
      }

      if (is_active !== undefined) {
        whereConditions.push('is_active = ?');
        params.push(is_active);
      }

      if (login_id) {
        whereConditions.push('login_id = ?');
        params.push(login_id);
      }

      if (fullname) {
        whereConditions.push('fullname LIKE ?');
        params.push(`%${fullname}%`);
      }

      const whereClause = this.buildWhereClause(whereConditions, []);

      // Get all users first (without pagination to get accurate count)
      const allUsersQuery = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        ${whereClause}
        ORDER BY id ASC
      `;

      const allUsers = await this.executeQuery<IInterviewMasterDBResult>(allUsersQuery, params);

      // Get all assigned user IDs from analytics database
      const assignedUserIdsQuery = `
        SELECT DISTINCT user_id 
        FROM enumerator_user 
        WHERE status = 1
      `;
      const assignedUserIds = await executeAnalyticsQuery<{ user_id: number }>(assignedUserIdsQuery);
      const assignedUserIdSet = new Set(assignedUserIds.map(item => item.user_id));

      // Filter out users with assigned ACs
      const filteredUsers = allUsers.filter(user => !assignedUserIdSet.has(user.id));
      const total = filteredUsers.length;

      // Apply pagination to filtered results
      const data = filteredUsers.slice(offset, offset + limit);

      // Transform data
      const transformedData: IInterviewMaster[] = data.map(item => ({
        id: item.id,
        fullname: item.fullname,
        login_id: item.login_id,
        total_data_submitted: item.total_data_submitted,
        is_active: Boolean(item.is_active),
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      const total_pages = Math.ceil(total / limit);

      this.logInfo('getInterviewMasters', `Retrieved ${data.length} interview masters`, {
        total,
        page,
        limit,
        total_pages
      });

      return {
        total,
        page,
        limit,
        total_pages,
        data: transformedData
      };

    } catch (error) {
      this.logError('getInterviewMasters', error, { query });
      throw error;
    }
  }

  /**
   * Get interview master by ID
   */
  async getInterviewMasterById(id: number): Promise<IInterviewMaster | null> {
    try {
      this.validateId(id, 'Interview Master ID');

      const query = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        WHERE id = ?
      `;

      const result = await this.executeQueryOne<IInterviewMasterDBResult>(query, [id]);

      if (!result) {
        this.logInfo('getInterviewMasterById', `Interview master not found with ID: ${id}`);
        return null;
      }

      const transformed: IInterviewMaster = {
        id: result.id,
        fullname: result.fullname,
        login_id: result.login_id,
        total_data_submitted: result.total_data_submitted,
        is_active: Boolean(result.is_active),
        created_at: result.created_at,
        updated_at: result.updated_at
      };

      this.logInfo('getInterviewMasterById', `Retrieved interview master: ${result.fullname}`, { id });
      return transformed;

    } catch (error) {
      this.logError('getInterviewMasterById', error, { id });
      throw error;
    }
  }

  /**
   * Get interview master by login ID
   */
  async getInterviewMasterByLoginId(login_id: string): Promise<IInterviewMaster | null> {
    try {
      this.validateRequired(login_id, 'Login ID');

      const query = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        WHERE login_id = ?
      `;

      const result = await this.executeQueryOne<IInterviewMasterDBResult>(query, [login_id]);

      if (!result) {
        this.logInfo('getInterviewMasterByLoginId', `Interview master not found with login ID: ${login_id}`);
        return null;
      }

      const transformed: IInterviewMaster = {
        id: result.id,
        fullname: result.fullname,
        login_id: result.login_id,
        total_data_submitted: result.total_data_submitted,
        is_active: Boolean(result.is_active),
        created_at: result.created_at,
        updated_at: result.updated_at
      };

      this.logInfo('getInterviewMasterByLoginId', `Retrieved interview master: ${result.fullname}`, { login_id });
      return transformed;

    } catch (error) {
      this.logError('getInterviewMasterByLoginId', error, { login_id });
      throw error;
    }
  }

  /**
   * Get interview master statistics
   */
  async getInterviewMasterStats(): Promise<IInterviewMasterStats> {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_interviewers,
          SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active_interviewers,
          SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactive_interviewers,
          SUM(total_data_submitted) as total_data_submitted,
          AVG(total_data_submitted) as average_data_per_interviewer
        FROM interviewer_user
      `;

      const result = await this.executeQueryOne<{
        total_interviewers: number;
        active_interviewers: number;
        inactive_interviewers: number;
        total_data_submitted: number;
        average_data_per_interviewer: number;
      }>(query);

      if (!result) {
        throw new Error('Failed to retrieve interview master statistics');
      }

      const stats: IInterviewMasterStats = {
        total_interviewers: result.total_interviewers,
        active_interviewers: result.active_interviewers,
        inactive_interviewers: result.inactive_interviewers,
        total_data_submitted: result.total_data_submitted,
        average_data_per_interviewer: Number(result.average_data_per_interviewer.toFixed(2))
      };

      this.logInfo('getInterviewMasterStats', 'Retrieved interview master statistics', stats);
      return stats;

    } catch (error) {
      this.logError('getInterviewMasterStats', error);
      throw error;
    }
  }

  /**
   * Search interview masters by name or login ID
   */
  async searchInterviewMasters(searchTerm: string, limit: number = 10): Promise<IInterviewMaster[]> {
    try {
      this.validateRequired(searchTerm, 'Search term');

      // Get all matching users first
      const query = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        WHERE (fullname LIKE ? OR login_id LIKE ?)
        ORDER BY id ASC
      `;

      const searchPattern = `%${searchTerm}%`;
      const allResults = await this.executeQuery<IInterviewMasterDBResult>(query, [searchPattern, searchPattern]);

      // Get all assigned user IDs from analytics database
      const assignedUserIdsQuery = `
        SELECT DISTINCT user_id 
        FROM enumerator_user 
        WHERE status = 1
      `;
      const assignedUserIds = await executeAnalyticsQuery<{ user_id: number }>(assignedUserIdsQuery);
      const assignedUserIdSet = new Set(assignedUserIds.map(item => item.user_id));

      // Filter out users with assigned ACs and apply limit
      const filteredResults = allResults
        .filter(user => !assignedUserIdSet.has(user.id))
        .slice(0, limit);

      const transformed: IInterviewMaster[] = filteredResults.map(item => ({
        id: item.id,
        fullname: item.fullname,
        login_id: item.login_id,
        total_data_submitted: item.total_data_submitted,
        is_active: Boolean(item.is_active),
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      this.logInfo('searchInterviewMasters', `Found ${filteredResults.length} interview masters for search: ${searchTerm}`);
      return transformed;

    } catch (error) {
      this.logError('searchInterviewMasters', error, { searchTerm, limit });
      throw error;
    }
  }

  /**
   * Get interview master data for update form (includes AC assignments)
   */
  async getInterviewMasterForUpdate(user_id: number): Promise<IInterviewMasterUpdateForm | null> {
    try {
      this.validateId(user_id, 'User ID');

      // Get basic user data from main database
      const userQuery = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          updated_at
        FROM interviewer_user 
        WHERE id = ?
      `;

      const userResult = await this.executeQueryOne<IInterviewMasterDBResult>(userQuery, [user_id]);

      if (!userResult) {
        this.logInfo('getInterviewMasterForUpdate', `Interview master not found with user_id: ${user_id}`);
        return null;
      }

      // Get assigned ACs from analytics database
      const assignedACsQuery = `
        SELECT ac_code 
        FROM enumerator_user 
        WHERE user_id = ? AND status = 1
        ORDER BY ac_code ASC
      `;

      const assignedACs = await executeAnalyticsQuery<{ ac_code: number }>(assignedACsQuery, [user_id]);
      const assigned_ac = assignedACs.map(item => item.ac_code);

      const result: IInterviewMasterUpdateForm = {
        user_id: userResult.id,
        fullname: userResult.fullname,
        login_id: userResult.login_id,
        total_data_submitted: userResult.total_data_submitted,
        is_active: Boolean(userResult.is_active),
        assigned_ac,
        updated_at: userResult.updated_at
      };

      this.logInfo('getInterviewMasterForUpdate', `Retrieved interview master for update: ${userResult.fullname}`, { 
        user_id, 
        assigned_ac_count: assigned_ac.length 
      });
      return result;

    } catch (error) {
      this.logError('getInterviewMasterForUpdate', error, { user_id });
      throw error;
    }
  }

  /**
   * Update interview master data and AC assignments
   */
  async updateInterviewMaster(user_id: number, updateData: IInterviewMasterUpdateData, agencyId?: number): Promise<IInterviewMasterUpdateResponse> {
    try {
      this.validateId(user_id, 'User ID');

      // Check if user exists
      const userExists = await this.executeQueryOne<{ id: number }>(
        'SELECT id FROM interviewer_user WHERE id = ?', 
        [user_id]
      );

      if (!userExists) {
        throw new Error('Interview master not found');
      }

      // Update basic user data if provided
      const updateFields: string[] = [];
      const updateParams: any[] = [];

      if (updateData.fullname !== undefined) {
        updateFields.push('fullname = ?');
        updateParams.push(updateData.fullname);
      }

      if (updateData.login_id !== undefined) {
        updateFields.push('login_id = ?');
        updateParams.push(updateData.login_id);
      }

      if (updateData.total_data_submitted !== undefined) {
        updateFields.push('total_data_submitted = ?');
        updateParams.push(updateData.total_data_submitted);
      }

      if (updateData.is_active !== undefined) {
        updateFields.push('is_active = ?');
        updateParams.push(updateData.is_active);
      }

      if (updateFields.length > 0) {
        updateFields.push('updated_at = NOW()');
        updateParams.push(user_id);

        const updateQuery = `
          UPDATE interviewer_user 
          SET ${updateFields.join(', ')} 
          WHERE id = ?
        `;

        await this.executeUpdate(updateQuery, updateParams);
      }

      // Handle AC assignments if provided
      if (updateData.assigned_ac !== undefined) {
        // Step 1: Deactivate all existing AC assignments
        await executeAnalyticsUpdate(
          'UPDATE enumerator_user SET status = 0 WHERE user_id = ?',
          [user_id]
        );

        // Step 2: Insert/Update new AC assignments
        if (updateData.assigned_ac.length > 0) {
          // Get user details for username
          const userDetails = await this.executeQueryOne<{ fullname: string }>(
            'SELECT fullname FROM interviewer_user WHERE id = ?',
            [user_id]
          );

          const username = userDetails?.fullname || `user_${user_id}`;
          const agency_id = agencyId || 1; // Use provided agency ID or default to 1
          
          this.logInfo('updateInterviewMaster', `Using agency_id: ${agency_id} for user_id: ${user_id}`, {
            providedAgencyId: agencyId,
            finalAgencyId: agency_id,
            username
          });

          for (const ac_code of updateData.assigned_ac) {
            // Check if record exists
            const existingRecord = await executeAnalyticsQueryOne<IEnumeratorUserDBResult>(
              'SELECT id FROM enumerator_user WHERE user_id = ? AND ac_code = ?',
              [user_id, ac_code]
            );

            if (existingRecord) {
              // Update existing record with new agency_id
              await executeAnalyticsUpdate(
                'UPDATE enumerator_user SET status = 1, agency_id = ? WHERE user_id = ? AND ac_code = ?',
                [agency_id, user_id, ac_code]
              );
            } else {
              // Insert new record without timestamp columns
              await executeAnalyticsInsert(
                `INSERT INTO enumerator_user (
                  username, user_id, agency_id, ac_code, status
                ) VALUES (?, ?, ?, ?, 1)`,
                [username, user_id, agency_id, ac_code]
              );
            }
          }
        }
      }

      // Get updated data
      const updatedData = await this.getInterviewMasterForUpdate(user_id);
      if (!updatedData) {
        throw new Error('Failed to retrieve updated interview master data');
      }

      const result: IInterviewMasterUpdateResponse = {
        user_id: updatedData.user_id,
        fullname: updatedData.fullname,
        login_id: updatedData.login_id,
        total_data_submitted: updatedData.total_data_submitted,
        is_active: updatedData.is_active,
        assigned_ac: updatedData.assigned_ac,
        updated_at: updatedData.updated_at
      };

      this.logInfo('updateInterviewMaster', `Updated interview master: ${result.fullname}`, {
        user_id,
        updated_fields: Object.keys(updateData),
        assigned_ac_count: result.assigned_ac.length
      });

      return result;

    } catch (error) {
      this.logError('updateInterviewMaster', error, { user_id, updateData });
      throw error;
    }
  }

  /**
   * Bulk assign ACs to multiple users
   */
  async bulkAssignACs(userAssignments: IUserACAssignment[]): Promise<IBulkACAssignmentResponse> {
    try {
      const results: IUserACAssignmentResult[] = [];
      let successfulAssignments = 0;
      let failedAssignments = 0;

      for (const assignment of userAssignments) {
        try {
          const { user_id, assigned_ac } = assignment;

          // Check if user exists
          const userExists = await this.executeQueryOne<{ id: number, fullname: string }>(
            'SELECT id, fullname FROM interviewer_user WHERE id = ?', 
            [user_id]
          );

          if (!userExists) {
            results.push({
              user_id,
              fullname: `User ${user_id}`,
              success: false,
              assigned_ac: [],
              error: 'User not found'
            });
            failedAssignments++;
            continue;
          }

          // Deactivate all existing AC assignments for this user
          await executeAnalyticsUpdate(
            'UPDATE enumerator_user SET status = 0 WHERE user_id = ?',
            [user_id]
          );

          // Insert/Update new AC assignments
          if (assigned_ac.length > 0) {
            const username = userExists.fullname;
            const agency_id = 1; // Default agency ID

            for (const ac_code of assigned_ac) {
              // Check if record exists
              const existingRecord = await executeAnalyticsQueryOne<IEnumeratorUserDBResult>(
                'SELECT id FROM enumerator_user WHERE user_id = ? AND ac_code = ?',
                [user_id, ac_code]
              );

              if (existingRecord) {
                // Update existing record
                await executeAnalyticsUpdate(
                  'UPDATE enumerator_user SET status = 1 WHERE user_id = ? AND ac_code = ?',
                  [user_id, ac_code]
                );
              } else {
                // Insert new record
                await executeAnalyticsInsert(
                  `INSERT INTO enumerator_user (
                    username, user_id, agency_id, ac_code, status
                  ) VALUES (?, ?, ?, ?, 1)`,
                  [username, user_id, agency_id, ac_code]
                );
              }
            }
          }

          results.push({
            user_id,
            fullname: userExists.fullname,
            success: true,
            assigned_ac
          });
          successfulAssignments++;

        } catch (error) {
          results.push({
            user_id: assignment.user_id,
            fullname: `User ${assignment.user_id}`,
            success: false,
            assigned_ac: [],
            error: error instanceof Error ? error.message : 'Unknown error'
          });
          failedAssignments++;
        }
      }

      const response: IBulkACAssignmentResponse = {
        total_processed: userAssignments.length,
        successful_assignments: successfulAssignments,
        failed_assignments: failedAssignments,
        results
      };

      this.logInfo('bulkAssignACs', `Bulk AC assignment completed`, {
        total_processed: response.total_processed,
        successful: response.successful_assignments,
        failed: response.failed_assignments
      });

      return response;

    } catch (error) {
      this.logError('bulkAssignACs', error, { userAssignments });
      throw error;
    }
  }

  /**
   * Get interview assigned list with AC assignments filtered by agency or user ID
   */
  async getInterviewAssignedList(agencyId?: number, userId?: number, isPpmUser?: boolean, searchParams?: IInterviewAssignedListQuery): Promise<IInterviewAssignedListResponse> {
    try {
      this.logInfo('getInterviewAssignedList', 'Starting to fetch interview assigned list', { agencyId, userId, isPpmUser });

      // Get all active interviewers from main database
      const usersQuery = `
        SELECT 
          id,
          fullname,
          login_id
        FROM interviewer_user 
        WHERE is_active = 1
        ORDER BY id ASC
      `;

      const users = await this.executeQuery<{ id: number; fullname: string; login_id: string }>(usersQuery);

      // Get AC assignments from analytics database, filtered by agency or user ID
      let assignedACsQuery: string;
      let queryParams: any[];

      if (isPpmUser) {
        // PPM users see all records regardless of agency or user
        // Include agency_id to determine agency names
        assignedACsQuery = `
          SELECT 
            eu.user_id,
            eu.ac_code,
            eu.agency_id
          FROM enumerator_user eu
          WHERE eu.status = 1
          ORDER BY eu.user_id ASC, eu.ac_code ASC
        `;
        queryParams = [];
      } else if (agencyId) {
        // Filter by specific agency (for agency users)
        // Show records where the AC belongs to the agency AND the assignment was made by agency users
        // Agency users use their agency_id as the assignment agency_id
        assignedACsQuery = `
          SELECT 
            eu.user_id,
            eu.ac_code
          FROM enumerator_user eu
          INNER JOIN master_ac ma ON eu.ac_code = ma.ac_code
          WHERE eu.status = 1 
          AND ma.agency_id = ?
          AND eu.agency_id = ?
          ORDER BY eu.user_id ASC, eu.ac_code ASC
        `;
        queryParams = [agencyId, agencyId];
      } else if (userId) {
        // Filter by user ID (for admin users without agency)
        // Show records where the assignment was made by this specific admin user
        // Admin users use user_id + 1000 as the assignment agency_id
        assignedACsQuery = `
          SELECT 
            eu.user_id,
            eu.ac_code
          FROM enumerator_user eu
          WHERE eu.status = 1 
          AND eu.agency_id = ?
          ORDER BY eu.user_id ASC, eu.ac_code ASC
        `;
        queryParams = [userId + 1000];
      } else {
        // Show no records (fallback - no valid user context)
        assignedACsQuery = `
          SELECT 
            eu.user_id,
            eu.ac_code
          FROM enumerator_user eu
          WHERE eu.status = 1 AND 1 = 0
          ORDER BY eu.user_id ASC, eu.ac_code ASC
        `;
        queryParams = [];
      }

      const assignedACs = await executeAnalyticsQuery<{ user_id: number; ac_code: number; agency_id?: number }>(assignedACsQuery, queryParams);

      // Group AC assignments by user_id
      const acAssignmentsByUser: { [key: number]: number[] } = {};
      const agencyIdsByUser: { [key: number]: number } = {}; // Store agency_id for each user
      
      assignedACs.forEach(assignment => {
        if (!acAssignmentsByUser[assignment.user_id]) {
          acAssignmentsByUser[assignment.user_id] = [];
        }
        acAssignmentsByUser[assignment.user_id].push(assignment.ac_code);
        
        // Store agency_id for PPM users
        if (isPpmUser && assignment.agency_id) {
          agencyIdsByUser[assignment.user_id] = assignment.agency_id;
        }
      });

      // Fetch agency names for PPM users
      let agencyNames: { [key: number]: string } = {};
      let userNames: { [key: number]: string } = {};
      
      if (isPpmUser) {
        // Get unique agency IDs
        const uniqueAgencyIds = [...new Set(Object.values(agencyIdsByUser))];
        
        if (uniqueAgencyIds.length > 0) {
          // Fetch agency names from analytics database
          const agencyIdsPlaceholder = uniqueAgencyIds.map(() => '?').join(',');
          const agencyQuery = `
            SELECT id, agency_name 
            FROM agency 
            WHERE id IN (${agencyIdsPlaceholder}) AND status = 1
          `;
          const agencyResults = await executeAnalyticsQuery<{ id: number; agency_name: string }>(agencyQuery, uniqueAgencyIds);
          
          // Create agency names mapping
          agencyResults.forEach(agency => {
            agencyNames[agency.id] = agency.agency_name;
          });
          
          // For admin users (agency_id = user_id + 1000), fetch user names
          const adminUserIds = uniqueAgencyIds
            .filter(agencyId => agencyId > 1000)
            .map(agencyId => agencyId - 1000);
          
          if (adminUserIds.length > 0) {
            const userIdsPlaceholder = adminUserIds.map(() => '?').join(',');
            const userQuery = `
              SELECT id, CONCAT(first_name, ' ', last_name) as full_name
              FROM user 
              WHERE id IN (${userIdsPlaceholder})
            `;
            const userResults = await this.executeQuery<{ id: number; full_name: string }>(userQuery, adminUserIds);
            
            // Create user names mapping
            userResults.forEach(user => {
              userNames[user.id + 1000] = user.full_name; // Map back to agency_id format
            });
          }
        }
      }

      // Build the response data - only include users with assigned ACs
      let data: IInterviewAssignedItem[] = users
        .map(user => {
          const baseItem: IInterviewAssignedItem = {
            user_id: user.id,
            fullname: user.fullname,
            login_id: user.login_id,
            assigned_ac: acAssignmentsByUser[user.id] || []
          };
          
          // Add agency_name for PPM users
          if (isPpmUser && agencyIdsByUser[user.id]) {
            const agencyId = agencyIdsByUser[user.id];
            
            // Check if it's an admin user (agency_id > 1000)
            if (agencyId > 1000) {
              baseItem.agency_name = userNames[agencyId] || `Admin User ${agencyId - 1000}`;
            } else {
              // It's a real agency
              baseItem.agency_name = agencyNames[agencyId] || `Agency ${agencyId}`;
            }
          }
          
          return baseItem;
        })
        .filter(user => user.assigned_ac.length > 0); // Only users with assigned ACs

      // Apply search filters if provided
      if (searchParams) {
        data = data.filter(item => {
          // Filter by fullname
          if (searchParams.fullname && !item.fullname.toLowerCase().includes(searchParams.fullname.toLowerCase())) {
            return false;
          }
          
          // Filter by login_id
          if (searchParams.login_id && !item.login_id.toLowerCase().includes(searchParams.login_id.toLowerCase())) {
            return false;
          }
          
          // Filter by agency_name (only for PPM users)
          if (searchParams.agency_name && item.agency_name && !item.agency_name.toLowerCase().includes(searchParams.agency_name.toLowerCase())) {
            return false;
          }
          
          return true;
        });
      }

      const response: IInterviewAssignedListResponse = {
        total: data.length,
        data
      };

      this.logInfo('getInterviewAssignedList', `Retrieved interview assigned list`, {
        agencyId,
        userId,
        isPpmUser,
        total_users_with_assignments: response.total,
        total_active_users: users.length
      });

      return response;

    } catch (error) {
      this.logError('getInterviewAssignedList', error);
      throw error;
    }
  }
}
