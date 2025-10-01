/**
 * Interview Detail Repository
 * PRIMARY USED IN PMT DASHBOARD - Interview Detail database operations
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { IInterviewDetailRepository, IInterviewDetail, IInterviewDetailList, IInterviewDetailFilter, IInterviewDetailSearch } from '@/interfaces/interview-detail.interfaces';

export class InterviewDetailRepository implements IInterviewDetailRepository {
  
  async getInterviewList(searchParams: IInterviewDetailSearch): Promise<IInterviewDetailList> {
    const {
      server_id,
      agency_id,
      interview_date,
      ac_code,
      ps_code,
      interviewer_id,
      device_id,
      audio_qc_status,
      status,
      mobile_no,
      color_key,
      page = 1,
      limit = 50
    } = searchParams;

    // Build WHERE conditions
    const whereConditions = ['i.agency_id = ?'];
    const queryParams: any[] = [agency_id];

    if (server_id) {
      whereConditions.push('i.server_id = ?');
      queryParams.push(server_id);
    }

    if (interview_date) {
      whereConditions.push('i.interview_date = ?');
      queryParams.push(interview_date);
    }

    if (ac_code) {
      whereConditions.push('i.ac_code = ?');
      queryParams.push(ac_code);
    }

    if (ps_code) {
      whereConditions.push('i.ps_code = ?');
      queryParams.push(ps_code);
    }

    if (interviewer_id) {
      whereConditions.push('i.interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (device_id) {
      whereConditions.push('i.device_id LIKE ?');
      queryParams.push(`%${device_id}%`);
    }

    if (audio_qc_status) {
      whereConditions.push('i.audio_qc_status = ?');
      queryParams.push(audio_qc_status);
    }

    if (status) {
      whereConditions.push('i.status = ?');
      queryParams.push(status);
    }

    if (mobile_no) {
      whereConditions.push('i.mobile_no = ?');
      queryParams.push(mobile_no);
    }

    if (color_key) {
      whereConditions.push('i.qc_scenario = ?');
      queryParams.push(color_key);
    }

    const whereClause = whereConditions.join(' AND ');

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE ${whereClause}
    `;

    const countResult = await executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams);
    const totalCount = countResult?.total || 0;

    // Calculate pagination
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(totalCount / limit);

    // Get interview list with pagination
    const listQuery = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.device_id,
        i.interviewer_id,
        i.audio_qc_status,
        i.status,
        i.gender,
        i.mobile_no,
        i.gps,
        i.gps_lat,
        i.gps_lng,
        i.created_at,
        i.updated_at,
        ma.ac_name,
        CONCAT(ma.ac_name, ' (', ma.ac_code, ')') as acnameandcode,
        mps.polling_station_name as ps_name,
        inst.audio1
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE ${whereClause}
      ORDER BY i.interview_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const interviews = await executeAnalyticsQuery<IInterviewDetail>(
      listQuery, 
      queryParams
    );

    return {
      interviews: interviews || [],
      total_count: totalCount,
      current_page: page,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_previous: page > 1
    };
  }

  async getInterviewById(server_id: number, agency_id: number): Promise<IInterviewDetail | null> {
    const query = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.device_id,
        i.interviewer_id,
        i.audio_qc_status,
        i.audio_qc_rejection_level,
        i.status,
        i.gender,
        i.mobile_no,
        i.gps,
        i.gps_lat,
        i.gps_lng,
        i.qc_scenario,
        i.outcome_color,
        i.status_client,
        i.status_reason_reject,
        i.created_at,
        i.updated_at,
        ma.ac_name,
        CONCAT(ma.ac_name, ' (', ma.ac_code, ')') as acnameandcode,
        mps.polling_station_name as ps_name,
        inst.audio1
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
      LEFT JOIN instance inst ON i.server_id = inst.server_id
      WHERE i.server_id = ? AND i.agency_id = ?
    `;

    return await executeAnalyticsQueryOne<IInterviewDetail>(query, [server_id, agency_id]);
  }

  async getInterviewFilters(agency_id: number, ac_code?: number): Promise<IInterviewDetailFilter> {
    // Get AC codes
    const acCodesQuery = `
      SELECT DISTINCT i.ac_code, ma.ac_name 
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      WHERE i.agency_id = ? AND i.ac_code IS NOT NULL
      ORDER BY i.ac_code
    `;
    const acCodes = await executeAnalyticsQuery<{ac_code: number, ac_name: string}>(acCodesQuery, [agency_id]);

    // Get PS codes
    let psCodesQuery: string;
    let psCodesParams: any[];
    
    if (ac_code) {
      psCodesQuery = `
        SELECT DISTINCT polling_station_no as ps_code, polling_station_name as ps_name
        FROM master_polling_station
        WHERE ac_code = ?
        ORDER BY polling_station_no
      `;
      psCodesParams = [ac_code];
    } else {
      psCodesQuery = `
        SELECT DISTINCT i.ps_code, mps.polling_station_name as ps_name
        FROM interview i
        LEFT JOIN master_polling_station mps ON i.ac_code = mps.ac_code AND i.ps_code = mps.polling_station_no
        WHERE i.agency_id = ? AND i.ps_code IS NOT NULL
        ORDER BY i.ps_code
      `;
      psCodesParams = [agency_id];
    }
    
    const psCodes = await executeAnalyticsQuery<{ps_code: string, ps_name: string}>(psCodesQuery, psCodesParams);

    // Get interviewer IDs
    const interviewerQuery = `
      SELECT DISTINCT interviewer_id 
      FROM interview 
      WHERE agency_id = ? AND interviewer_id IS NOT NULL AND interviewer_id != ''
      ORDER BY interviewer_id
    `;
    const interviewerIds = await executeAnalyticsQuery<{interviewer_id: string}>(interviewerQuery, [agency_id]);

    // Audio QC status options
    const audioQcStatuses = [
      { value: 1, label: 'Pass' },
      { value: 2, label: 'Fail' },
      { value: 3, label: 'Pending' },
      { value: 4, label: 'Not Applicable' }
    ];

    // Status options
    const statuses = [
      { value: 10, label: 'Valid' },
      { value: 20, label: 'Rejected' },
      { value: 25, label: 'Rejected by QC' },
      { value: 30, label: 'GPS Pending' },
      { value: 40, label: 'Under QC' },
      { value: 50, label: 'QC Passed' },
      { value: 60, label: 'QC Failed' },
      { value: 70, label: 'Re-QC' },
      { value: 80, label: 'Final QC' }
    ];

    // Gender options
    const genderOptions = [
      { value: 1, label: 'Male' },
      { value: 2, label: 'Female' },
      { value: 3, label: 'Other' }
    ];

    return {
      ac_codes: acCodes || [],
      ps_codes: psCodes || [],
      interviewer_ids: interviewerIds?.map(item => item.interviewer_id) || [],
      audio_qc_statuses: audioQcStatuses,
      statuses: statuses,
      gender_options: genderOptions
    };
  }

  async getInterviewAudioFiles(server_id: number): Promise<{audio1?: string}> {
    const query = `
      SELECT audio1
      FROM instance
      WHERE server_id = ?
    `;

    const result = await executeAnalyticsQueryOne<{
      audio1?: string
    }>(query, [server_id]);

    return result || {};
  }

  async getInterviewGPSData(server_id: number): Promise<{gps?: string, gps_lat?: number, gps_lng?: number, status?: number}> {
    const query = `
      SELECT gps, gps_lat, gps_lng, status
      FROM interview
      WHERE server_id = ?
    `;

    const result = await executeAnalyticsQueryOne<{
      gps?: string,
      gps_lat?: number,
      gps_lng?: number,
      status?: number
    }>(query, [server_id]);

    return result || {};
  }
}
