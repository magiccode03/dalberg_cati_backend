import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import { executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import {
  IUnifiedUserItem,
  IUnifiedUserStatisticsFilters,
  IUnifiedUserStatisticsRepository,
  IUnifiedUserStatisticsResponse,
  IUnifiedAcStatistics
} from '@/interfaces/unified-user-statistics.interfaces';

export class UnifiedUserStatisticsRepository implements IUnifiedUserStatisticsRepository {
  /**
   * Get unified user statistics (telecallers and QC users)
   */
  async getUnifiedUserStatistics(filters: IUnifiedUserStatisticsFilters): Promise<IUnifiedUserStatisticsResponse> {
    try {
      logger.debug('Unified User Statistics Repository: Fetching statistics', { filters });

      const page = filters.page || 1;
      const pageSize = filters.limit || filters.page_size || 20;
      const offset = (page - 1) * pageSize;

      const users: IUnifiedUserItem[] = [];

      logger.debug('Unified User Statistics: Filter analysis', {
        teleform_user_id: filters.teleform_user_id,
        fill_form: filters.fill_form,
        qc: filters.qc,
        data_entry: filters.data_entry,
        page,
        pageSize,
        offset
      });

      // Determine what to fetch based on filters
      const includeTelecallers = filters.fill_form !== undefined;
      const includeQcUsers = filters.qc !== undefined;
      const includeDataEntryUsers = filters.data_entry !== undefined;
      const includeAll = !includeTelecallers && !includeQcUsers && !includeDataEntryUsers;

      // If teleform_user_id is provided without fill_form/qc, determine user type automatically
      if (filters.teleform_user_id && includeAll) {
        logger.debug('Unified User Statistics: Using teleform_user_id filter with auto-detection', {
          teleform_user_id: filters.teleform_user_id,
          includeAll,
          includeTelecallers,
          includeQcUsers,
          includeDataEntryUsers
        });

        // Check if user is a telecaller or QC user
        const userTypeQuery = `
          SELECT 
            teleform_user_id,
            name,
            fill_form,
            qc,
            data_entry,
            CASE 
              WHEN fill_form = 1 AND qc = 1 THEN 'both'
              WHEN fill_form = 1 THEN 'telecaller'
              WHEN qc = 1 THEN 'qc_user'
              WHEN data_entry = 1 THEN 'data_entry'
              ELSE 'none'
            END as user_type
          FROM teleform_user 
          WHERE teleform_user_id = ?
        `;

        const userTypeResult = await executeCatiQueryOne<{
          teleform_user_id: number;
          name: string;
          fill_form: number;
          qc: number;
          data_entry: number;
          user_type: string;
        }>(userTypeQuery, [filters.teleform_user_id]);

        logger.debug('Unified User Statistics: User type detection result', { userTypeResult });

        if (!userTypeResult) {
          logger.warn('Unified User Statistics: User not found', { teleform_user_id: filters.teleform_user_id });
          // Return empty result if user not found
        } else if (userTypeResult.user_type === 'telecaller') {
          logger.debug('Unified User Statistics: Fetching telecaller data', { userTypeResult });
          const telecallerData = await this.getTelecallerStatistics(filters, pageSize, offset);
          users.push(...telecallerData);
        } else if (userTypeResult.user_type === 'qc_user') {
          logger.debug('Unified User Statistics: Fetching QC user data', { userTypeResult });
          const qcUserData = await this.getQcUserStatistics(filters, pageSize, offset);
          users.push(...qcUserData);
        }
        else if (userTypeResult.user_type === 'data_entry') {
          logger.debug('Unified User Statistics: Fetching data user data', { userTypeResult });
          const dataentryUserData = await this.getDataEntryUserStatistics(filters, pageSize, offset);
          users.push(...dataentryUserData);
        } else if (userTypeResult.user_type === 'both') {
          logger.debug('Unified User Statistics: Fetching combined data for both roles', { userTypeResult });
          // User is both telecaller and QC user - fetch both with combined data
          const telecallerData = await this.getTelecallerStatistics(filters);
          const qcUserData = await this.getQcUserStatistics(filters);

          // Merge the data for the same user
          if (telecallerData.length > 0 && qcUserData.length > 0) {
            const telecaller = telecallerData[0];
            const qcUser = qcUserData[0];

            // Combine the statistics
            const combinedUser: IUnifiedUserItem = {
              ...telecaller,
              user_type: 'both',
              total_qc_pass: qcUser.total_qc_pass,
              total_qc_fail: qcUser.total_qc_fail,
              total_qc_pending: qcUser.total_qc_pending,
              ac_wise_statistics: telecaller.ac_wise_statistics.map(ac => {
                const qcAc = qcUser.ac_wise_statistics.find(qcAc => qcAc.ac_code === ac.ac_code);
                return {
                  ...ac,
                  qc_pass: qcAc?.qc_pass,
                  qc_fail: qcAc?.qc_fail,
                  qc_pending: qcAc?.qc_pending
                };
              })
            };
            users.push(combinedUser);
          } else {
            users.push(...telecallerData, ...qcUserData);
          }
        } else {
          logger.warn('Unified User Statistics: User has no active roles', { userTypeResult });
          // User exists but has no active roles (fill_form=0 and qc=0)
          // Still return the user with empty statistics

          // Fetch complete user data
          const completeUserQuery = `
            SELECT 
              teleform_user_id,
              name,
              mobile_number,
              agency_id,
              status
            FROM teleform_user 
            WHERE teleform_user_id = ?
          `;

          const completeUserResult = await executeCatiQueryOne<{
            teleform_user_id: number;
            name: string;
            mobile_number: string;
            agency_id: number | null;
            status: number;
          }>(completeUserQuery, [filters.teleform_user_id]);

          // Get agency name if agency_id exists
          let agencyName = null;
          if (completeUserResult?.agency_id) {
            const agencyQuery = `SELECT agency_name FROM agency WHERE id = ?`;
            const agencyResult = await executeAnalyticsQueryOne<{ agency_name: string }>(agencyQuery, [completeUserResult.agency_id]);
            agencyName = agencyResult?.agency_name || null;
          }

          const userWithNoRoles: IUnifiedUserItem = {
            user_id: completeUserResult?.teleform_user_id || userTypeResult.teleform_user_id,
            user_name: completeUserResult?.name || userTypeResult.name,
            mobile_number: completeUserResult?.mobile_number || '',
            user_type: 'none' as any,
            agency_id: completeUserResult?.agency_id || null,
            agency_name: agencyName,
            status: completeUserResult?.status || 1,
            total_assigned: 0,
            total_call_attempted: 0,
            total_call_pending: 0,
            total_qc_pass: 0,
            total_qc_fail: 0,
            total_qc_pending: 0,
            ac_wise_statistics: []
          };
          users.push(userWithNoRoles);
        }
      } else {
        // Original logic for when fill_form/qc filters are provided
        // Fetch telecallers if fill_form filter is provided or no specific filter
        if (includeTelecallers || includeAll) {
          const telecallerData = await this.getTelecallerStatistics(filters, includeTelecallers && !includeAll ? pageSize : undefined, includeTelecallers && !includeAll ? offset : undefined);
          users.push(...telecallerData);
        }

        // Fetch QC users if qc filter is provided or no specific filter
        if (includeQcUsers || includeAll) {
          const qcUserData = await this.getQcUserStatistics(filters, includeQcUsers && !includeAll ? pageSize : undefined, includeQcUsers && !includeAll ? offset : undefined);
          users.push(...qcUserData);
        }
        // Fetch Data ENtry users if data_entry filter is provided or no specific filter
        if (includeDataEntryUsers || includeAll) {
          const dataentryUserData = await this.getDataEntryUserStatistics(filters, includeDataEntryUsers && !includeAll ? pageSize : undefined, includeDataEntryUsers && !includeAll ? offset : undefined);
          users.push(...dataentryUserData);
        }
      }

      // Apply pagination
      let paginatedUsers = users;
      let totalCount = users.length;

      if (includeAll || (includeTelecallers && includeQcUsers)) {
        // Both types requested - paginate the combined result
        totalCount = users.length;
        paginatedUsers = users.slice(offset, offset + pageSize);
      } else {
        // Single type requested - count based on filters
        totalCount = await this.getTotalUserCount(filters);
      }

      const totalPages = Math.ceil(totalCount / pageSize);

      return {
        data: paginatedUsers,
        pagination: {
          current_page: page,
          total_pages: totalPages,
          total_count: totalCount,
          page_size: pageSize,
          has_next: page < totalPages,
          has_previous: page > 1
        }
      };
    } catch (error) {
      logger.error('Unified User Statistics Repository: Error fetching statistics', { filters, error });
      throw error;
    }
  }

  /**
   * Get telecaller statistics
   */
  private async getTelecallerStatistics(filters: IUnifiedUserStatisticsFilters, limit?: number, offset?: number): Promise<IUnifiedUserItem[]> {
    const conditions: string[] = [];
    const params: any[] = [];

    // Filter by fill_form - default to 1 if not provided (only show active telecallers)
    if (filters.fill_form !== undefined) {
      conditions.push('tu.fill_form = ?');
      params.push(filters.fill_form);
    } else {
      // Default to fill_form = 1 when fetching telecallers without explicit filter
      conditions.push('tu.fill_form = ?');
      params.push(1);
    }

    // Filter by teleform_user_id if provided
    if (filters.teleform_user_id) {
      conditions.push('tu.teleform_user_id = ?');
      params.push(filters.teleform_user_id);
    }

    // Filter by agency
    if (filters.agency_id) {
      conditions.push('tu.agency_id = ?');
      params.push(filters.agency_id);
    }

    // Filter by telecalling_group_id
    if (filters.telecalling_group_id) {
      conditions.push('tu.telecalling_group_id = ?');
      params.push(filters.telecalling_group_id);
    }

    // Filter by status
    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    // Search filter
    if (filters.search) {
      conditions.push('(tu.name LIKE ? OR tu.mobile_number LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

     // Apply AC code filter to user list
    if (filters.ac_code) {
      conditions.push(`
      EXISTS (
        SELECT 1 FROM cati_survey_calling_interview i
        WHERE i.teleform_user_id = tu.teleform_user_id
        AND i.ac_code = ?
      )
    `);
      params.push(filters.ac_code);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = limit !== undefined ? `LIMIT ${limit} OFFSET ${offset || 0}` : '';

    const query = `
      SELECT 
        tu.teleform_user_id as user_id,
        tu.name as user_name,
        tu.mobile_number,
        tu.agency_id,
        tu.status
      FROM teleform_user tu
      ${whereClause}
      ORDER BY tu.created_at DESC
      ${limitClause}
    `;

    const telecallers = await executeCatiQuery<any>(query, params);

    // Get statistics for each telecaller
    const telecallerStats = await Promise.all(
      telecallers.map(async (user: any) => {
        // Get AC-wise statistics
        const acStatsQuery = `
          SELECT 
            i.ac_code,
            sma.ac_name,
            COUNT(*) as total_assigned,
            SUM(CASE WHEN i.status > 0 THEN 1 ELSE 0 END) as call_attempted,
            SUM(CASE WHEN i.status = 0 THEN 1 ELSE 0 END) as call_pending
          FROM cati_survey_calling_interview i
          LEFT JOIN survey_master_ac sma ON i.ac_code = sma.ac_code
          WHERE i.teleform_user_id = ?
          ${filters.ac_code ? 'AND i.ac_code = ?' : ''}
          GROUP BY i.ac_code, sma.ac_name
          ORDER BY i.ac_code ASC
        `;

        const acStatsParams = filters.ac_code ? [user.user_id, filters.ac_code] : [user.user_id];
        const acStats = await executeCatiQuery<any>(acStatsQuery, acStatsParams);

        // Get overall statistics
        const totalStatsQuery = `
          SELECT 
            COUNT(*) as total_assigned,
            SUM(CASE WHEN status > 0 THEN 1 ELSE 0 END) as total_call_attempted,
            SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as total_call_pending
          FROM cati_survey_calling_interview
          WHERE teleform_user_id = ?
          ${filters.ac_code ? 'AND ac_code = ?' : ''}
        `;

        const totalStatsParams = filters.ac_code ? [user.user_id, filters.ac_code] : [user.user_id];
        const totalStats = await executeCatiQueryOne<any>(totalStatsQuery, totalStatsParams);

        // Get agency name
        let agencyName = null;
        if (user.agency_id) {
          const agencyQuery = `SELECT agency_name FROM agency WHERE id = ?`;
          const agencyResult = await executeAnalyticsQueryOne<any>(agencyQuery, [user.agency_id]);
          agencyName = agencyResult?.agency_name || null;
        }

        return {
          user_id: user.user_id,
          user_name: user.user_name,
          mobile_number: user.mobile_number,
          user_type: 'telecaller' as const,
          agency_id: user.agency_id,
          agency_name: agencyName,
          status: user.status,
          total_assigned: parseInt(totalStats?.total_assigned) || 0,
          total_call_attempted: parseInt(totalStats?.total_call_attempted) || 0,
          total_call_pending: parseInt(totalStats?.total_call_pending) || 0,
          ac_wise_statistics: acStats.map((ac: any) => ({
            ac_code: ac.ac_code,
            ac_name: ac.ac_name || `AC ${ac.ac_code}`,
            total_assigned: parseInt(ac.total_assigned) || 0,
            call_attempted: parseInt(ac.call_attempted) || 0,
            call_pending: parseInt(ac.call_pending) || 0
          }))
        };
      })
    );

    return telecallerStats;
  }

  /**
   * Get QC user statistics
   */
  private async getQcUserStatistics(filters: IUnifiedUserStatisticsFilters, limit?: number, offset?: number): Promise<IUnifiedUserItem[]> {
    const conditions: string[] = [];
    const params: any[] = [];

    // Filter by qc - default to 1 if not provided (only show active QC users)
    if (filters.qc !== undefined) {
      conditions.push('tu.qc = ?');
      params.push(filters.qc);
    } else {
      // Default to qc = 1 when fetching QC users without explicit filter
      conditions.push('tu.qc = ?');
      params.push(1);
    }

    // Filter by teleform_user_id if provided
    if (filters.teleform_user_id) {
      conditions.push('tu.teleform_user_id = ?');
      params.push(filters.teleform_user_id);
    }

    // Filter by agency
    if (filters.agency_id) {
      conditions.push('tu.agency_id = ?');
      params.push(filters.agency_id);
    }

    // Filter by telecalling_group_id
    if (filters.telecalling_group_id) {
      conditions.push('tu.telecalling_group_id = ?');
      params.push(filters.telecalling_group_id);
    }

    // Filter by status
    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    // Search filter
    if (filters.search) {
      conditions.push('(tu.name LIKE ? OR tu.mobile_number LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }
    // Apply AC code filter to user list
    if (filters.ac_code) {
      conditions.push(`
      EXISTS (
        SELECT 1 FROM cati_survey_calling_interview i
        WHERE i.qc_teleform_user_id = tu.teleform_user_id
        AND i.ac_code = ?
      )
    `);
      params.push(filters.ac_code);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = limit !== undefined ? `LIMIT ${limit} OFFSET ${offset || 0}` : '';

    const query = `
      SELECT 
        tu.teleform_user_id as user_id,
        tu.name as user_name,
        tu.mobile_number,
        tu.agency_id,
        tu.status
      FROM teleform_user tu
      ${whereClause}
      ORDER BY tu.teleform_user_id ASC
      ${limitClause}
    `;

    const qcUsers = await executeCatiQuery<any>(query, params);

    // Get statistics for each QC user
    const qcUserStats = await Promise.all(
      qcUsers.map(async (user: any) => {
        // Get AC-wise QC statistics
        const acStatsQuery = `
          SELECT 
            csci.ac_code,
            sma.ac_name,
            COUNT(*) as total_assigned,
            COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as qc_pass,
            COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as qc_fail,
            COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as qc_pending
          FROM cati_survey_calling_interview csci
          LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
          WHERE csci.qc_teleform_user_id = ?
          ${filters.ac_code ? 'AND csci.ac_code = ?' : ''}
          GROUP BY csci.ac_code, sma.ac_name
          ORDER BY csci.ac_code ASC
        `;

        const acStatsParams = filters.ac_code ? [user.user_id, filters.ac_code] : [user.user_id];
        const acStats = await executeCatiQuery<any>(acStatsQuery, acStatsParams);

        // Get overall QC statistics
        const totalStatsQuery = `
          SELECT 
            COUNT(*) as total_assigned,
            COUNT(CASE WHEN qc_status = 1 AND consent = 1 AND thanks_future > 0 AND status = 2 THEN 1 END) as total_qc_pass,
            COUNT(CASE WHEN qc_status = 2 THEN 1 END) as total_qc_fail,
            COUNT(CASE WHEN qc_status = 3 THEN 1 END) as total_qc_pending
          FROM cati_survey_calling_interview
          WHERE qc_teleform_user_id = ?
          ${filters.ac_code ? 'AND ac_code = ?' : ''}
        `;

        const totalStatsParams = filters.ac_code ? [user.user_id, filters.ac_code] : [user.user_id];
        const totalStats = await executeCatiQueryOne<any>(totalStatsQuery, totalStatsParams);

        // Get agency name
        let agencyName = null;
        if (user.agency_id) {
          const agencyQuery = `SELECT agency_name FROM agency WHERE id = ?`;
          const agencyResult = await executeAnalyticsQueryOne<any>(agencyQuery, [user.agency_id]);
          agencyName = agencyResult?.agency_name || null;
        }

        return {
          user_id: user.user_id,
          user_name: user.user_name,
          mobile_number: user.mobile_number,
          user_type: 'qc_user' as const,
          agency_id: user.agency_id,
          agency_name: agencyName,
          status: user.status,
          total_assigned: parseInt(totalStats?.total_assigned) || 0,
          total_qc_pass: parseInt(totalStats?.total_qc_pass) || 0,
          total_qc_fail: parseInt(totalStats?.total_qc_fail) || 0,
          total_qc_pending: parseInt(totalStats?.total_qc_pending) || 0,
          ac_wise_statistics: acStats.map((ac: any) => ({
            ac_code: ac.ac_code,
            ac_name: ac.ac_name || `AC ${ac.ac_code}`,
            total_assigned: parseInt(ac.total_assigned) || 0,
            qc_pass: parseInt(ac.qc_pass) || 0,
            qc_fail: parseInt(ac.qc_fail) || 0,
            qc_pending: parseInt(ac.qc_pending) || 0
          }))
        };
      })
    );

    return qcUserStats;
  }

  /**
   * Get data_entry user statistics
   */
  private async getDataEntryUserStatistics(filters: IUnifiedUserStatisticsFilters, limit?: number, offset?: number): Promise<IUnifiedUserItem[]> {
    const conditions: string[] = [];
    const params: any[] = [];

    // Filter by data_entry - default to 1 if not provided (only show active QC users)
    if (filters.data_entry !== undefined) {
      conditions.push('tu.data_entry = ?');
      params.push(filters.data_entry);
    } else {
      // Default to data_entry = 1 when fetching data_entry users without explicit filter
      conditions.push('tu.data_entry = ?');
      params.push(1);
    }

    // Filter by teleform_user_id if provided
    if (filters.teleform_user_id) {
      conditions.push('tu.teleform_user_id = ?');
      params.push(filters.teleform_user_id);
    }

    // Filter by agency
    if (filters.agency_id) {
      conditions.push('tu.agency_id = ?');
      params.push(filters.agency_id);
    }

    // Filter by telecalling_group_id
    if (filters.telecalling_group_id) {
      conditions.push('tu.telecalling_group_id = ?');
      params.push(filters.telecalling_group_id);
    }

    // Filter by status
    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    // Search filter
    if (filters.search) {
      conditions.push('(tu.name LIKE ? OR tu.mobile_number LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

     // Apply AC code filter to user list
    if (filters.ac_code) {
      conditions.push(`
      EXISTS (
        SELECT 1 FROM cati_survey_calling_interview i
        WHERE i.data_entry_user = tu.teleform_user_id
        AND i.ac_code = ?
      )
    `);
      params.push(filters.ac_code);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = limit !== undefined ? `LIMIT ${limit} OFFSET ${offset || 0}` : '';

    const query = `
      SELECT 
        tu.teleform_user_id as user_id,
        tu.name as user_name,
        tu.mobile_number,
        tu.agency_id,
        tu.status
      FROM teleform_user tu
      ${whereClause}
      ORDER BY tu.teleform_user_id ASC
      ${limitClause}
    `;

    const dataentryUsers = await executeCatiQuery<any>(query, params);

    // Get statistics for each data entry user
    const dataentryUserStats = await Promise.all(
      dataentryUsers.map(async (user: any) => {
        // Get AC-wise QC statistics
        const acStatsQuery = `
          SELECT 
            csci.ac_code,
            sma.ac_name,
            COUNT(*) as total_assigned,
            COUNT(CASE WHEN csci.data_entry_status = 1 AND csci.status = 2 THEN 1 END) as data_entry_pass,
            COUNT(CASE WHEN csci.data_entry_status = 0 THEN 1 END) as data_entry_pending
          FROM cati_survey_calling_interview csci
          LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
          WHERE csci.data_entry_user = ?
          ${filters.ac_code ? 'AND csci.ac_code = ?' : ''}
          GROUP BY csci.ac_code, sma.ac_name
          ORDER BY csci.ac_code ASC
        `;

        const acStatsParams = filters.ac_code ? [user.user_id, filters.ac_code] : [user.user_id];
        const acStats = await executeCatiQuery<any>(acStatsQuery, acStatsParams);

        // Get overall QC statistics
        const totalStatsQuery = `
          SELECT 
            COUNT(*) as total_assigned,
            COUNT(CASE WHEN data_entry_status = 1 AND status = 2 THEN 1 END) as data_entry_pass,
            COUNT(CASE WHEN data_entry_status = 0 THEN 1 END) as data_entry_pending
          FROM cati_survey_calling_interview
          WHERE data_entry_user = ?
          ${filters.ac_code ? 'AND ac_code = ?' : ''}
        `;

        const totalStatsParams = filters.ac_code ? [user.user_id, filters.ac_code] : [user.user_id];
        const totalStats = await executeCatiQueryOne<any>(totalStatsQuery, totalStatsParams);

        // Get agency name
        let agencyName = null;
        if (user.agency_id) {
          const agencyQuery = `SELECT agency_name FROM agency WHERE id = ?`;
          const agencyResult = await executeAnalyticsQueryOne<any>(agencyQuery, [user.agency_id]);
          agencyName = agencyResult?.agency_name || null;
        }

        return {
          user_id: user.user_id,
          user_name: user.user_name,
          mobile_number: user.mobile_number,
          user_type: 'data_entry' as const,
          agency_id: user.agency_id,
          agency_name: agencyName,
          status: user.status,
          total_assigned: parseInt(totalStats?.total_assigned) || 0,
          data_entry_pass: parseInt(totalStats?.data_entry_pass) || 0,
          data_entry_pending: parseInt(totalStats?.data_entry_pending) || 0,
          ac_wise_statistics: acStats.map((ac: any) => ({
            ac_code: ac.ac_code,
            ac_name: ac.ac_name || `AC ${ac.ac_code}`,
            total_assigned: parseInt(ac.total_assigned) || 0,
            data_entry_pass: parseInt(ac.data_entry_pass) || 0,
            data_entry_pending: parseInt(ac.data_entry_pending) || 0
          }))
        };
      })
    );

    return dataentryUserStats;
  }

  /**
   * Get total user count based on filters
   */
  private async getTotalUserCount(filters: IUnifiedUserStatisticsFilters): Promise<number> {
    const includeTelecallers = filters.fill_form !== undefined;
    const includeQcUsers = filters.qc !== undefined;
    const includeDataEntryUsers = filters.data_entry !== undefined;
    let totalCount = 0;

    if (includeTelecallers) {
      const telecallerConditions: string[] = [];
      const telecallerParams: any[] = [];

      telecallerConditions.push('fill_form = ?');
      telecallerParams.push(filters.fill_form);

      if (filters.agency_id) {
        telecallerConditions.push('agency_id = ?');
        telecallerParams.push(filters.agency_id);
      }
      if (filters.telecalling_group_id) {
        telecallerConditions.push('telecalling_group_id = ?');
        telecallerParams.push(filters.telecalling_group_id);
      }
      if (filters.status !== undefined) {
        telecallerConditions.push('status = ?');
        telecallerParams.push(filters.status);
      }
      if (filters.search) {
        telecallerConditions.push('(name LIKE ? OR mobile_number LIKE ?)');
        telecallerParams.push(`%${filters.search}%`, `%${filters.search}%`);
      }
       // Apply AC code filter to user list
      if (filters.ac_code) {
         telecallerConditions.push(`
       EXISTS (
         SELECT 1 FROM cati_survey_calling_interview i
         WHERE i.teleform_user_id = teleform_user.teleform_user_id
         AND i.ac_code = ?
       )
     `);
         telecallerParams.push(filters.ac_code);
       }

      const telecallerWhereClause = `WHERE ${telecallerConditions.join(' AND ')}`;
      const telecallerCountQuery = `SELECT COUNT(*) as count FROM teleform_user ${telecallerWhereClause}`;
      const telecallerCount = await executeCatiQueryOne<{ count: number }>(telecallerCountQuery, telecallerParams);
      totalCount += telecallerCount?.count || 0;
    }

    if (includeQcUsers) {
      const qcConditions: string[] = [];
      const qcParams: any[] = [];

      qcConditions.push('qc = ?');
      qcParams.push(filters.qc);

      if (filters.agency_id) {
        qcConditions.push('agency_id = ?');
        qcParams.push(filters.agency_id);
      }
      if (filters.telecalling_group_id) {
        qcConditions.push('telecalling_group_id = ?');
        qcParams.push(filters.telecalling_group_id);
      }
      if (filters.status !== undefined) {
        qcConditions.push('status = ?');
        qcParams.push(filters.status);
      }
      if (filters.search) {
        qcConditions.push('(name LIKE ? OR mobile_number LIKE ?)');
        qcParams.push(`%${filters.search}%`, `%${filters.search}%`);
      }
      // Apply AC code filter to user list
      if (filters.ac_code) {
         qcConditions.push(`
       EXISTS (
         SELECT 1 FROM cati_survey_calling_interview i
         WHERE i.qc_teleform_user_id = teleform_user.teleform_user_id
         AND i.ac_code = ?
       )
     `);
         qcParams.push(filters.ac_code);
       }

      const qcWhereClause = `WHERE ${qcConditions.join(' AND ')}`;
      const qcCountQuery = `SELECT COUNT(*) as count FROM teleform_user ${qcWhereClause}`;
      const qcCount = await executeCatiQueryOne<{ count: number }>(qcCountQuery, qcParams);
      totalCount += qcCount?.count || 0;
    }
     if (includeDataEntryUsers) {
      const dataentryConditions: string[] = [];
      const dataentryParams: any[] = [];

      dataentryConditions.push('fill_form = ?');
      dataentryParams.push(filters.fill_form);

      if (filters.agency_id) {
        dataentryConditions.push('agency_id = ?');
        dataentryParams.push(filters.agency_id);
      }
      if (filters.telecalling_group_id) {
        dataentryConditions.push('telecalling_group_id = ?');
        dataentryParams.push(filters.telecalling_group_id);
      }
      if (filters.status !== undefined) {
        dataentryConditions.push('status = ?');
        dataentryParams.push(filters.status);
      }
      if (filters.search) {
        dataentryConditions.push('(name LIKE ? OR mobile_number LIKE ?)');
        dataentryParams.push(`%${filters.search}%`, `%${filters.search}%`);
      }
       // Apply AC code filter to user list
      if (filters.ac_code) {
         dataentryConditions.push(`
       EXISTS (
         SELECT 1 FROM cati_survey_calling_interview i
         WHERE i.data_entry_user = teleform_user.teleform_user_id
         AND i.ac_code = ?
       )
     `);
         dataentryParams.push(filters.ac_code);
       }

      const dataentryWhereClause = `WHERE ${dataentryConditions.join(' AND ')}`;
      const dataentryCountQuery = `SELECT COUNT(*) as count FROM teleform_user ${dataentryWhereClause}`;
      const dataentryCount = await executeCatiQueryOne<{ count: number }>(dataentryCountQuery, dataentryParams);
      totalCount += dataentryCount?.count || 0;
    }

    return totalCount;
  }
}

