/**
 * Interview List Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for Interview List functionality
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { 
  IInterviewListRepository, 
  IInterviewListResponse, 
  IInterviewListFilters,
  IInterviewRecord,
  IPagination,
  ISort
} from '@/interfaces/dataquality/interview-list.interfaces';
import { BaseRepository } from '@/repositories/base.repository';
import { logger } from '@/utils/logger';

export class InterviewListRepository extends BaseRepository implements IInterviewListRepository {
  
  async getInterviewList(filters: IInterviewListFilters): Promise<IInterviewListResponse> {
    try {
      const {
        server_id,
        interview_date,
        ac_code,
        interviewer_id,
        qc_date,
        qc_id,
        audio_qc_status,
        audio1_status,
        qc_scenario_color,
        agency_id = 1, // Default agency_id
        status,
        tele_qc_status,
        gps_qc_status,
        broadcast_status,
        over_achievement,
        ps_code,
        mobile_no,
        device_id,
        collect_device_id
      } = filters;

      // First, get QC user IDs for the agency (critical for filtering)
      const qcUsersQuery = `
        SELECT qc_id 
        FROM qc_user 
        WHERE agency_id = ? 
          AND (tele = 1 OR audio = 1)
      `;
      
      const qcUsers = await executeAnalyticsQuery<any>(qcUsersQuery, [agency_id]);
      const qcIds = qcUsers.map((user: any) => user.qc_id);
      
      if (qcIds.length === 0) {
        // No QC users found, return empty result
        return {
          data: [],
          pagination: {
            page: 1,
            pageSize: 50,
            totalCount: 0,
            pageCount: 0
          },
          sort: {
            defaultOrder: {
              server_id: 'ASC'
            }
          }
        };
      }

      // Build main query with all filters
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Base QC filter - only interviews with QC status 1 or 2
      whereConditions.push('(tele_qc IN (1,2) OR audio_qc IN (1,2))');

      // QC user filter - include interviews QC'd by agency's QC users
      const qcIdsPlaceholder = qcIds.map(() => '?').join(',');
      whereConditions.push(`(tele_qc_id IN (${qcIdsPlaceholder}) OR audio_qc_id IN (${qcIdsPlaceholder}))`);
      queryParams.push(...qcIds, ...qcIds);

      // Apply other filters
      if (server_id) {
        whereConditions.push('server_id = ?');
        queryParams.push(server_id);
      }

      if (interview_date) {
        whereConditions.push('interview_date LIKE ?');
        queryParams.push(`%${interview_date}%`);
      }

      if (ac_code) {
        whereConditions.push('ac_code = ?');
        queryParams.push(ac_code);
      }

      if (interviewer_id) {
        whereConditions.push('interviewer_id = ?');
        queryParams.push(interviewer_id);
      }

      if (qc_id) {
        whereConditions.push('(tele_qc_id = ? OR audio_qc_id = ?)');
        queryParams.push(qc_id, qc_id);
      }

      if (audio_qc_status) {
        whereConditions.push('audio_qc_status = ?');
        queryParams.push(audio_qc_status);
      }

      if (audio1_status) {
        whereConditions.push('audio1_status = ?');
        queryParams.push(audio1_status);
      }

      if (qc_scenario_color) {
        whereConditions.push('qc_scenario_color = ?');
        queryParams.push(qc_scenario_color);
      }

      if (status) {
        whereConditions.push('status = ?');
        queryParams.push(status);
      }

      if (tele_qc_status) {
        whereConditions.push('tele_qc_status = ?');
        queryParams.push(tele_qc_status);
      }

      if (gps_qc_status) {
        whereConditions.push('gps_qc_status = ?');
        queryParams.push(gps_qc_status);
      }

      if (broadcast_status) {
        whereConditions.push('broadcast_status = ?');
        queryParams.push(broadcast_status);
      }

      if (over_achievement) {
        whereConditions.push('over_achievement = ?');
        queryParams.push(over_achievement);
      }

      if (ps_code) {
        whereConditions.push('ps_code = ?');
        queryParams.push(ps_code);
      }

      if (mobile_no) {
        whereConditions.push('mobile_no = ?');
        queryParams.push(mobile_no);
      }

      if (device_id) {
        whereConditions.push('device_id = ?');
        queryParams.push(device_id);
      }

      if (collect_device_id) {
        whereConditions.push('collect_device_id = ?');
        queryParams.push(collect_device_id);
      }

      // QC Date filtering (supports both single date and multiple dates)
      if (qc_date) {
        if (Array.isArray(qc_date)) {
          // Multiple dates: IN clause
          const qcDatePlaceholder = qc_date.map(() => '?').join(',');
          whereConditions.push(`(tele_qc_complete_date IN (${qcDatePlaceholder}) OR audio_qc_complete_date IN (${qcDatePlaceholder}))`);
          queryParams.push(...qc_date, ...qc_date);
        } else {
          // Single date: equality
          whereConditions.push('(tele_qc_complete_date = ? OR audio_qc_complete_date = ?)');
          queryParams.push(qc_date, qc_date);
        }
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total count for pagination
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        ${whereClause}
      `;
      
      const countResult = await executeAnalyticsQueryOne<any>(countQuery, queryParams);
      const totalCount = countResult?.total_count || 0;

      // Main query with pagination
      const mainQuery = `
        SELECT 
          i.server_id,
          i.interview_date,
          i.ac_code,
          CONCAT(ma.ac_name, ' (', ma.ac_code, ')') as ac_name,
          i.interviewer_id,
          i.respondent_name,
          i.gender,
          i.audio_qc_complete_date,
          i.audio_qc_status,
          i.audio_qc_id,
          i.audio1_status,
          i.mobile_no,
          i.status,
          i.tele_qc_status,
          i.gps_qc_status,
          i.broadcast_status,
          i.over_achievement,
          i.ps_code,
          i.device_id,
          i.collect_device_id,
          i.tele_qc_complete_date,
          i.tele_qc_id,
          i.qc_scenario,
          i.qc_scenario_color
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        ${whereClause}
        ORDER BY i.server_id ASC
        LIMIT 50 OFFSET 0
      `;

      const results = await executeAnalyticsQuery<any>(mainQuery, queryParams);

      // Process results
      const interviews: IInterviewRecord[] = results.map((row: any) => ({
        server_id: row.server_id,
        interview_date: row.interview_date,
        ac_code: row.ac_code,
        ac_name: row.ac_name || `AC ${row.ac_code}`,
        interviewer_id: row.interviewer_id,
        respondent_name: row.respondent_name,
        gender: row.gender,
        audio_qc_complete_date: row.audio_qc_complete_date,
        audio_qc_status: row.audio_qc_status,
        audio_qc_id: row.audio_qc_id,
        audio1_status: row.audio1_status,
        mobile_no: row.mobile_no,
        status: row.status,
        tele_qc_status: row.tele_qc_status,
        gps_qc_status: row.gps_qc_status,
        broadcast_status: row.broadcast_status,
        over_achievement: row.over_achievement,
        ps_code: row.ps_code,
        device_id: row.device_id,
        collect_device_id: row.collect_device_id,
        tele_qc_complete_date: row.tele_qc_complete_date,
        tele_qc_id: row.tele_qc_id,
        qc_scenario: row.qc_scenario,
        qc_scenario_color: row.qc_scenario_color
      }));

      // Calculate pagination
      const pageSize = 50;
      const pageCount = Math.ceil(totalCount / pageSize);

      const pagination: IPagination = {
        page: 1,
        pageSize,
        totalCount,
        pageCount
      };

      const sort: ISort = {
        defaultOrder: {
          server_id: 'ASC'
        }
      };

      logger.info('InterviewListRepository: Successfully retrieved interview list', {
        totalCount,
        returnedCount: interviews.length,
        filters: {
          server_id,
          interview_date,
          ac_code,
          interviewer_id,
          qc_id,
          audio_qc_status,
          qc_scenario_color,
          agency_id
        }
      });

      return {
        data: interviews,
        pagination,
        sort
      };

    } catch (error) {
      this.logError('getInterviewList', error);
      throw error;
    }
  }
}
