/**
 * GPS Map Controller
 * Handles GPS Map related API endpoints
 */

import { Request, Response } from 'express';
import { getGPSMapService } from '@/container/service-container';
import { IGPSSearchService } from '@/interfaces/gps-map.interfaces';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/async-handler';
import { GPSMapDataDto } from '@/dto/gps-map.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class GPSMapController {
  private gpsMapService: IGPSSearchService;

  constructor(gpsMapService?: IGPSSearchService) {
    this.gpsMapService = gpsMapService || getGPSMapService();
  }

  /**
   * Get GPS Map data for visualization
   */
  getGPSMapData = asyncHandler(async (req: Request, res: Response) => {
    try {
      const queryDto = plainToClass(GPSMapDataDto, req.query);
      const errors = await validate(queryDto);
      
      if (errors.length > 0) {
        return ResponseHelper.error(res, 'Validation failed', 400);
      }

      const { page = 1, limit = 2000, ...filters } = queryDto;

      const result = await this.gpsMapService.getGPSMapData({
        ...filters,
        page: Number(page),
        limit: Number(limit)
      });

      return ResponseHelper.success(res, result, 'GPS Map data retrieved successfully');
    } catch (error) {
      console.error('Error in getGPSMapData controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get GPS Map filter options
   */
  getGPSMapFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const filters = await this.gpsMapService.getGPSSearchFilters();
      return ResponseHelper.success(res, filters, 'GPS Map filters retrieved successfully');
    } catch (error) {
      console.error('Error in getGPSMapFilters controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get polling station GPS data
   */
  getPollingStationGPS = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { ac_code, ps_code } = req.params;
      
      if (!ac_code || !ps_code || isNaN(Number(ac_code)) || isNaN(Number(ps_code))) {
        return ResponseHelper.error(res, 'Invalid AC code or PS code', 400);
      }

      const pollingStation = await this.gpsMapService.getPollingStationGPS(Number(ac_code), Number(ps_code));
      
      if (!pollingStation) {
        return ResponseHelper.error(res, 'Polling station GPS data not found', 404);
      }

      return ResponseHelper.success(res, pollingStation, 'Polling station GPS data retrieved successfully');
    } catch (error) {
      console.error('Error in getPollingStationGPS controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get interview detail for GPS map marker
   */
  getInterviewDetail = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { server_id } = req.params;
      
      if (!server_id || isNaN(Number(server_id))) {
        return ResponseHelper.error(res, 'Invalid server ID', 400);
      }

      const interviewDetail = await this.gpsMapService.getInterviewDetail(Number(server_id));
      
      if (!interviewDetail) {
        return ResponseHelper.error(res, 'Interview detail not found', 404);
      }

      return ResponseHelper.success(res, interviewDetail, 'Interview detail retrieved successfully');
    } catch (error) {
      console.error('Error in getInterviewDetail controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });
}
