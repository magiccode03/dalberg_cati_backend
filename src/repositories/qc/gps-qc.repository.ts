/**
 * GPS QC Repository
 * Data access layer for GPS Quality Control functionality
 */

import { BaseRepository } from '@/repositories/base.repository';
import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate } from '@/database/analytics';
import { 
  IGpsQcFilters, 
  IGpsQcRecord, 
  IGpsQcResponse,
  IGpsQcPageFilters,
  IGpsMapData,
  IPollingStationData,
  IEnumeratorProgress,
  IInterviewDetail,
  IRejectInterviewParams
} from '@/interfaces/qc/gps-qc.interfaces';
import { logger } from '@/utils/logger';

export class GpsQcRepository extends BaseRepository {
  private readonly INTERVIEW_TABLE = 'interview';
  private readonly STATUS_RECIVIED = 30; // Status for pending GPS QC

  /**
   * Get GPS QC records grouped by enumerator, interview date, and device
   */
  async getGpsQcRecords(filters: IGpsQcFilters): Promise<{
    records: IGpsQcRecord[];
    totalCount: number;
  }> {
    try {
      this.logInfo('getGpsQcRecords', 'Fetching GPS QC records', { filters });

      const { whereClause, queryParams } = this.buildGpsQcWhereClause(filters);
      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const offset = (page - 1) * limit;

      // Ensure limit and offset are integers (MySQL LIMIT/OFFSET must be integers)
      const limitInt = Math.floor(Math.max(1, limit));
      const offsetInt = Math.floor(Math.max(0, offset));

      // Main query: Group by ac_code, user_id, interview_date, device_id, interviewer_id
      const mainQuery = `
        SELECT 
          ac_code,
          user_id,
          interview_date,
          device_id,
          interviewer_id,
          COUNT(1) as total_interview
        FROM ${this.INTERVIEW_TABLE}
        ${whereClause}
        GROUP BY ac_code, user_id, interview_date, device_id, interviewer_id
        ORDER BY interview_date DESC, user_id ASC, device_id ASC
        LIMIT ${limitInt} OFFSET ${offsetInt}
      `;

      // Count query for total grouped records
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM (
          SELECT 
            ac_code,
            user_id,
            interview_date,
            device_id,
            interviewer_id
          FROM ${this.INTERVIEW_TABLE}
          ${whereClause}
          GROUP BY ac_code, user_id, interview_date, device_id, interviewer_id
        ) as grouped_records
      `;

      const [records, countResult] = await Promise.all([
        executeAnalyticsQuery<IGpsQcRecord>(mainQuery, queryParams),
        executeAnalyticsQueryOne<{ total_count: number }>(countQuery, queryParams)
      ]);

      const totalCount = countResult?.total_count || 0;

      this.logInfo('getGpsQcRecords', 'GPS QC records fetched successfully', {
        recordsCount: records.length,
        totalCount
      });

      return {
        records: records || [],
        totalCount
      };
    } catch (error) {
      this.logError('getGpsQcRecords', error, { filters });
      throw error;
    }
  }

  /**
   * Build WHERE clause for GPS QC query
   */
  private buildGpsQcWhereClause(filters: IGpsQcFilters): {
    whereClause: string;
    queryParams: any[];
  } {
    const conditions: string[] = [];
    const params: any[] = [];

    // Base condition: status = 30 (STATUS_RECIVIED - pending GPS QC)
    conditions.push('status = ?');
    params.push(this.STATUS_RECIVIED);

    // Filter by user_id (can be single value or array)
    if (filters.user_id !== undefined) {
      if (Array.isArray(filters.user_id)) {
        if (filters.user_id.length > 0) {
          const placeholders = filters.user_id.map(() => '?').join(',');
          conditions.push(`user_id IN (${placeholders})`);
          params.push(...filters.user_id);
        }
      } else {
        conditions.push('user_id = ?');
        params.push(filters.user_id);
      }
    }

    // Filter by interview_date (can be single value or array)
    if (filters.interview_date !== undefined) {
      if (Array.isArray(filters.interview_date)) {
        if (filters.interview_date.length > 0) {
          const placeholders = filters.interview_date.map(() => '?').join(',');
          conditions.push(`interview_date IN (${placeholders})`);
          params.push(...filters.interview_date);
        }
      } else {
        conditions.push('interview_date = ?');
        params.push(filters.interview_date);
      }
    }

    // Filter by device_id
    if (filters.device_id) {
      conditions.push('device_id = ?');
      params.push(filters.device_id);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : 'WHERE 1=1';

    return { whereClause, queryParams: params };
  }

  /**
   * Verify QC user has GPS QC permissions
   */
  async verifyGpsQcPermission(qc_id: number): Promise<boolean> {
    try {
      const query = `
        SELECT id, qc_id, gps, status
        FROM qc_user
        WHERE qc_id = ? AND status = 1 AND gps = 1
        LIMIT 1
      `;

      const result = await executeAnalyticsQueryOne<any>(query, [qc_id]);
      return result !== null;
    } catch (error) {
      this.logError('verifyGpsQcPermission', error, { qc_id });
      return false;
    }
  }

  /**
   * Get GPS map data for qcpage endpoint
   */
  async getGpsMapData(filters: IGpsQcPageFilters, limit: number = 2000): Promise<IGpsMapData[]> {
    try {
      this.logInfo('getGpsMapData', 'Fetching GPS map data', { filters });

      const { whereClause, queryParams } = this.buildQcPageWhereClause(filters);

      // Ensure limit is an integer
      const limitInt = Math.floor(Math.max(1, limit));

      // Add GPS filter to ensure we only get records with valid GPS coordinates
      // Use DISTINCT on server_id to avoid duplicates (server_id should be unique)
      // Filter out invalid GPS coordinates
      const gpsConditions = [
        'gps IS NOT NULL',
        "gps != ''",
        "gps != '0,0'",
        "TRIM(gps) != ''"
      ];
      
      const finalWhereClause = whereClause.includes('WHERE') 
        ? `${whereClause} AND ${gpsConditions.join(' AND ')}`
        : `WHERE ${gpsConditions.join(' AND ')}`;
      
      const query = `
        SELECT DISTINCT
          server_id,
          gps,
          status,
          app_instance_id,
          start_time
        FROM ${this.INTERVIEW_TABLE}
        ${finalWhereClause}
        ORDER BY app_instance_id ASC
        LIMIT ${limitInt}
      `;

      const results = await executeAnalyticsQuery<IGpsMapData>(query, queryParams);

      // Additional deduplication by server_id (in case DISTINCT didn't catch everything)
      // This ensures we never return duplicate server_ids
      const uniqueResults = results.reduce((acc: IGpsMapData[], current: IGpsMapData) => {
        const exists = acc.find(item => item.server_id === current.server_id);
        if (!exists) {
          acc.push(current);
        }
        return acc;
      }, []);

      this.logInfo('getGpsMapData', 'GPS map data fetched successfully', {
        count: uniqueResults.length,
        originalCount: results.length,
        duplicatesRemoved: results.length - uniqueResults.length
      });

      return uniqueResults || [];
    } catch (error) {
      this.logError('getGpsMapData', error, { filters });
      throw error;
    }
  }

  /**
   * Get polling station data for qcpage endpoint
   */
  async getPollingStationData(filters: IGpsQcPageFilters): Promise<IPollingStationData[]> {
    try {
      this.logInfo('getPollingStationData', 'Fetching polling station data', { filters });

      const { whereClause, queryParams } = this.buildQcPageWhereClause(filters);

      const query = `
        SELECT 
          ps_code,
          ac_code as accode,
          COUNT(1) as total_interview,
          (SELECT polling_station_name FROM master_polling_station 
           WHERE ac_code = accode AND polling_station_no = ps_code LIMIT 1) as polling_station_name,
          (SELECT gps_lat FROM master_polling_station 
           WHERE ac_code = accode AND polling_station_no = ps_code LIMIT 1) as polling_station_lat,
          (SELECT gps_lng FROM master_polling_station 
           WHERE ac_code = accode AND polling_station_no = ps_code LIMIT 1) as polling_station_lng,
          (SELECT ac_name FROM master_ac WHERE ac_code = accode LIMIT 1) as ac_name,
          COUNT(CASE WHEN photo_ps = 1 THEN 1 ELSE NULL END) as ps_photos
        FROM ${this.INTERVIEW_TABLE}
        ${whereClause}
        GROUP BY ps_code, ac_code
      `;

      const results = await executeAnalyticsQuery<IPollingStationData>(query, queryParams);

      this.logInfo('getPollingStationData', 'Polling station data fetched successfully', {
        count: results.length
      });

      return results || [];
    } catch (error) {
      this.logError('getPollingStationData', error, { filters });
      throw error;
    }
  }

  /**
   * Get enumerator progress data
   */
  async getEnumeratorProgress(filters: IGpsQcPageFilters): Promise<IEnumeratorProgress | null> {
    try {
      if (!filters.user_id || !filters.interview_date || !filters.device_id) {
        return null;
      }

      const query = `
        SELECT 
          user_id,
          interview_date,
          device_id,
          total_interview,
          gps_qc,
          CASE 
            WHEN gps_qc = 0 THEN 'GPS QC Pending'
            WHEN gps_qc = 1 THEN 'GPS QC Pass'
            WHEN gps_qc = 2 THEN 'GPS QC Fail'
            WHEN gps_qc = 10 THEN 'GPS QC Pass to Next Stage'
            ELSE 'Unknown'
          END as gpsqcstatus
        FROM enumerator_progress
        WHERE user_id = ? AND interview_date = ? AND device_id = ?
        LIMIT 1
      `;

      const result = await executeAnalyticsQueryOne<IEnumeratorProgress>(query, [
        filters.user_id,
        filters.interview_date,
        filters.device_id
      ]);

      return result || null;
    } catch (error) {
      this.logError('getEnumeratorProgress', error, { filters });
      return null;
    }
  }

  /**
   * Get total interview count for qcpage
   */
  async getTotalInterviewCount(filters: IGpsQcPageFilters): Promise<number> {
    try {
      const { whereClause, queryParams } = this.buildQcPageWhereClause(filters);

      const query = `
        SELECT COUNT(*) as total_count
        FROM ${this.INTERVIEW_TABLE}
        ${whereClause}
      `;

      const result = await executeAnalyticsQueryOne<{ total_count: number }>(query, queryParams);
      return result?.total_count || 0;
    } catch (error) {
      this.logError('getTotalInterviewCount', error, { filters });
      return 0;
    }
  }

  /**
   * Get interview detail for changestatus endpoint
   */
  async getInterviewDetail(server_id: number): Promise<IInterviewDetail | null> {
    try {
      const query = `
        SELECT 
          i.server_id,
          i.interviewer_id,
          i.interview_date,
          i.ac_code,
          ma.ac_name,
          ma.district_name,
          i.ps_code,
          mps.polling_station_name,
          i.status,
          i.status_reason_reject,
          i.gps,
          i.gps_lat,
          i.gps_lng,
          i.qc_id
        FROM ${this.INTERVIEW_TABLE} i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
        WHERE i.server_id = ?
        LIMIT 1
      `;

      const result = await executeAnalyticsQueryOne<IInterviewDetail>(query, [server_id]);
      return result || null;
    } catch (error) {
      this.logError('getInterviewDetail', error, { server_id });
      throw error;
    }
  }

  /**
   * Reject a single interview
   */
  async rejectInterview(server_id: number, qc_id: number): Promise<boolean> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const query = `
        UPDATE ${this.INTERVIEW_TABLE}
        SET 
          gps_qc = 2,
          gps_qc_date = ?,
          gps_qc_id = ?,
          gps_qc_status = 2,
          status = 20,
          status_reason_reject = 26,
          updated_at = UNIX_TIMESTAMP()
        WHERE server_id = ? AND status = 30
      `;

      const result = await executeAnalyticsUpdate(query, [today, String(qc_id), server_id]);
      return result.affectedRows > 0;
    } catch (error) {
      this.logError('rejectInterview', error, { server_id, qc_id });
      throw error;
    }
  }

  /**
   * Reject all interviews matching criteria
   */
  async rejectAllInterviews(params: IRejectInterviewParams, qc_id: number): Promise<number> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { whereClause, queryParams } = this.buildRejectAllWhereClause(params);

      const query = `
        UPDATE ${this.INTERVIEW_TABLE}
        SET 
          gps_qc = 2,
          gps_qc_date = ?,
          gps_qc_id = ?,
          gps_qc_status = 2,
          status = 20,
          status_reason_reject = 27,
          updated_at = UNIX_TIMESTAMP()
        ${whereClause}
      `;

      const result = await executeAnalyticsUpdate(query, [today, String(qc_id), ...queryParams]);
      return result.affectedRows;
    } catch (error) {
      this.logError('rejectAllInterviews', error, { params, qc_id });
      throw error;
    }
  }

  /**
   * Pass all interviews to next stage
   */
  async passToNextStage(params: IRejectInterviewParams, qc_id: number): Promise<number> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { whereClause, queryParams } = this.buildRejectAllWhereClause(params);

      // Always set status to UNDERQC (40), as in PHP logic
      // Set qc_agency_id = 1 (since we don't have qcuser context here)
      // Set audio_qc = 1, audio_qc_date = today, audio_qc_status = 0 (pending)
      const query = `
        UPDATE ${this.INTERVIEW_TABLE}
        SET 
          gps_qc = 2,
          gps_qc_date = ?,
          gps_qc_id = ?,
          gps_qc_status = 1,
          status = 40,
          qc_agency_id = 1,
          audio_qc = 1,
          audio_qc_date = ?,
          audio_qc_status = 0,
          updated_at = UNIX_TIMESTAMP()
        ${whereClause}
      `;

      // today for gps_qc_date, qc_id, today for audio_qc_date
      const result = await executeAnalyticsUpdate(query, [today, String(qc_id), today, ...queryParams]);
      return result.affectedRows;
    } catch (error) {
      this.logError('passToNextStage', error, { params, qc_id });
      throw error;
    }
  }

  /**
   * Build WHERE clause for qcpage queries
   */
  private buildQcPageWhereClause(filters: IGpsQcPageFilters): {
    whereClause: string;
    queryParams: any[];
  } {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.ac_code) {
      conditions.push('ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.user_id) {
      conditions.push('user_id = ?');
      params.push(filters.user_id);
    }

    if (filters.interview_date) {
      conditions.push('interview_date = ?');
      params.push(filters.interview_date);
    }

    if (filters.device_id) {
      conditions.push('device_id = ?');
      params.push(filters.device_id);
    }

    if (filters.ps_code) {
      conditions.push('ps_code = ?');
      params.push(filters.ps_code);
    }

    if (filters.status !== undefined) {
      conditions.push('status = ?');
      params.push(filters.status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : 'WHERE 1=1';

    return { whereClause, queryParams: params };
  }

  /**
   * Build WHERE clause for reject all / pass to next stage
   */
  private buildRejectAllWhereClause(params: IRejectInterviewParams): {
    whereClause: string;
    queryParams: any[];
  } {
    const conditions: string[] = ['status = 30']; // Only STATUS_RECIVIED
    const queryParams: any[] = [];

    conditions.push('ac_code = ?');
    queryParams.push(params.ac_code);

    conditions.push('user_id = ?');
    queryParams.push(params.user_id);

    conditions.push('interview_date = ?');
    queryParams.push(params.interview_date);

    conditions.push('device_id = ?');
    queryParams.push(params.device_id);

    if (params.ps_code) {
      conditions.push('ps_code = ?');
      queryParams.push(params.ps_code);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    return { whereClause, queryParams };
  }
}

