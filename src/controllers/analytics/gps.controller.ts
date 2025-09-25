import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';

/**
 * GPS Controller
 * PRIMARY USED IN PMT DASHBOARD - GPS and map-related functionality
 */

/**
 * @swagger
 * /api/dashboard/gps-map:
 *   get:
 *     summary: Get GPS Map data for visualization (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *         description: Interview date filter
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling Station code
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Interview status
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Server ID
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Agency ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 2000
 *         description: Maximum number of records to return
 *     responses:
 *       200:
 *         description: GPS Map data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GPSMapData'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getGPSMapData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 
      interview_date, 
      ac_code, 
      ps_code, 
      interviewer_id, 
      status, 
      server_id, 
      agency_id = 1,
      limit = 2000 
    } = req.query;

    logger.info('Fetching GPS Map data', { 
      userId: req.user?.id, 
      interview_date, 
      ac_code, 
      ps_code, 
      interviewer_id, 
      status, 
      server_id, 
      agency_id 
    });

    // Build WHERE conditions
    let whereConditions = ['agency_id = ?'];
    let queryParams: any[] = [agency_id];

    if (interview_date) {
      whereConditions.push('interview_date LIKE ?');
      queryParams.push(`%${interview_date}%`);
    }

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (ps_code) {
      whereConditions.push('ps_code = ?');
      queryParams.push(parseInt(ps_code as string));
    }

    if (interviewer_id) {
      whereConditions.push('interviewer_id = ?');
      queryParams.push(interviewer_id);
    }

    if (status) {
      whereConditions.push('status = ?');
      queryParams.push(parseInt(status as string));
    }

    if (server_id) {
      whereConditions.push('server_id = ?');
      queryParams.push(parseInt(server_id as string));
    }

    const whereClause = whereConditions.join(' AND ');

    // Get GPS data
    const gpsData = await executeAnalyticsQuery<{
      server_id: number;
      gps: string;
      status: number;
      app_instance_id: number;
      start_time: string;
    }>(
      `SELECT server_id, gps, status, app_instance_id, start_time 
       FROM interview 
       WHERE ${whereClause}
       ORDER BY app_instance_id ASC 
       LIMIT ?`,
      [...queryParams, parseInt(limit as string)]
    );

    // Get total count
    const totalCountResult = await executeAnalyticsQueryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM interview WHERE ${whereClause}`,
      queryParams
    );

    const totalCount = totalCountResult?.count || 0;
    const filteredCount = gpsData.length;

    const responseData = {
      gps_data: gpsData,
      total_count: totalCount,
      filtered_count: filteredCount,
      pagination: {
        limit: parseInt(limit as string),
        offset: 0,
        has_more: filteredCount >= parseInt(limit as string)
      }
    };

    return ResponseHelper.success(res, responseData, 'GPS Map data retrieved successfully');

  } catch (error) {
    logger.error('GPS Map data error', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/gps-map/interview-detail:
 *   get:
 *     summary: Get detailed interview information for GPS map (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *       - in: query
 *         name: f_id
 *         schema:
 *           type: integer
 *         description: Field ID (optional)
 *     responses:
 *       200:
 *         description: Interview details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewDetail'
 *       400:
 *         description: Server ID is required
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { server_id, f_id } = req.query;

    if (!server_id) {
      return ResponseHelper.error(res, 'Server ID is required', 400);
    }

    logger.info('Fetching interview detail', { 
      userId: req.user?.id, 
      server_id, 
      f_id 
    });

    // Build query based on whether f_id is provided
    let query: string;
    let params: any[];

    if (f_id) {
      query = `
        SELECT 
          i.server_id,
          i.interview_date,
          i.start_time,
          i.end_time,
          i.total_duration,
          i.respondent_name,
          i.mobile_no,
          i.age,
          i.gender,
          i.gps,
          i.gps_lat,
          i.gps_lng,
          i.status,
          i.audio1,
          i.audio2,
          i.audio3,
          i.audio4,
          i.audio5,
          i.audio1_status,
          i.audio_qc_status,
          i.qc_recheck_status_audio,
          i.ac_code,
          i.ps_code,
          i.interviewer_id,
          i.supervisor_id,
          ma.ac_name,
          mps.polling_station_name,
          inst.*
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
        LEFT JOIN instance inst ON i.server_id = inst.server_id AND inst.f_id = ?
        WHERE i.server_id = ?
      `;
      params = [f_id, server_id];
    } else {
      query = `
        SELECT 
          i.server_id,
          i.interview_date,
          i.start_time,
          i.end_time,
          i.total_duration,
          i.respondent_name,
          i.mobile_no,
          i.age,
          i.gender,
          i.gps,
          i.gps_lat,
          i.gps_lng,
          i.status,
          i.audio1,
          i.audio2,
          i.audio3,
          i.audio4,
          i.audio5,
          i.audio1_status,
          i.audio_qc_status,
          i.qc_recheck_status_audio,
          i.ac_code,
          i.ps_code,
          i.interviewer_id,
          i.supervisor_id,
          ma.ac_name,
          mps.polling_station_name,
          inst.*
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
        LEFT JOIN instance inst ON i.server_id = inst.server_id
        WHERE i.server_id = ?
        ORDER BY inst.f_id DESC
        LIMIT 1
      `;
      params = [server_id];
    }

    const interviewDetail = await executeAnalyticsQueryOne<any>(query, params);

    if (!interviewDetail) {
      return ResponseHelper.error(res, 'Interview not found', 404);
    }

    // Format GPS coordinates if available
    const formatGPS = (gps: string): string => {
      if (!gps || gps === '0,0') return 'GPS not available';
      
      const coords = gps.split(',');
      if (coords.length >= 2) {
        const lat = parseFloat(coords[0]);
        const lng = parseFloat(coords[1]);
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      }
      return gps;
    };

    // Get marker color based on status
    const getMarkerColor = (status: number): string => {
      switch (status) {
        case 10: return '#28a745'; // Valid - Green
        case 20: return '#dc3545'; // Rejected - Red
        case 25: return '#fd7e14'; // Rejected by QC - Orange
        case 30: return '#ffc107'; // GPS Pending - Yellow
        case 40: case 50: case 60: case 70: case 80: return '#17a2b8'; // Under QC - Blue
        default: return '#6c757d'; // Unknown - Gray
      }
    };

    const responseData = {
      ...interviewDetail,
      formatted_gps: formatGPS(interviewDetail.gps),
      marker_color: getMarkerColor(interviewDetail.status),
      status_label: getStatusValue(interviewDetail.status)
    };

    logger.info('Interview detail retrieved successfully', { 
      userId: req.user?.id,
      server_id,
      status: interviewDetail.status
    });

    return ResponseHelper.success(res, responseData, 'Interview detail retrieved successfully');

  } catch (error) {
    logger.error('Error fetching interview detail:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/gps-map/polling-stations:
 *   get:
 *     summary: Get polling station data for GPS map (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Polling Station code
 *     responses:
 *       200:
 *         description: Polling station data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PollingStationData'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getPollingStationData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { ac_code, ps_code } = req.query;

    logger.info('Fetching polling station data', { 
      userId: req.user?.id, 
      ac_code, 
      ps_code 
    });

    // Build WHERE conditions
    let whereConditions: string[] = [];
    let queryParams: any[] = [];

    if (ac_code) {
      whereConditions.push('mps.ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (ps_code) {
      whereConditions.push('mps.polling_station_no = ?');
      queryParams.push(parseInt(ps_code as string));
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get polling station data with interview counts
    const pollingStationData = await executeAnalyticsQuery<any>(
      `SELECT 
        mps.polling_station_no,
        mps.polling_station_name,
        mps.ac_code,
        mps.gps_lat,
        mps.gps_lng,
        ma.ac_name,
        COUNT(i.server_id) as total_interviews,
        COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
        COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
        COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN interview i ON mps.polling_station_no = i.ps_code
      ${whereClause}
      GROUP BY mps.polling_station_no, mps.polling_station_name, mps.ac_code, mps.gps_lat, mps.gps_lng, ma.ac_name
      ORDER BY mps.ac_code, mps.polling_station_no`,
      queryParams
    );

    // Format GPS coordinates
    const formatGPS = (gps: string): string => {
      if (!gps || gps === '0,0') return 'GPS not available';
      
      const coords = gps.split(',');
      if (coords.length >= 2) {
        const lat = parseFloat(coords[0]);
        const lng = parseFloat(coords[1]);
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      }
      return gps;
    };

    const formattedData = pollingStationData.map((station: any) => ({
      ...station,
      formatted_gps: formatGPS(`${station.gps_lat},${station.gps_lng}`)
    }));

    logger.info('Polling station data retrieved successfully', { 
      userId: req.user?.id,
      totalStations: formattedData.length
    });

    return ResponseHelper.success(res, formattedData, 'Polling station data retrieved successfully');

  } catch (error) {
    logger.error('Error fetching polling station data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/gps-map/filter-options:
 *   get:
 *     summary: Get filter options for GPS map interface (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Agency ID
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *     responses:
 *       200:
 *         description: Filter options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FilterOptions'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getFilterOptions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id = 1, ac_code } = req.query;

    logger.info('Fetching filter options', { 
      userId: req.user?.id, 
      agency_id, 
      ac_code 
    });

    // Build WHERE conditions
    let whereConditions = ['agency_id = ?'];
    let queryParams: any[] = [agency_id];

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    const whereClause = whereConditions.join(' AND ');

    // Get AC codes
    const acCodes = await executeAnalyticsQuery<any>(
      `SELECT DISTINCT ac_code, ma.ac_name 
       FROM interview i
       LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
       WHERE ${whereClause} AND ac_code IS NOT NULL
       ORDER BY ac_code`,
      queryParams
    );

    // Get PS codes
    const psCodes = await executeAnalyticsQuery<any>(
      `SELECT DISTINCT ps_code, mps.polling_station_name 
       FROM interview i
       LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
       WHERE ${whereClause} AND ps_code IS NOT NULL
       ORDER BY ps_code`,
      queryParams
    );

    // Get interviewer IDs
    const interviewerIds = await executeAnalyticsQuery<any>(
      `SELECT DISTINCT interviewer_id 
       FROM interview 
       WHERE ${whereClause} AND interviewer_id IS NOT NULL AND interviewer_id != ''
       ORDER BY interviewer_id`,
      queryParams
    );

    // Get status options
    const statusOptions = [
      { value: 10, label: 'Valid' },
      { value: 20, label: 'Rejected' },
      { value: 25, label: 'Rejected by QC' },
      { value: 30, label: 'GPS Pending' },
      { value: 40, label: 'Under QC' },
      { value: 50, label: 'QC Completed' },
      { value: 60, label: 'Re-QC Assigned' },
      { value: 70, label: 'Re-QC In Progress' },
      { value: 80, label: 'Re-QC Completed' }
    ];

    const responseData = {
      ac_codes: acCodes,
      ps_codes: psCodes,
      interviewer_ids: interviewerIds.map((item: any) => item.interviewer_id),
      status_options: statusOptions
    };

    logger.info('Filter options retrieved successfully', { 
      userId: req.user?.id,
      acCodesCount: acCodes.length,
      psCodesCount: psCodes.length,
      interviewerIdsCount: interviewerIds.length
    });

    return ResponseHelper.success(res, responseData, 'Filter options retrieved successfully');

  } catch (error) {
    logger.error('Error fetching filter options:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/interview-detail/data:
 *   get:
 *     summary: Get detailed interview data for GPS map (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *         description: Interview date filter
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *     responses:
 *       200:
 *         description: Interview detail data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewDetailData'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewDetailData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { 
      server_id,
      interview_date,
      ac_code
    } = req.query;

    logger.info('Fetching interview detail data', { 
      userId: req.user?.id, 
      server_id, 
      interview_date, 
      ac_code 
    });

    // Build WHERE conditions
    let whereConditions: string[] = [];
    let queryParams: any[] = [];

    if (server_id) {
      whereConditions.push('server_id = ?');
      queryParams.push(parseInt(server_id as string));
    }

    if (interview_date) {
      whereConditions.push('interview_date = ?');
      queryParams.push(interview_date);
    }

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const query = `
      SELECT 
        i.server_id,
        i.interview_date,
        i.start_time,
        i.end_time,
        i.total_duration,
        i.respondent_name,
        i.mobile_no,
        i.age,
        i.gender,
        i.gps,
        i.gps_lat,
        i.gps_lng,
        i.status,
        i.audio1,
        i.audio2,
        i.audio3,
        i.audio4,
        i.audio5,
        i.audio1_status,
        i.audio_qc_status,
        i.qc_recheck_status_audio,
        i.ac_code,
        i.ps_code,
        i.interviewer_id,
        i.supervisor_id,
        ma.ac_name,
        mps.polling_station_name
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
      ${whereClause}
      ORDER BY i.interview_date DESC, i.start_time DESC
      LIMIT 100
    `;

    const results = await executeAnalyticsQuery<any>(query, queryParams);

    const responseData = {
      interviews: results,
      total_count: results.length,
      filters: {
        server_id,
        interview_date,
        ac_code
      }
    };

    logger.info('Interview detail data retrieved successfully', { 
      userId: req.user?.id,
      totalInterviews: results.length
    });

    return ResponseHelper.success(res, responseData, 'Interview detail data retrieved successfully');

  } catch (error) {
    logger.error('Error fetching interview detail data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/interview-detail/filter-options:
 *   get:
 *     summary: Get interview filter options for GPS map interface (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Agency ID
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *     responses:
 *       200:
 *         description: Interview filter options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewFilterOptions'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewFilterOptions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { agency_id = 1, ac_code } = req.query;

    logger.info('Fetching interview filter options', { 
      userId: req.user?.id, 
      agency_id, 
      ac_code 
    });

    // Build WHERE conditions
    let whereConditions = ['agency_id = ?'];
    let queryParams: any[] = [agency_id];

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    const whereClause = whereConditions.join(' AND ');

    // Get AC codes
    const acCodes = await executeAnalyticsQuery<any>(
      `SELECT DISTINCT ac_code, ma.ac_name 
       FROM interview i
       LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
       WHERE ${whereClause} AND ac_code IS NOT NULL
       ORDER BY ac_code`,
      queryParams
    );

    // Get PS codes
    const psCodes = await executeAnalyticsQuery<any>(
      `SELECT DISTINCT ps_code, mps.polling_station_name 
       FROM interview i
       LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
       WHERE ${whereClause} AND ps_code IS NOT NULL
       ORDER BY ps_code`,
      queryParams
    );

    // Get interviewer IDs
    const interviewerIds = await executeAnalyticsQuery<any>(
      `SELECT DISTINCT interviewer_id 
       FROM interview 
       WHERE ${whereClause} AND interviewer_id IS NOT NULL AND interviewer_id != ''
       ORDER BY interviewer_id`,
      queryParams
    );

    // Get status options
    const statusOptions = [
      { value: 10, label: 'Valid' },
      { value: 20, label: 'Rejected' },
      { value: 25, label: 'Rejected by QC' },
      { value: 30, label: 'GPS Pending' },
      { value: 40, label: 'Under QC' },
      { value: 50, label: 'QC Completed' },
      { value: 60, label: 'Re-QC Assigned' },
      { value: 70, label: 'Re-QC In Progress' },
      { value: 80, label: 'Re-QC Completed' }
    ];

    const responseData = {
      ac_codes: acCodes,
      ps_codes: psCodes,
      interviewer_ids: interviewerIds.map((item: any) => item.interviewer_id),
      status_options: statusOptions
    };

    logger.info('Interview filter options retrieved successfully', { 
      userId: req.user?.id,
      acCodesCount: acCodes.length,
      psCodesCount: psCodes.length,
      interviewerIdsCount: interviewerIds.length
    });

    return ResponseHelper.success(res, responseData, 'Interview filter options retrieved successfully');

  } catch (error) {
    logger.error('Error fetching interview filter options:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/interview-detail/audio-files:
 *   get:
 *     summary: Get interview audio files (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *     responses:
 *       200:
 *         description: Interview audio files retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewAudioFiles'
 *       400:
 *         description: Server ID is required
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewAudioFiles = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { server_id } = req.query;

    if (!server_id) {
      return ResponseHelper.error(res, 'Server ID is required', 400);
    }

    logger.info('Fetching interview audio files', { 
      userId: req.user?.id, 
      server_id 
    });

    const query = `
      SELECT 
        server_id,
        audio1,
        audio2,
        audio3,
        audio4,
        audio5,
        audio1_status,
        audio_qc_status,
        qc_recheck_status_audio
      FROM interview
      WHERE server_id = ?
    `;

    const audioFiles = await executeAnalyticsQueryOne<any>(query, [server_id]);

    if (!audioFiles) {
      return ResponseHelper.error(res, 'Interview not found', 404);
    }

    // Format audio file information
    const audioFilesData = {
      server_id: audioFiles.server_id,
      audio_files: [
        { file: 'audio1', path: audioFiles.audio1, status: audioFiles.audio1_status },
        { file: 'audio2', path: audioFiles.audio2, status: null },
        { file: 'audio3', path: audioFiles.audio3, status: null },
        { file: 'audio4', path: audioFiles.audio4, status: null },
        { file: 'audio5', path: audioFiles.audio5, status: null }
      ].filter(audio => audio.path && audio.path !== ''),
      qc_status: audioFiles.audio_qc_status,
      qc_recheck_status: audioFiles.qc_recheck_status_audio
    };

    logger.info('Interview audio files retrieved successfully', { 
      userId: req.user?.id,
      server_id,
      audioFilesCount: audioFilesData.audio_files.length
    });

    return ResponseHelper.success(res, audioFilesData, 'Interview audio files retrieved successfully');

  } catch (error) {
    logger.error('Error fetching interview audio files:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/interview-detail/gps-data:
 *   get:
 *     summary: Get interview GPS data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *     responses:
 *       200:
 *         description: Interview GPS data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InterviewGPSData'
 *       400:
 *         description: Server ID is required
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewGPSData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { server_id } = req.query;

    if (!server_id) {
      return ResponseHelper.error(res, 'Server ID is required', 400);
    }

    logger.info('Fetching interview GPS data', { 
      userId: req.user?.id, 
      server_id 
    });

    const query = `
      SELECT 
        server_id,
        gps,
        gps_lat,
        gps_lng,
        interview_date,
        start_time,
        status,
        ac_code,
        ps_code,
        ma.ac_name,
        mps.polling_station_name
      FROM interview i
      LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
      LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
      WHERE server_id = ?
    `;

    const gpsData = await executeAnalyticsQueryOne<any>(query, [server_id]);

    if (!gpsData) {
      return ResponseHelper.error(res, 'Interview not found', 404);
    }

    // Format GPS coordinates
    const formatGPS = (gps: string): string => {
      if (!gps || gps === '0,0') return 'GPS not available';
      
      const coords = gps.split(',');
      if (coords.length >= 2) {
        const lat = parseFloat(coords[0]);
        const lng = parseFloat(coords[1]);
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      }
      return gps;
    };

    const responseData = {
      server_id: gpsData.server_id,
      gps: gpsData.gps,
      gps_lat: gpsData.gps_lat,
      gps_lng: gpsData.gps_lng,
      formatted_gps: formatGPS(gpsData.gps),
      interview_date: gpsData.interview_date,
      start_time: gpsData.start_time,
      status: gpsData.status,
      ac_code: gpsData.ac_code,
      ac_name: gpsData.ac_name,
      ps_code: gpsData.ps_code,
      polling_station_name: gpsData.polling_station_name,
      has_valid_gps: gpsData.gps && gpsData.gps !== '0,0' && gpsData.gps_lat && gpsData.gps_lng
    };

    logger.info('Interview GPS data retrieved successfully', { 
      userId: req.user?.id,
      server_id,
      hasValidGPS: responseData.has_valid_gps
    });

    return ResponseHelper.success(res, responseData, 'Interview GPS data retrieved successfully');

  } catch (error) {
    logger.error('Error fetching interview GPS data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/dashboard/master-polling-station:
 *   get:
 *     summary: Get master polling station data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *       - in: query
 *         name: polling_station_name
 *         schema:
 *           type: string
 *         description: Polling station name filter
 *     responses:
 *       200:
 *         description: Master polling station data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MasterPollingStationData'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getMasterPollingStationData = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { 
      agency_id, 
      ac_code, 
      polling_station_name 
    } = req.query;

    logger.info('Fetching master polling station data', { 
      userId: req.user?.id, 
      agency_id, 
      ac_code, 
      polling_station_name 
    });

    // Build WHERE conditions
    let whereConditions: string[] = [];
    let queryParams: any[] = [];

    if (ac_code) {
      whereConditions.push('mps.ac_code = ?');
      queryParams.push(parseInt(ac_code as string));
    }

    if (polling_station_name) {
      whereConditions.push('mps.polling_station_name LIKE ?');
      queryParams.push(`%${polling_station_name}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get master polling station data with interview statistics
    const pollingStationData = await executeAnalyticsQuery<any>(
      `SELECT 
        mps.polling_station_no,
        mps.polling_station_name,
        mps.ac_code,
        mps.gps_lat,
        mps.gps_lng,
        ma.ac_name,
        COUNT(i.server_id) as total_interviews,
        COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
        COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
        COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN interview i ON mps.polling_station_no = i.ps_code
      ${whereClause}
      GROUP BY mps.polling_station_no, mps.polling_station_name, mps.ac_code, mps.gps_lat, mps.gps_lng, ma.ac_name
      ORDER BY mps.ac_code, mps.polling_station_no`,
      queryParams
    );

    // Format GPS coordinates
    const formatGPS = (gps: string): string => {
      if (!gps || gps === '0,0') return 'GPS not available';
      
      const coords = gps.split(',');
      if (coords.length >= 2) {
        const lat = parseFloat(coords[0]);
        const lng = parseFloat(coords[1]);
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      }
      return gps;
    };

    const formattedData = pollingStationData.map((station: any) => ({
      ...station,
      formatted_gps: formatGPS(`${station.gps_lat},${station.gps_lng}`)
    }));

    logger.info('Master polling station data retrieved successfully', { 
      userId: req.user?.id,
      totalStations: formattedData.length
    });

    return ResponseHelper.success(res, formattedData, 'Master polling station data retrieved successfully');

  } catch (error) {
    logger.error('Error fetching master polling station data:', { error, userId: req.user?.id });
    return ResponseHelper.error(res, 'Failed to fetch master polling station data', 500);
  }
};

// Helper functions
function getStatusValue(status: number): string {
  switch (status) {
    case 10: return 'Valid';
    case 20: return 'Rejected';
    case 25: return 'Rejected by QC';
    case 30: return 'GPS Pending';
    case 40: return 'Under QC';
    case 50: return 'QC Completed';
    case 60: return 'Re-QC Assigned';
    case 70: return 'Re-QC In Progress';
    case 80: return 'Re-QC Completed';
    default: return 'Unknown';
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
