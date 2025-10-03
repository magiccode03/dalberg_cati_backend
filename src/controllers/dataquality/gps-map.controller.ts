import { Request, Response } from 'express';
import { GpsMapService } from '@/services/dataquality/gps-map.service';
import { asyncHandler } from '@/utils/error-handler';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { GpsMapQueryDto } from '../../dto/dataquality/gps-map.dto';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * GPS Map Controller
 * Handles HTTP requests for GPS mapping functionality
 */
export class GpsMapController {
  private service: GpsMapService;

  constructor() {
    this.service = new GpsMapService();
  }

  /**
   * Helper function to validate query parameters
   */
  private async validateQueryParams<T extends object>(req: Request, dtoClass: any): Promise<T> {
    const dto = plainToClass(dtoClass, req.query);
    const errors = await validate(dto as object);
    
    if (errors.length > 0) {
      const validationErrors = errors.map(error => ({
        field: error.property,
        value: error.value,
        constraints: error.constraints
      }));
      throw new Error(`Validation failed: ${JSON.stringify(validationErrors)}`);
    }
    
    return dto as T;
  }

  /**
   * @swagger
   * /api/progress/gpsmap:
   *   get:
   *     summary: "Get GPS map data with interview markers"
   *     description: "Displays GPS coordinates of interviews on a map interface with color-coded markers based on interview status and sample type. Returns interview data with GPS coordinates for mapping visualization."
   *     tags:
   *       - Data Quality GPS Map
   *     parameters:
   *       - in: query
   *         name: interview_date
   *         schema:
   *           type: string
   *           format: date
   *         description: "Filter by interview date (YYYY-MM-DD format)"
   *         example: "2024-01-15"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Filter by Assembly Constituency code"
   *         example: 123
   *       - in: query
   *         name: ps_code
   *         schema:
   *           type: string
   *         description: "Filter by Polling Station code"
   *         example: "456"
   *       - in: query
   *         name: user_id
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Filter by Enumerator ID"
   *         example: 789
   *       - in: query
   *         name: interviewer_id
   *         schema:
   *           type: string
   *         description: "Filter by Interviewer ID"
   *         example: "INT001"
   *       - in: query
   *         name: status
   *         schema:
   *           type: integer
   *           enum: [-1, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90]
   *         description: "Filter by interview status"
   *         example: 10
   *       - in: query
   *         name: status_reason_reject
   *         schema:
   *           type: integer
   *         description: "Filter by rejection reason"
   *         example: 1
   *       - in: query
   *         name: server_id
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Filter by specific Server ID"
   *         example: 12345
   *       - in: query
   *         name: server_date
   *         schema:
   *           type: string
   *         description: "Filter by server date (LIKE search)"
   *         example: "2024-01"
   *       - in: query
   *         name: collect_device_id
   *         schema:
   *           type: string
   *         description: "Filter by collect device ID (LIKE search)"
   *         example: "DEV001"
   *       - in: query
   *         name: device_id
   *         schema:
   *           type: string
   *         description: "Filter by device ID (LIKE search)"
   *         example: "MOBILE001"
   *       - in: query
   *         name: over_achievement
   *         schema:
   *           type: integer
   *         description: "Filter by over achievement flag"
   *         example: 0
   *       - in: query
   *         name: photo_ps
   *         schema:
   *           type: integer
   *         description: "Filter by polling station photo flag"
   *         example: 1
   *       - in: query
   *         name: photo_selfie
   *         schema:
   *           type: integer
   *         description: "Filter by selfie photo flag"
   *         example: 1
   *     responses:
   *       200:
   *         description: "GPS map data retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: object
   *                   properties:
   *                     interviews:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           server_id:
   *                             type: integer
   *                             description: "Unique interview identifier"
   *                             example: 12345
   *                           gps:
   *                             type: string
   *                             description: "GPS coordinates (lat,lng)"
   *                             example: "28.6139,77.2090"
   *                           status:
   *                             type: integer
   *                             description: "Interview status code"
   *                             example: 10
   *                           app_instance_id:
   *                             type: string
   *                             description: "Application instance ID"
   *                             example: "APP123"
   *                           start_time:
   *                             type: string
   *                             description: "Interview start time"
   *                             example: "2024-01-15 10:30:00"
   *                           status_label:
   *                             type: string
   *                             description: "Human-readable status"
   *                             example: "Valid"
   *                           marker_color:
   *                             type: string
   *                             description: "Marker color for map display"
   *                             example: "green"
   *                     total_count:
   *                       type: integer
   *                       description: "Total number of interviews returned"
   *                       example: 150
   *                     limit:
   *                       type: integer
   *                       description: "Maximum number of records returned"
   *                       example: 2000
   *                 message:
   *                   type: string
   *                   example: "GPS map data retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *             example:
   *               success: true
   *               data:
   *                 interviews:
   *                   - server_id: 12345
   *                     gps: "28.6139,77.2090"
   *                     status: 10
   *                     app_instance_id: "APP123"
   *                     start_time: "2024-01-15 10:30:00"
   *                     status_label: "Valid"
   *                     marker_color: "green"
   *                   - server_id: 12346
   *                     gps: "28.6140,77.2091"
   *                     status: 30
   *                     app_instance_id: "APP124"
   *                     start_time: "2024-01-15 11:00:00"
   *                     status_label: "GPS Check Pending"
   *                     marker_color: "yellow"
   *                 total_count: 2
   *                 limit: 2000
   *               message: "GPS map data retrieved successfully"
   *               timestamp: "2024-01-01T12:00:00.000Z"
   *       400:
   *         description: "Bad request - Invalid parameters"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "Invalid parameters provided"
   *                 error_code:
   *                   type: string
   *                   example: "INVALID_PARAMETER"
   *       500:
   *         description: "Internal server error"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "Internal server error"
   *                 error_code:
   *                   type: string
   *                   example: "INTERNAL_ERROR"
   */
  getGpsMapData = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('GPS Map API called', { query: req.query });
      
      const validatedQuery = await this.validateQueryParams<GpsMapQueryDto>(req, GpsMapQueryDto);
      const result = await this.service.getGpsMapData(validatedQuery);
      
      return ResponseHelper.success(res, result, 'GPS map data retrieved successfully');
    } catch (error: any) {
      logger.error('Error in getGpsMapData:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/progress/gpsmap/interviewdetail:
   *   get:
   *     summary: "Get detailed interview information for map info window"
   *     description: "Returns detailed interview information for display in map info windows when clicking on interview markers."
   *     tags:
   *       - Data Quality GPS Map
   *     parameters:
   *       - in: query
   *         name: server_id
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Server ID of the interview"
   *         example: 12345
   *         required: true
   *     responses:
   *       200:
   *         description: "Interview details retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: object
   *                   properties:
   *                     server_id:
   *                       type: integer
   *                       example: 12345
   *                     interviewer_id:
   *                       type: string
   *                       example: "INT001"
   *                     user_id:
   *                       type: integer
   *                       example: 789
   *                     interview_date:
   *                       type: string
   *                       format: date
   *                       example: "2024-01-15"
   *                     ac_code:
   *                       type: integer
   *                       example: 123
   *                     ac_name:
   *                       type: string
   *                       example: "Sample AC Name"
   *                     district_name:
   *                       type: string
   *                       example: "Sample District"
   *                     ps_code:
   *                       type: string
   *                       example: "456"
   *                     polling_station_name:
   *                       type: string
   *                       example: "Sample PS Name"
   *                     status:
   *                       type: integer
   *                       example: 10
   *                     status_value:
   *                       type: string
   *                       example: "Valid"
   *                     gps:
   *                       type: string
   *                       example: "28.6139,77.2090"
   *                     google_maps_url:
   *                       type: string
   *                       example: "http://maps.google.com/?q=28.6139,77.2090&z=10"
   *                 message:
   *                   type: string
   *                   example: "Interview details retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *             example:
   *               success: true
   *               data:
   *                 server_id: 12345
   *                 interviewer_id: "INT001"
   *                 user_id: 789
   *                 interview_date: "2024-01-15"
   *                 ac_code: 123
   *                 ac_name: "Sample AC Name"
   *                 district_name: "Sample District"
   *                 ps_code: "456"
   *                 polling_station_name: "Sample PS Name"
   *                 status: 10
   *                 status_value: "Valid"
   *                 gps: "28.6139,77.2090"
   *                 google_maps_url: "http://maps.google.com/?q=28.6139,77.2090&z=10"
   *               message: "Interview details retrieved successfully"
   *               timestamp: "2024-01-01T12:00:00.000Z"
   *       400:
   *         description: "Bad request - Missing server_id"
   *       404:
   *         description: "Interview not found"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "Interview with server_id 12345 not found"
   *                 error_code:
   *                   type: string
   *                   example: "INTERVIEW_NOT_FOUND"
   *       500:
   *         description: "Internal server error"
   */
  getInterviewDetail = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Interview Detail API called', { query: req.query });
      
      const { server_id } = req.query;
      
      if (!server_id) {
        return ResponseHelper.badRequest(res, 'server_id parameter is required');
      }
      
      const result = await this.service.getInterviewDetail(parseInt(server_id as string));
      
      return ResponseHelper.success(res, result, 'Interview details retrieved successfully');
    } catch (error: any) {
      logger.error('Error in getInterviewDetail:', error);
      if (error.message.includes('not found')) {
        return ResponseHelper.notFound(res, error.message);
      }
      throw error;
    }
  });
}

// Export controller instance
export const gpsMapController = new GpsMapController();
