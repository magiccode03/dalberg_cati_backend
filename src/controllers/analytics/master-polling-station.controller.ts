/**
 * Master Polling Station Controller
 * Handles Master Polling Station related API endpoints
 */

import { Request, Response } from 'express';
import { getMasterPollingStationService } from '@/container/service-container';
import { IMasterPollingStationService } from '@/interfaces/master-polling-station.interfaces';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/async-handler';
import { MasterPollingStationListQueryDto } from '@/dto/master-polling-station.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class MasterPollingStationController {
  private masterPollingStationService: IMasterPollingStationService;

  constructor(masterPollingStationService?: IMasterPollingStationService) {
    this.masterPollingStationService = masterPollingStationService || getMasterPollingStationService();
  }

  /**
   * Get Master Polling Station list with filtering and pagination
   */
  getMasterPollingStationList = asyncHandler(async (req: Request, res: Response) => {
    try {
      const queryDto = plainToClass(MasterPollingStationListQueryDto, req.query);
      const errors = await validate(queryDto);
      
      if (errors.length > 0) {
        return ResponseHelper.error(res, 'Validation failed', 400, errors);
      }

      const { page = 1, limit = 20, ...filters } = queryDto;

      const result = await this.masterPollingStationService.getMasterPollingStationList({
        ...filters,
        page: Number(page),
        limit: Number(limit)
      });

      return ResponseHelper.success(res, result, 'Master Polling Station list retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterPollingStationList controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get specific Master Polling Station details by ID
   */
  getMasterPollingStationById = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(Number(id))) {
        return ResponseHelper.error(res, 'Invalid ID', 400);
      }

      const pollingStation = await this.masterPollingStationService.getMasterPollingStationById(Number(id));
      
      if (!pollingStation) {
        return ResponseHelper.error(res, 'Master Polling Station not found', 404);
      }

      return ResponseHelper.success(res, pollingStation, 'Master Polling Station details retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterPollingStationById controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get Master Polling Station filter options
   */
  getMasterPollingStationFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const filters = await this.masterPollingStationService.getMasterPollingStationFilters();
      return ResponseHelper.success(res, filters, 'Master Polling Station filters retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterPollingStationFilters controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get Master Polling Station by AC Code
   */
  getMasterPollingStationByACCode = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { ac_code } = req.params;
      
      if (!ac_code || isNaN(Number(ac_code))) {
        return ResponseHelper.error(res, 'Invalid AC code', 400);
      }

      const pollingStations = await this.masterPollingStationService.getMasterPollingStationByACCode(Number(ac_code));
      return ResponseHelper.success(res, pollingStations, 'Master Polling Station by AC code retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterPollingStationByACCode controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });
}
