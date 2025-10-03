import { executeAnalyticsQuery } from '@/database/analytics';
import {
  GpsMapQueryParams,
  GpsMapRepositoryResponse,
  InterviewRecord,
  InterviewDetailRecord,
  GpsMapFilters,
  INTERVIEW_STATUS,
  STATUS_LABELS,
  MARKER_COLORS
} from '@/interfaces/dataquality/gps-map.interfaces';
import { logger } from '@/utils/logger';

/**
 * GPS Map Repository
 * Handles data access for GPS mapping functionality
 */
export class GpsMapRepository {

  /**
   * Get GPS map data with interview markers
   * Implements the same logic as PHP gpssearch method
   */
  async getGpsMapData(params: GpsMapQueryParams): Promise<GpsMapRepositoryResponse<InterviewRecord>> {
    try {
      const { limit = 2000, offset = 0 } = params;
      
      // Build the query based on PHP implementation
      let query = `
        SELECT 
          \`server_id\`, 
          \`gps\`, 
          \`status\`, 
          \`app_instance_id\`, 
          \`start_time\`,
          \`interviewer_id\`,
          \`user_id\`,
          \`interview_date\`,
          \`ac_code\`,
          \`ps_code\`,
          \`device_id\`,
          \`collect_device_id\`,
          \`over_achievement\`,
          \`photo_ps\`,
          \`photo_selfie\`,
          \`status_reason_reject\`,
          \`server_date\`,
          \`agency_id\`
        FROM \`interview\`
      `;
      
      const queryParams: any[] = [];
      const conditions: string[] = [];
      
      // Apply exact match filters (matching PHP andFilterWhere logic)
      if (params.server_id) {
        conditions.push('`server_id` = ?');
        queryParams.push(params.server_id);
      }
      
      if (params.agency_id) {
        conditions.push('`agency_id` = ?');
        queryParams.push(params.agency_id);
      }
      
      if (params.over_achievement !== undefined) {
        conditions.push('`over_achievement` = ?');
        queryParams.push(params.over_achievement);
      }
      
      if (params.ac_code) {
        conditions.push('`ac_code` = ?');
        queryParams.push(params.ac_code);
      }
      
      if (params.status !== undefined) {
        conditions.push('`status` = ?');
        queryParams.push(params.status);
      }
      
      if (params.status_reason_reject !== undefined) {
        conditions.push('`status_reason_reject` = ?');
        queryParams.push(params.status_reason_reject);
      }
      
      if (params.photo_ps !== undefined) {
        conditions.push('`photo_ps` = ?');
        queryParams.push(params.photo_ps);
      }
      
      if (params.photo_selfie !== undefined) {
        conditions.push('`photo_selfie` = ?');
        queryParams.push(params.photo_selfie);
      }
      
      if (params.interviewer_id) {
        conditions.push('`interviewer_id` = ?');
        queryParams.push(params.interviewer_id);
      }
      
      if (params.user_id) {
        conditions.push('`user_id` = ?');
        queryParams.push(params.user_id);
      }
      
      if (params.ps_code) {
        conditions.push('`ps_code` = ?');
        queryParams.push(params.ps_code);
      }
      
      // Apply LIKE filters (matching PHP andFilterWhere LIKE logic)
      if (params.interview_date) {
        conditions.push('`interview_date` LIKE ?');
        queryParams.push(`%${params.interview_date}%`);
      }
      
      if (params.server_date) {
        conditions.push('`server_date` LIKE ?');
        queryParams.push(`%${params.server_date}%`);
      }
      
      if (params.collect_device_id) {
        conditions.push('`collect_device_id` LIKE ?');
        queryParams.push(`%${params.collect_device_id}%`);
      }
      
      if (params.device_id) {
        conditions.push('`device_id` LIKE ?');
        queryParams.push(`%${params.device_id}%`);
      }
      
      // Add WHERE clause if conditions exist
      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }
      
      // Order by app_instance_id ascending (matching PHP implementation)
      query += ` ORDER BY \`app_instance_id\` ASC`;
      
      // Add limit and offset
      query += ` LIMIT ${limit} OFFSET ${offset}`;
      
      logger.info('GPS Map Query:', { query, queryParams });
      
      const results = await executeAnalyticsQuery(query, queryParams) as InterviewRecord[];
      
      // Get total count for pagination
      const countQuery = this.buildCountQuery(params);
      const countResult = await executeAnalyticsQuery(countQuery, queryParams.slice(0, -2)); // Remove limit/offset params
      const totalCount = (countResult as any[])[0]?.total || 0;
      
      return {
        data: results,
        total_count: totalCount,
        limit,
        offset
      };
      
    } catch (error) {
      logger.error('Error in getGpsMapData:', error);
      throw error;
    }
  }

  /**
   * Get detailed interview information for map info window
   */
  async getInterviewDetail(serverId: number): Promise<InterviewDetailRecord> {
    try {
      const query = `
        SELECT 
          i.server_id,
          i.interviewer_id,
          i.user_id,
          i.interview_date,
          i.ac_code,
          i.ps_code,
          i.status,
          i.gps,
          i.start_time,
          i.end_time,
          i.device_id,
          i.collect_device_id,
          i.over_achievement,
          i.photo_ps,
          i.photo_selfie,
          i.status_reason_reject,
          i.server_date,
          i.agency_id,
          ma.ac_name,
          ma.district_name,
          mps.polling_station_name,
          mps.polling_station_no
        FROM \`interview\` i
        LEFT JOIN \`master_ac\` ma ON i.ac_code = ma.ac_code
        LEFT JOIN \`master_polling_station\` mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
        WHERE i.server_id = ?
      `;
      
      const results = await executeAnalyticsQuery(query, [serverId]) as InterviewDetailRecord[];
      
      if (!results || results.length === 0) {
        throw new Error(`Interview with server_id ${serverId} not found`);
      }
      
      return results[0];
      
    } catch (error) {
      logger.error('Error in getInterviewDetail:', error);
      throw error;
    }
  }

  /**
   * Get interview status options for dropdown
   */
  async getStatusOptions(): Promise<Array<{ value: number; label: string }>> {
    return [
      { value: INTERVIEW_STATUS.UNDER_QC, label: STATUS_LABELS[INTERVIEW_STATUS.UNDER_QC] },
      { value: INTERVIEW_STATUS.QC_COMPLETED, label: STATUS_LABELS[INTERVIEW_STATUS.QC_COMPLETED] },
      { value: INTERVIEW_STATUS.UNDER_REQC, label: STATUS_LABELS[INTERVIEW_STATUS.UNDER_REQC] },
      { value: INTERVIEW_STATUS.REQC_COMPLETED, label: STATUS_LABELS[INTERVIEW_STATUS.REQC_COMPLETED] },
      { value: INTERVIEW_STATUS.VALID, label: STATUS_LABELS[INTERVIEW_STATUS.VALID] },
      { value: INTERVIEW_STATUS.REJECT, label: STATUS_LABELS[INTERVIEW_STATUS.REJECT] },
      { value: INTERVIEW_STATUS.INVALID, label: STATUS_LABELS[INTERVIEW_STATUS.INVALID] }
    ];
  }

  /**
   * Get list of distinct enumerators
   */
  async getEnumeratorList(): Promise<Array<{ user_id: number }>> {
    const query = `
      SELECT DISTINCT user_id 
      FROM \`interview\` 
      WHERE user_id IS NOT NULL AND user_id != 0
      ORDER BY user_id ASC
    `;
    
    return await executeAnalyticsQuery(query) as Array<{ user_id: number }>;
  }

  /**
   * Get interview dates based on selected interviewer/enumerator
   */
  async getInterviewDateList(params: { interviewer_id?: string; user_id?: number }): Promise<Array<{ interview_date: string }>> {
    let query = `
      SELECT DISTINCT interview_date 
      FROM \`interview\`
      WHERE interview_date IS NOT NULL
    `;
    
    const queryParams: any[] = [];
    const conditions: string[] = [];
    
    if (params.interviewer_id) {
      conditions.push('interviewer_id = ?');
      queryParams.push(params.interviewer_id);
    }
    
    if (params.user_id) {
      conditions.push('user_id = ?');
      queryParams.push(params.user_id);
    }
    
    if (conditions.length > 0) {
      query += ` AND ${conditions.join(' AND ')}`;
    }
    
    query += ` ORDER BY interview_date DESC`;
    
    return await executeAnalyticsQuery(query, queryParams) as Array<{ interview_date: string }>;
  }

  /**
   * Get PS codes based on filters
   */
  async getPsCodesList(params: { 
    interviewer_id?: string; 
    user_id?: number; 
    interview_date?: string; 
    device_id?: string; 
  }): Promise<Array<{ ps_code: string }>> {
    let query = `
      SELECT DISTINCT ps_code 
      FROM \`interview\`
      WHERE ps_code IS NOT NULL AND ps_code != ''
    `;
    
    const queryParams: any[] = [];
    const conditions: string[] = [];
    
    if (params.interviewer_id) {
      conditions.push('interviewer_id = ?');
      queryParams.push(params.interviewer_id);
    }
    
    if (params.user_id) {
      conditions.push('user_id = ?');
      queryParams.push(params.user_id);
    }
    
    if (params.interview_date) {
      conditions.push('interview_date = ?');
      queryParams.push(params.interview_date);
    }
    
    if (params.device_id) {
      conditions.push('device_id LIKE ?');
      queryParams.push(`%${params.device_id}%`);
    }
    
    if (conditions.length > 0) {
      query += ` AND ${conditions.join(' AND ')}`;
    }
    
    query += ` ORDER BY ps_code DESC`;
    
    return await executeAnalyticsQuery(query, queryParams) as Array<{ ps_code: string }>;
  }

  /**
   * Get polling station locations for map markers
   */
  async getPollingStationLocations(params: { ac_code?: number }): Promise<Array<{
    ac_code: number;
    ps_code: string;
    polling_station_name: string;
    gps: string;
  }>> {
    let query = `
      SELECT DISTINCT 
        ac_code,
        polling_station_no as ps_code,
        polling_station_name,
        gps
      FROM \`master_polling_station\`
      WHERE gps IS NOT NULL AND gps != ''
    `;
    
    const queryParams: any[] = [];
    
    if (params.ac_code) {
      query += ` AND ac_code = ?`;
      queryParams.push(params.ac_code);
    }
    
    query += ` ORDER BY ac_code, polling_station_no ASC`;
    
    return await executeAnalyticsQuery(query, queryParams) as Array<{
      ac_code: number;
      ps_code: string;
      polling_station_name: string;
      gps: string;
    }>;
  }

  /**
   * Build count query for pagination
   */
  private buildCountQuery(params: GpsMapQueryParams): string {
    let query = `SELECT COUNT(*) as total FROM \`interview\``;
    
    const conditions: string[] = [];
    
    // Apply the same filters as main query
    if (params.server_id) {
      conditions.push('`server_id` = ?');
    }
    
    if (params.agency_id) {
      conditions.push('`agency_id` = ?');
    }
    
    if (params.over_achievement !== undefined) {
      conditions.push('`over_achievement` = ?');
    }
    
    if (params.ac_code) {
      conditions.push('`ac_code` = ?');
    }
    
    if (params.status !== undefined) {
      conditions.push('`status` = ?');
    }
    
    if (params.status_reason_reject !== undefined) {
      conditions.push('`status_reason_reject` = ?');
    }
    
    if (params.photo_ps !== undefined) {
      conditions.push('`photo_ps` = ?');
    }
    
    if (params.photo_selfie !== undefined) {
      conditions.push('`photo_selfie` = ?');
    }
    
    if (params.interviewer_id) {
      conditions.push('`interviewer_id` = ?');
    }
    
    if (params.user_id) {
      conditions.push('`user_id` = ?');
    }
    
    if (params.ps_code) {
      conditions.push('`ps_code` = ?');
    }
    
    if (params.interview_date) {
      conditions.push('`interview_date` LIKE ?');
    }
    
    if (params.server_date) {
      conditions.push('`server_date` LIKE ?');
    }
    
    if (params.collect_device_id) {
      conditions.push('`collect_device_id` LIKE ?');
    }
    
    if (params.device_id) {
      conditions.push('`device_id` LIKE ?');
    }
    
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    
    return query;
  }
}
