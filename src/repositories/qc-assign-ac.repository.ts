import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate, executeAnalyticsQueryNonPrepared } from '@/database/analytics';
import { logger } from '@/utils/logger';
import {
  IQcAssignAcRequest,
  IQcAssignAcResult,
  IQcUnassignAcRequest,
  IQcUnassignAcResult,
  IQcUserInterviewStatistics,
  IQcUserInterviewStatisticsItem,
  IQcInterviewListFilters,
  IQcInterviewListResponse,
  IQcInterviewListItem,
  IUpdateInterviewQcStatus,
  IUpdateInterviewQcStatusResult
} from '@/interfaces/qc-assign-ac.interfaces';

export class QcAssignAcRepository {
  /**
   * Assign AC interviews to QC user
   * Finds interviews with status=40, matching ac_code, and qc_id=null
   * Randomly assigns 150 rows and updates qc_id
   */
  async assignAcToQc(assignData: IQcAssignAcRequest): Promise<IQcAssignAcResult> {
    logger.debug('Assigning AC to QC user', { assignData });

    try {
      // Step 1: Check how many interviews are available for assignment
      const countQuery = `
        SELECT COUNT(*) as available_count
        FROM interview
        WHERE status = 40
        AND ac_code = ?
        AND ((audio = 1 AND audio_duration > 180) or audio > 1)
        AND (qc_id IS NULL OR qc_id = 0)
        AND assign_qc = 1
      `;

      const countResult = await executeAnalyticsQueryOne<{ available_count: number }>(
        countQuery,
        [assignData.ac_code]
      );

      const availableCount = countResult?.available_count || 0;

      if (availableCount === 0) {
        return {
          success: false,
          message: 'No interviews available for assignment with the specified criteria'
        };
      }

      // Step 2: Get 150 random interview server_ids (or less if not enough available)
      const limitCount = Math.min(150, availableCount);
      
      const selectQuery = `
        SELECT server_id
        FROM interview
        WHERE status = 40
        AND ac_code = ?
        AND ((audio = 1 AND audio_duration > 180) or audio > 1)
        AND (qc_id IS NULL OR qc_id = 0)
        AND assign_qc = 1
        ORDER BY RAND()
        LIMIT ?
      `;

      const selectedInterviews = await executeAnalyticsQueryNonPrepared<{ server_id: number }>(
        selectQuery,
        [assignData.ac_code, limitCount]
      );

      if (selectedInterviews.length === 0) {
        return {
          success: false,
          message: 'No interviews found to assign'
        };
      }

      // Step 3: Update the selected interviews with qc_id and audio_qc_assigned_date
      const interviewIds = selectedInterviews.map(row => row.server_id);
      const placeholders = interviewIds.map(() => '?').join(',');
      const assignedDate = new Date().toISOString().split('T')[0]; // Today's date in YYYY-MM-DD format

      const updateQuery = `
        UPDATE interview
        SET qc_id = ?, 
            audio_qc_assigned_date = ?,
            audio_qc_status = 3
        WHERE server_id IN (${placeholders})
      `;

      const updateResult = await executeAnalyticsUpdate(
        updateQuery,
        [assignData.qc_id, assignedDate, ...interviewIds]
      );

      logger.info('AC interviews assigned to QC user successfully', {
        qc_id: assignData.qc_id,
        ac_code: assignData.ac_code,
        assigned_count: updateResult.affectedRows,
        available_count: availableCount,
        audio_qc_assigned_date: assignedDate
      });

      return {
        success: true,
        message: `Successfully assigned ${updateResult.affectedRows} interviews to QC user`,
        data: {
          qc_id: assignData.qc_id,
          ac_code: assignData.ac_code,
          assigned_count: updateResult.affectedRows,
          available_count: availableCount,
          audio_qc_assigned_date: assignedDate
        }
      };

    } catch (error) {
      logger.error('Error assigning AC to QC user', { assignData, error });
      throw error;
    }
  }

  /**
   * Unassign AC interviews from QC user
   * Finds interviews with audio_qc_status=3, matching qc_id and ac_code
   * Sets qc_id and audio_qc_assigned_date to NULL
   */
  async unassignAcFromQc(unassignData: IQcUnassignAcRequest): Promise<IQcUnassignAcResult> {
    logger.debug('Unassigning AC from QC user', { unassignData });

    try {
      // Step 1: Check how many interviews match the criteria
      const countQuery = `
        SELECT COUNT(*) as unassign_count
        FROM interview
        WHERE audio_qc_status = 3
        AND qc_id = ?
        AND ac_code = ?
      `;

      const countResult = await executeAnalyticsQueryOne<{ unassign_count: number }>(
        countQuery,
        [unassignData.qc_id, unassignData.ac_code]
      );

      const unassignCount = countResult?.unassign_count || 0;

      if (unassignCount === 0) {
        return {
          success: false,
          message: 'No interviews found with audio_qc_status=3 for the specified QC user and AC code'
        };
      }

      // Step 2: Update interviews - set qc_id and audio_qc_assigned_date to NULL
      const updateQuery = `
        UPDATE interview
        SET qc_id = NULL, 
            audio_qc_assigned_date = NULL,
            audio_qc_status = NULL
        WHERE audio_qc_status = 3
        AND qc_id = ?
        AND ac_code = ?
      `;

      const updateResult = await executeAnalyticsUpdate(
        updateQuery,
        [unassignData.qc_id, unassignData.ac_code]
      );

      logger.info('AC interviews unassigned from QC user successfully', {
        qc_id: unassignData.qc_id,
        ac_code: unassignData.ac_code,
        unassigned_count: updateResult.affectedRows
      });

      return {
        success: true,
        message: `Successfully unassigned ${updateResult.affectedRows} interviews from QC user`,
        data: {
          qc_id: unassignData.qc_id,
          ac_code: unassignData.ac_code,
          unassigned_count: updateResult.affectedRows
        }
      };

    } catch (error) {
      logger.error('Error unassigning AC from QC user', { unassignData, error });
      throw error;
    }
  }

  /**
   * Unassign AC interviews from GPS QC user
   * Finds interviews with gps_qc_status=3, matching gps_qc_id and ac_code
   * Sets gps_qc_id and gps_qc_assigned_date to NULL
   */
  async unassignAcFromGpsQc(unassignData: IQcUnassignAcRequest): Promise<IQcUnassignAcResult> {
    logger.debug('Unassigning AC from GPS QC user', { unassignData });

    try {
      // Step 1: Check how many interviews match the criteria
      const countQuery = `
        SELECT COUNT(*) as unassign_count
        FROM interview
        WHERE gps_qc_status = 3
        AND gps_qc_id = ?
        AND ac_code = ?
      `;

      const countResult = await executeAnalyticsQueryOne<{ unassign_count: number }>(
        countQuery,
        [unassignData.qc_id, unassignData.ac_code]
      );

      const unassignCount = countResult?.unassign_count || 0;

      if (unassignCount === 0) {
        return {
          success: false,
          message: 'No interviews found with gps_qc_status=3 for the specified GPS QC user and AC code'
        };
      }

      // Step 2: Update interviews - set gps_qc_id and gps_qc_assigned_date to NULL
      const updateQuery = `
        UPDATE interview
        SET gps_qc_id = NULL, 
            gps_qc_assigned_date = NULL
            gps_qc_status = NULL
        WHERE gps_qc_status = 3
        AND gps_qc_id = ?
        AND ac_code = ?
      `;

      const updateResult = await executeAnalyticsUpdate(
        updateQuery,
        [unassignData.qc_id, unassignData.ac_code]
      );

      logger.info('AC interviews unassigned from GPS QC user successfully', {
        gps_qc_id: unassignData.qc_id,
        ac_code: unassignData.ac_code,
        unassigned_count: updateResult.affectedRows
      });

      return {
        success: true,
        message: `Successfully unassigned ${updateResult.affectedRows} interviews from GPS QC user`,
        data: {
          qc_id: unassignData.qc_id,
          ac_code: unassignData.ac_code,
          unassigned_count: updateResult.affectedRows
        }
      };

    } catch (error) {
      logger.error('Error unassigning AC from GPS QC user', { unassignData, error });
      throw error;
    }
  }

  /**
   * Get assignment statistics for a QC user and AC code
   */
  async getAssignmentStats(qc_id: number, ac_code: number): Promise<any> {
    try {
      const statsQuery = `
        SELECT 
          COUNT(*) as total_assigned,
          SUM(CASE WHEN status = 40 THEN 1 ELSE 0 END) as pending_count,
          SUM(CASE WHEN status > 40 THEN 1 ELSE 0 END) as completed_count
        FROM interview
        WHERE qc_id = ? AND ac_code = ?
      `;

      const stats = await executeAnalyticsQueryOne<any>(statsQuery, [qc_id, ac_code]);
      return stats;
    } catch (error) {
      logger.error('Error getting assignment stats', { qc_id, ac_code, error });
      throw error;
    }
  }

  /**
   * Get QC user interview statistics grouped by AC code
   * Gets statistics for interviews assigned to a QC user, broken down by AC
   */
  async getQcUserInterviewStatistics(qc_id: number): Promise<IQcUserInterviewStatistics> {
    try {
      logger.debug('Getting QC user interview statistics', { qc_id });

      const statsQuery = `
        SELECT 
          i.ac_code,
          COALESCE(ma.ac_name, '') as ac_name,
          COUNT(*) as total_assigned,
          SUM(CASE WHEN i.audio_qc_status = 1 THEN 1 ELSE 0 END) as total_pass,
          SUM(CASE WHEN i.audio_qc_status = 2 THEN 1 ELSE 0 END) as total_fail,
          SUM(CASE WHEN i.audio_qc_status = 3 THEN 1 ELSE 0 END) as total_pending
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        WHERE i.status = 40 AND i.qc_id = ?
        GROUP BY i.ac_code, ma.ac_name
        ORDER BY i.ac_code ASC
      `;

      const results = await executeAnalyticsQuery<any>(statsQuery, [qc_id]);

      const statisticsData: IQcUserInterviewStatisticsItem[] = results.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name || '',
        total_assigned: row.total_assigned || 0,
        total_pass: row.total_pass || 0,
        total_fail: row.total_fail || 0,
        total_pending: row.total_pending || 0
      }));

      const statistics: IQcUserInterviewStatistics = {
        qc_id,
        data: statisticsData
      };

      logger.info('QC user interview statistics retrieved successfully', {
        qc_id,
        total_acs: statisticsData.length,
        total_assigned: statisticsData.reduce((sum, item) => sum + item.total_assigned, 0)
      });

      return statistics;
    } catch (error) {
      logger.error('Error getting QC user interview statistics', { qc_id, error });
      throw error;
    }
  }

  /**
   * Get GPS QC user interview statistics grouped by AC code
   * Gets statistics for interviews assigned to a GPS QC user, broken down by AC
   */
  async getGpsQcUserInterviewStatistics(gps_qc_id: number): Promise<IQcUserInterviewStatistics> {
    try {
      logger.debug('Getting GPS QC user interview statistics', { gps_qc_id });

      const statsQuery = `
        SELECT 
          i.ac_code,
          COALESCE(ma.ac_name, '') as ac_name,
          COUNT(*) as total_assigned,
          SUM(CASE WHEN i.gps_qc_status = 1 THEN 1 ELSE 0 END) as total_pass,
          SUM(CASE WHEN i.gps_qc_status = 2 THEN 1 ELSE 0 END) as total_fail,
          SUM(CASE WHEN i.gps_qc_status = 3 THEN 1 ELSE 0 END) as total_pending
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        WHERE i.status = 40 AND i.gps_qc_id = ?
        GROUP BY i.ac_code, ma.ac_name
        ORDER BY i.ac_code ASC
      `;

      const results = await executeAnalyticsQuery<any>(statsQuery, [gps_qc_id]);

      const statisticsData: IQcUserInterviewStatisticsItem[] = results.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name || '',
        total_assigned: row.total_assigned || 0,
        total_pass: row.total_pass || 0,
        total_fail: row.total_fail || 0,
        total_pending: row.total_pending || 0
      }));

      const statistics: IQcUserInterviewStatistics = {
        qc_id: gps_qc_id,
        data: statisticsData
      };

      logger.info('GPS QC user interview statistics retrieved successfully', {
        gps_qc_id,
        total_acs: statisticsData.length,
        total_assigned: statisticsData.reduce((sum, item) => sum + item.total_assigned, 0)
      });

      return statistics;
    } catch (error) {
      logger.error('Error getting GPS QC user interview statistics', { gps_qc_id, error });
      throw error;
    }
  }

  /**
   * Get interview list for QC user with filters and pagination
   */
  async getQcInterviewList(filters: IQcInterviewListFilters): Promise<IQcInterviewListResponse> {
    try {
      logger.debug('Getting QC interview list', { filters });

      // Build WHERE clause
      const conditions: string[] = ['i.qc_id = ?'];
      const params: any[] = [filters.qc_id];

      if (filters.audio_qc_status !== undefined) {
        conditions.push('i.audio_qc_status = ?');
        params.push(filters.audio_qc_status);
      }

      if (filters.gps_qc_status !== undefined) {
        conditions.push('i.gps_qc_status = ?');
        params.push(filters.gps_qc_status);
      }

      const whereClause = `WHERE ${conditions.join(' AND ')}`;

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM interview i
        ${whereClause}
      `;

      const countResult = await executeAnalyticsQueryOne<{ total: number }>(countQuery, params);
      const total = countResult?.total || 0;

      // Get paginated results
      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const offset = (page - 1) * limit;

      const listQuery = `
        SELECT 
          i.ac_code,
          COALESCE(ma.ac_name, '') as ac_name,
          i.server_id
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        ${whereClause}
        ORDER BY i.server_id ASC
        LIMIT ? OFFSET ?
      `;

      const results = await executeAnalyticsQueryNonPrepared<any>(listQuery, [...params, limit, offset]);

      const interviews: IQcInterviewListItem[] = results.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name || '',
        server_id: row.server_id
      }));

      logger.info('QC interview list retrieved successfully', {
        qc_id: filters.qc_id,
        total,
        page,
        limit,
        results_count: interviews.length
      });

      return {
        data: interviews,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Error getting QC interview list', { filters, error });
      throw error;
    }
  }

  /**
   * Update interview QC status
   */
  async updateInterviewQcStatus(
    serverId: number,
    updateData: IUpdateInterviewQcStatus
  ): Promise<IUpdateInterviewQcStatusResult> {
    try {
      logger.debug('Updating interview QC status', { serverId, updateData });

      // Check if interview exists
      const checkQuery = `
        SELECT server_id, audio_qc_status, gps_qc_status, qc_audio_status
        FROM interview
        WHERE server_id = ?
      `;

      const existingInterview = await executeAnalyticsQueryOne<any>(checkQuery, [serverId]);

      if (!existingInterview) {
        return {
          success: false,
          message: `Interview with server_id ${serverId} not found`
        };
      }

      // Build update query dynamically
      const updateFields: string[] = [];
      const updateParams: any[] = [];

      if (updateData.audio_qc_status !== undefined) {
        updateFields.push('audio_qc_status = ?');
        updateParams.push(updateData.audio_qc_status);
      }

      if (updateData.gps_qc_status !== undefined) {
        updateFields.push('gps_qc_status = ?');
        updateParams.push(updateData.gps_qc_status);
      }

      if (updateData.audio_qc_rejection_level !== undefined) {
        updateFields.push('audio_qc_rejection_level = ?');
        updateParams.push(updateData.audio_qc_rejection_level);
      }

      if (updateData.audio_qc_assigned_date !== undefined) {
        updateFields.push('audio_qc_assigned_date = ?');
        updateParams.push(updateData.audio_qc_assigned_date);
      }

      // Determine the effective qc_audio_status (use new value if updating, otherwise use existing)
      const effectiveQcAudioStatus = updateData.qc_audio_status !== undefined 
        ? updateData.qc_audio_status 
        : existingInterview.qc_audio_status;

      const allowedAudioStatuses = [1, 4, 7];
      const isQcAudioStatusAllowed = effectiveQcAudioStatus !== null && effectiveQcAudioStatus !== undefined && allowedAudioStatuses.includes(effectiveQcAudioStatus);

      if (updateData.qc_audio_status !== undefined) {
        updateFields.push('qc_audio_status = ?');
        updateParams.push(updateData.qc_audio_status);
        
        // If qc_audio_status is being updated to a value NOT in [1, 4, 7], clear all qc_q fields (except qc_q9 which is a remark column)
        if (!allowedAudioStatuses.includes(updateData.qc_audio_status)) {
          // Clear all qc_q fields (qc_q2-qc_q8) to 0 when qc_audio_status is not 1, 4, or 7
          // qc_q9 is not cleared as it's used for remarks
          updateFields.push('qc_q2 = ?');
          updateParams.push(0);
          updateFields.push('qc_q3 = ?');
          updateParams.push(0);
          updateFields.push('qc_q4 = ?');
          updateParams.push(0);
          updateFields.push('qc_q5 = ?');
          updateParams.push(0);
          updateFields.push('qc_q6 = ?');
          updateParams.push(0);
          updateFields.push('qc_q7 = ?');
          updateParams.push(0);
          updateFields.push('qc_q8 = ?');
          updateParams.push(0);
          // qc_q9 is not cleared - it's a remark column and should remain unchanged
        }
      }

      // Only update qc_q fields if qc_audio_status is 1, 4, or 7 (either existing or newly set)
      const shouldUpdateQcFields = isQcAudioStatusAllowed;
      
      if (shouldUpdateQcFields) {
        if (updateData.qc_q2 !== undefined) {
          updateFields.push('qc_q2 = ?');
          updateParams.push(updateData.qc_q2);
        }

        if (updateData.qc_q3 !== undefined) {
          updateFields.push('qc_q3 = ?');
          updateParams.push(updateData.qc_q3);
        }

        if (updateData.qc_q4 !== undefined) {
          updateFields.push('qc_q4 = ?');
          updateParams.push(updateData.qc_q4);
        }

        if (updateData.qc_q5 !== undefined) {
          updateFields.push('qc_q5 = ?');
          updateParams.push(updateData.qc_q5);
        }

        if (updateData.qc_q6 !== undefined) {
          updateFields.push('qc_q6 = ?');
          updateParams.push(updateData.qc_q6);
        }

        if (updateData.qc_q7 !== undefined) {
          updateFields.push('qc_q7 = ?');
          updateParams.push(updateData.qc_q7);
        }

        if (updateData.qc_q8 !== undefined) {
          updateFields.push('qc_q8 = ?');
          updateParams.push(updateData.qc_q8);
        }
      }

      // qc_q9 is always updatable as it's a remark column, regardless of qc_audio_status
      if (updateData.qc_q9 !== undefined) {
        updateFields.push('qc_q9 = ?');
        updateParams.push(updateData.qc_q9);
      }

      if (updateData.audio_qc_complete_date !== undefined) {
        updateFields.push('audio_qc_complete_date = ?');
        updateParams.push(updateData.audio_qc_complete_date);
      }

      if (updateData.status_reason_reject !== undefined) {
        updateFields.push('status_reason_reject = ?');
        updateParams.push(updateData.status_reason_reject);
      }

      if (updateData.status !== undefined) {
        updateFields.push('status = ?');
        updateParams.push(updateData.status);
      }

      if (updateFields.length === 0) {
        return {
          success: false,
          message: 'No fields to update. Please provide at least one field to update'
        };
      }

      // Add server_id to params
      updateParams.push(serverId);

      const updateQuery = `
        UPDATE interview
        SET ${updateFields.join(', ')}
        WHERE server_id = ?
      `;

      const updateResult = await executeAnalyticsUpdate(updateQuery, updateParams);

      if (updateResult.affectedRows === 0) {
        return {
          success: false,
          message: 'Failed to update interview'
        };
      }

      logger.info('Interview QC status updated successfully', {
        serverId,
        fieldsUpdated: updateFields,
        affectedRows: updateResult.affectedRows,
        updateData
      });

      return {
        success: true,
        message: 'Interview QC status updated successfully',
        data: {
          server_id: serverId,
          audio_qc_status: updateData.audio_qc_status,
          gps_qc_status: updateData.gps_qc_status
        }
      };
    } catch (error) {
      logger.error('Error updating interview QC status', { serverId, updateData, error });
      throw error;
    }
  }

  /**
   * Get interview QC details by server_id (for verification)
   */
  async getInterviewQcDetails(serverId: number): Promise<any> {
    try {
      const query = `
        SELECT 
          server_id,
          qc_id,
          audio_qc_status,
          audio_qc_rejection_level,
          audio_qc_assigned_date,
          qc_audio_status,
          qc_q2, qc_q3, qc_q4, qc_q5, qc_q6, qc_q7, qc_q8,
          audio_qc_complete_date
        FROM interview
        WHERE server_id = ?
      `;

      const result = await executeAnalyticsQueryOne<any>(query, [serverId]);
      return result;
    } catch (error) {
      logger.error('Error fetching interview QC details', { serverId, error });
      throw error;
    }
  }
}

