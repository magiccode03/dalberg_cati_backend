/**
 * Master AC Controller
 * API endpoints for Master AC system
 */

import { Request, Response } from 'express';
import { MasterACService } from '@/services/master-ac.service';
import { 
  MasterACSearchDto, 
  MasterACListQueryDto,
  MasterACStatsQueryDto,
  MasterACDemographicsQueryDto,
  MasterACByAgencyQueryDto,
  MasterACUpdateDto
} from '@/dto/master-ac.dto';
import { asyncHandler } from '@/utils/async-handler';
import { logger } from '@/utils/logger';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import * as multer from 'multer';
import * as path from 'path';

export class MasterACController {
  private masterACService: MasterACService;

  constructor() {
    this.masterACService = new MasterACService();
  }

  /**
   * Get Master AC list with filtering and pagination
   * GET /api/dashboard/master-ac/list
   */
  getMasterACList = asyncHandler(async (req: Request, res: Response) => {
    try {
      const queryDto = plainToClass(MasterACListQueryDto, req.query);
      const errors = await validate(queryDto);
      
      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.map(error => ({
            property: error.property,
            constraints: error.constraints
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const search: any = {
        ac_code: queryDto.ac_code,
        ac_name: queryDto.ac_name,
        district_code: queryDto.district_code,
        district_name: queryDto.district_name,
        pc_code: queryDto.pc_code,
        pc_name: queryDto.pc_name,
        agency_id: queryDto.agency_id,
        zone_code: queryDto.zone_code,
        zone_name: queryDto.zone_name
      };

      // Remove undefined values
      Object.keys(search).forEach(key => {
        if (search[key] === undefined) {
          delete search[key];
        }
      });

      const result = await this.masterACService.getMasterACList(
        search, 
        queryDto.page || 1, 
        queryDto.limit || 20
      );

      res.json({
        success: true,
        data: result,
        message: 'Master AC list retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACList controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC by ID
   * GET /api/dashboard/master-ac/:ac_code
   */
  getMasterACById = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.params.ac_code);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACService.getMasterACById(ac_code);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Master AC not found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.json({
        success: true,
        data: result,
        message: 'Master AC retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACById controller:', { error, ac_code: req.params.ac_code });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC filters
   * GET /api/dashboard/master-ac/filters
   */
  getMasterACFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await this.masterACService.getMasterACFilters();

      res.json({
        success: true,
        data: result,
        message: 'Master AC filters retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACFilters controller:', { error });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC statistics
   * GET /api/dashboard/master-ac/:ac_code/stats
   */
  getMasterACStats = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.params.ac_code);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACService.getMasterACStats(ac_code);

      res.json({
        success: true,
        data: result,
        message: 'Master AC statistics retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACStats controller:', { error, ac_code: req.params.ac_code });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC demographics
   * GET /api/dashboard/master-ac/:ac_code/demographics
   */
  getMasterACDemographics = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.params.ac_code);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACService.getMasterACDemographics(ac_code);

      res.json({
        success: true,
        data: result,
        message: 'Master AC demographics retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACDemographics controller:', { error, ac_code: req.params.ac_code });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC by Agency
   * GET /api/dashboard/master-ac/agency/:agency_id
   */
  getMasterACByAgency = asyncHandler(async (req: Request, res: Response) => {
    try {
      const agency_id = parseInt(req.params.agency_id);
      
      if (isNaN(agency_id)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid agency ID',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACService.getMasterACByAgency(agency_id);

      res.json({
        success: true,
        data: result,
        message: 'Master AC by agency retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACByAgency controller:', { error, agency_id: req.params.agency_id });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Agency List
   * GET /api/dashboard/master-ac/agencies
   */
  getAgencyList = asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await this.masterACService.getAgencyList();

      res.json({
        success: true,
        data: result,
        message: 'Agency list retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getAgencyList controller:', { error });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });


  /**
   * Get Master AC with Interview Stats
   * GET /api/dashboard/master-ac/stats
   */
  getMasterACWithInterviewStats = asyncHandler(async (req: Request, res: Response) => {
    try {
      const queryDto = plainToClass(MasterACListQueryDto, req.query);
      const errors = await validate(queryDto);
      
      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.map(error => ({
            property: error.property,
            constraints: error.constraints
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const search: any = {
        ac_code: queryDto.ac_code,
        ac_name: queryDto.ac_name,
        district_code: queryDto.district_code,
        district_name: queryDto.district_name,
        pc_code: queryDto.pc_code,
        pc_name: queryDto.pc_name,
        agency_id: queryDto.agency_id,
        zone_code: queryDto.zone_code,
        zone_name: queryDto.zone_name
      };

      // Remove undefined values
      Object.keys(search).forEach(key => {
        if (search[key] === undefined) {
          delete search[key];
        }
      });

      const result = await this.masterACService.getMasterACWithInterviewStats(
        search, 
        queryDto.page || 1, 
        queryDto.limit || 20
      );

      res.json({
        success: true,
        data: result,
        message: 'Master AC with interview stats retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACWithInterviewStats controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC by AC Name
   */
  getMasterACByName = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_name = req.params.ac_name;
      
      if (!ac_name || ac_name.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'AC name is required',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACService.getMasterACByName(ac_name);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Master AC not found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.json({
        success: true,
        data: result,
        message: 'Master AC retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACByName controller:', { error, ac_name: req.params.ac_name });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC list with simple search (ac_code and ac_name only)
   * GET /api/dashboard/master-ac/search
   */
  getMasterACSearch = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { ac_code, ac_name, page = 1, limit = 20 } = req.query;
      
      // Simple validation
      if (ac_code && isNaN(Number(ac_code))) {
        return res.status(400).json({
          success: false,
          error: 'AC code must be a number',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACService.getMasterACSearch({
        ac_code: ac_code ? Number(ac_code) : undefined,
        ac_name: ac_name as string,
        page: Number(page),
        limit: Number(limit)
      });

      res.json({
        success: true,
        data: result,
        message: 'Master AC search results retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      logger.error('Error in getMasterACSearch controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Update Master AC demographic data
   * PUT /api/dashboard/master-ac/update/:ac_code
   */
  updateMasterAC = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.params.ac_code);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Validate request body
      const updateDto = plainToClass(MasterACUpdateDto, req.body);
      const errors = await validate(updateDto);
      
      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.map(error => ({
            property: error.property,
            constraints: error.constraints
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Check if at least one field is provided for update
      const updateData = req.body;
      const hasValidFields = Object.keys(updateData).some(key => 
        updateData[key] !== undefined && updateData[key] !== null && updateData[key] !== ''
      );

      if (!hasValidFields) {
        return res.status(400).json({
          success: false,
          error: 'At least one field must be provided for update',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACService.updateMasterAC(ac_code, updateData);

      if (result) {
        res.json({
          success: true,
          data: { ac_code, updated: true },
          message: 'Master AC updated successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Master AC not found or no changes made',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      logger.error('Error in updateMasterAC controller:', { error, ac_code: req.params.ac_code, body: req.body });
      
      if (error.message && error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: error.message,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC data for update form
   */
  getMasterACForUpdate = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.params.ac_code);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const masterAC = await this.masterACService.getMasterACById(ac_code);
      
      if (!masterAC) {
        return res.status(404).json({
          success: false,
          error: 'Master AC not found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Get demographic data for the update form
      const demographics = await this.masterACService.getMasterACDemographics(ac_code);

      // Return only the fields that can be updated
      const updateFormData = {
        ac_code: masterAC.ac_code,
        ac_name: masterAC.ac_name,
        ...demographics
      };

      res.json({
        success: true,
        data: updateFormData,
        message: 'Master AC data retrieved for update form',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    } catch (error) {
      logger.error('Error in getMasterACForUpdate controller:', { error, ac_code: req.params.ac_code });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

}
