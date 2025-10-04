/**
 * GPS Map Repository
 * Database operations for GPS Map system
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { IGPSSearchRepository, IGPSMapData, IGPSSearchList, IGPSSearchFilters, IGPSSearch, IPollingStationGPS, IInterviewDetail } from '@/interfaces/gps-map.interfaces';

export class GPSMapRepository implements IGPSSearchRepository {
  
  async getGPSMapData(searchParams: IGPSSearch): Promise<IGPSSearchList> {
    const {
      server_id,
      agency_id,
      over_achievement,
      ac_code,
      status,
      status_reason_reject,
      photo_ps,
      photo_selfie,
      interviewer_id,
      user_id,
      ps_code,
      interview_date,
      server_date,
      collect_device_id,
      device_id,
      page = 1,
      limit = 2000
    } = searchParams;

    // Build WHERE conditions
    const whereConditions: string[] = ['i.gps IS NOT NULL AND i.gps != \'\''];
    const queryParams: any[] = [];

    if (server_id) {
      whereConditions.push('i.server_id = ?');
      queryParams.push(server_id);
    }

    if (agency_id) {
      whereConditions.push('i.agency_id = ?');
      queryParams.push(agency_id);
    }

    if (over_achievement !== undefined) {
      whereConditions.push('i.over_achievement = ?');
      queryParams.push(over_achievement);
    }

    if (ac_code) {
      whereConditions.push('i.ac_code = ?');
      queryParams.push(ac_code);
    }

    if (status !== undefined) {
      whereConditions.push('i.status = ?');
      queryParams.push(status);
    }

    if (status_reason_reject !== undefined) {
      whereConditions.push('i.status_reason_reject = ?');
      queryParams.push(status_reason_reject);
    }

    if (photo_ps !== undefined) {
      whereConditions.push('i.photo_ps = ?');
      queryParams.push(photo_ps);
    }

    if (photo_selfie !== undefined) {
      whereConditions.push('i.photo_selfie = ?');
      queryParams.push(photo_selfie);
    }

    if (interviewer_id) {
      whereConditions.push('i.interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (user_id) {
      whereConditions.push('i.user_id = ?');
      queryParams.push(user_id);
    }

    if (ps_code) {
      whereConditions.push('i.ps_code = ?');
      queryParams.push(ps_code);
    }

    if (interview_date) {
      whereConditions.push('i.interview_date LIKE ?');
      queryParams.push(`%${interview_date}%`);
    }

    if (server_date) {
      whereConditions.push('i.server_date LIKE ?');
      queryParams.push(`%${server_date}%`);
    }

    if (collect_device_id) {
      whereConditions.push('i.collect_device_id LIKE ?');
      queryParams.push(`%${collect_device_id}%`);
    }

    if (device_id) {
      whereConditions.push('i.device_id LIKE ?');
      queryParams.push(`%${device_id}%`);
    }

    const whereClause = whereConditions.join(' AND ');

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total_count
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      WHERE ${whereClause}
    `;

    const countResult = await executeAnalyticsQueryOne<{total_count: number}>(countQuery, queryParams);
    const totalCount = countResult?.total_count || 0;

    // Calculate pagination
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(totalCount / limit);

    // Get GPS data with pagination
    const listQuery = `
      SELECT 
        i.server_id,
        i.gps,
        i.gps_lat,
        i.gps_lng,
        i.status,
        i.app_instance_id,
        i.start_time,
        i.interviewer_id,
        i.interview_date,
        i.ac_code,
        i.ps_code,
        i.sample_type,
        ma.ac_name,
        ma.district_name,
        mps.polling_station_name
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      WHERE ${whereClause}
      ORDER BY i.app_instance_id ASC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const gpsData = await executeAnalyticsQuery<IGPSMapData>(listQuery, queryParams);

    return {
      gps_data: gpsData,
      total_count: totalCount,
      current_page: page,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_previous: page > 1
    };
  }

  async getGPSSearchFilters(): Promise<IGPSSearchFilters> {
    // Get distinct interview dates
    const interviewDatesQuery = `
      SELECT DISTINCT i.interview_date
      FROM interview i
      WHERE i.gps IS NOT NULL AND i.gps != ''
      ORDER BY i.interview_date DESC
    `;

    // Get AC codes with names
    const acCodesQuery = `
      SELECT DISTINCT 
        i.ac_code,
        ma.ac_name
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      WHERE i.gps IS NOT NULL AND i.gps != ''
      ORDER BY ma.ac_name ASC
    `;

    // Get PS codes with names
    const psCodesQuery = `
      SELECT DISTINCT 
        i.ps_code,
        mps.polling_station_name
      FROM interview i
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      WHERE i.gps IS NOT NULL AND i.gps != ''
      ORDER BY i.ps_code ASC
    `;

    // Get distinct interviewer IDs
    const interviewerIdsQuery = `
      SELECT DISTINCT i.interviewer_id
      FROM interview i
      WHERE i.gps IS NOT NULL AND i.gps != ''
      ORDER BY i.interviewer_id ASC
    `;

    // Get distinct server IDs
    const serverIdsQuery = `
      SELECT DISTINCT i.server_id
      FROM interview i
      WHERE i.gps IS NOT NULL AND i.gps != ''
      ORDER BY i.server_id ASC
      LIMIT 100
    `;

    const [interviewDates, acCodes, psCodes, interviewerIds, serverIds] = await Promise.all([
      executeAnalyticsQuery<{interview_date: string}>(interviewDatesQuery),
      executeAnalyticsQuery<{ac_code: number, ac_name: string}>(acCodesQuery),
      executeAnalyticsQuery<{ps_code: number, polling_station_name: string}>(psCodesQuery),
      executeAnalyticsQuery<{interviewer_id: string}>(interviewerIdsQuery),
      executeAnalyticsQuery<{server_id: number}>(serverIdsQuery)
    ]);

    // Map status codes to proper names
    const statusMap: { [key: number]: string } = {
      0: "Terminated",
      10: "Valid", 
      20: "Rejected",
      30: "Received",
      40: "Under QC",
      50: "GPS Passed",
      60: "Qc completed",
      70: "Under Re-QC",
      80: "Re-QC completed"
    };

    // Define all possible statuses (excluding 30 and 50)
    const allStatuses = [
      { status: 0, status_name: "Terminated" },
      { status: 10, status_name: "Valid" },
      { status: 20, status_name: "Rejected" },
      { status: 40, status_name: "Under QC" },
      { status: 60, status_name: "Qc completed" },
      { status: 70, status_name: "Under Re-QC" },
      { status: 80, status_name: "Re-QC completed" }
    ];

    return {
      interview_dates: interviewDates?.map(d => d.interview_date) || [],
      ac_codes: acCodes || [],
      ps_codes: psCodes || [],
      interviewer_ids: interviewerIds?.map(i => i.interviewer_id) || [],
      statuses: allStatuses,
      server_ids: serverIds?.map(s => s.server_id) || []
    };
  }

  async getPollingStationGPS(ac_code: number, ps_code: number): Promise<IPollingStationGPS | null> {
    const query = `
      SELECT 
        mps.polling_station_no,
        mps.polling_station_name,
        mps.gps_lat,
        mps.gps_lng,
        mps.ac_code,
        ma.ac_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      WHERE mps.ac_code = ? AND mps.polling_station_no = ?
      AND mps.gps_lat IS NOT NULL AND mps.gps_lng IS NOT NULL
    `;

    const result = await executeAnalyticsQueryOne<IPollingStationGPS>(query, [ac_code, ps_code]);
    return result || null;
  }

  async getInterviewDetail(server_id: number): Promise<IInterviewDetail | null> {
    const query = `
      SELECT 
        i.server_id,
        i.gps,
        i.status,
        i.start_time,
        i.interviewer_id,
        i.interview_date,
        i.ac_code,
        i.ps_code,
        i.sample_type,
        ma.ac_name,
        ma.district_name,
        mps.polling_station_name
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      WHERE i.server_id = ?
    `;

    const result = await executeAnalyticsQueryOne<IInterviewDetail>(query, [server_id]);
    return result || null;
  }
}
