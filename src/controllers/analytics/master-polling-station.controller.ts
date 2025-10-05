/**
 * Master Polling Station Controller
 * Handles Master Polling Station related API endpoints
 */

import { Request, Response } from 'express';
import { getMasterPollingStationService } from '@/container/service-container';
import { IMasterPollingStationService } from '@/interfaces/master-polling-station.interfaces';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/async-handler';
import { MasterPollingStationListQueryDto, MasterPollingStationUpdateDto } from '@/dto/master-polling-station.dto';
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
        return ResponseHelper.validationError(res, 'Validation failed');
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

  /**
   * Get Master Polling Station by Polling Station Name
   */
  getMasterPollingStationByName = asyncHandler(async (req: Request, res: Response) => {
    try {
      const polling_station_name = req.params.polling_station_name;
      
      if (!polling_station_name || polling_station_name.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'Polling station name is required',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterPollingStationService.getMasterPollingStationByName(polling_station_name);

      if (!result || result.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Master Polling Station not found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.json({
        success: true,
        data: result,
        message: 'Master Polling Station retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterPollingStationByName controller:', { error, polling_station_name: req.params.polling_station_name });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master Polling Station by Polling Station Number
   */
  getMasterPollingStationByNo = asyncHandler(async (req: Request, res: Response) => {
    try {
      const polling_station_no = req.params.polling_station_no;
      
      if (!polling_station_no || polling_station_no.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'Polling station number is required',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterPollingStationService.getMasterPollingStationByNo(polling_station_no);

      if (!result || result.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Master Polling Station not found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.json({
        success: true,
        data: result,
        message: 'Master Polling Station retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterPollingStationByNo controller:', { error, polling_station_no: req.params.polling_station_no });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  getMasterPollingStationSearch = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { ac_code, polling_station_no, polling_station_name, page = 1, limit = 20 } = req.query;
      
      if (ac_code && isNaN(Number(ac_code))) {
        return res.status(400).json({
          success: false,
          error: 'AC code must be a number',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterPollingStationService.getMasterPollingStationSearch({
        ac_code: ac_code ? Number(ac_code) : undefined,
        polling_station_no: polling_station_no as string,
        polling_station_name: polling_station_name as string,
        page: Number(page),
        limit: Number(limit)
      });

      res.json({
        success: true,
        data: result,
        message: 'Master Polling Station search results retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterPollingStationSearch controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Update Master Polling Station by ID
   */
  updateMasterPollingStation = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(Number(id))) {
        return ResponseHelper.error(res, 'Invalid ID', 400);
      }

      // Validate request body
      const updateDto = plainToClass(MasterPollingStationUpdateDto, req.body);
      const errors = await validate(updateDto);
      
      if (errors.length > 0) {
        const errorMessages = errors.map(error => Object.values(error.constraints || {})).flat();
        return ResponseHelper.validationError(res, 'Validation failed', errorMessages);
      }

      // Check if at least one field is provided for update
      const updateData = req.body;
      const hasUpdateFields = Object.keys(updateData).some(key => 
        ['polling_station_name', 'polling_station_name_l2', 'gps', 'gps_lat', 'gps_lng'].includes(key)
      );

      if (!hasUpdateFields) {
        return ResponseHelper.error(res, 'At least one field must be provided for update', 400);
      }

      const success = await this.masterPollingStationService.updateMasterPollingStation(Number(id), updateData);
      
      if (!success) {
        return ResponseHelper.error(res, 'Failed to update Master Polling Station', 500);
      }

      return ResponseHelper.success(res, null, 'Master Polling Station updated successfully');
    } catch (error) {
      console.error('Error in updateMasterPollingStation controller:', error);
      
      if (error.message === 'Master Polling Station not found') {
        return ResponseHelper.error(res, 'Master Polling Station not found', 404);
      }
      
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get Master Polling Station data for update form
   */
  getMasterPollingStationForUpdate = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(Number(id))) {
        return ResponseHelper.error(res, 'Invalid ID', 400);
      }

      const pollingStation = await this.masterPollingStationService.getMasterPollingStationById(Number(id));
      
      if (!pollingStation) {
        return ResponseHelper.error(res, 'Master Polling Station not found', 404);
      }

      // Return only the fields that can be updated
      const updateFormData = {
        id: pollingStation.id,
        polling_station_name: pollingStation.polling_station_name,
        polling_station_name_l2: pollingStation.polling_station_name_l2,
        gps: pollingStation.gps,
        gps_lat: pollingStation.gps_lat,
        gps_lng: pollingStation.gps_lng
      };

      return ResponseHelper.success(res, updateFormData, 'Master Polling Station data retrieved for update form');
    } catch (error) {
      console.error('Error in getMasterPollingStationForUpdate controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });
}
