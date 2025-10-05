/**
 * Master AC Index Controller - Simplified Version
 * Handles Master AC Index related API endpoints with interview statistics
 * Returns only 6 fields: ac_code, ac_name, agency_id, agency_name, total_interview, valid_interview
 */

import { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { IMasterACIndexService } from '@/interfaces/master-ac-index.interfaces';
import { MasterACIndexSearchDto, MasterACIndexSearchQueryDto, MasterACIndexUpdateDto } from '@/dto/master-ac-index.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class MasterACIndexController {
  constructor(private masterACIndexService: IMasterACIndexService) {}

  /**
   * Get Master AC Index list with search filters and pagination
   * Returns only 6 fields: ac_code, ac_name, agency_id, agency_name, total_interview, valid_interview
   */
  getMasterACIndexList = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate query parameters
      const searchDto = plainToClass(MasterACIndexSearchDto, req.query);
      const validationErrors = await validate(searchDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACIndexService.getMasterACIndexList(searchDto);

      res.json({
        success: true,
        data: result,
        message: 'Master AC Index list retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterACIndexList controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get filter options for Master AC Index
   * Provides dropdown data for agencies and ACs
   */
  getMasterACIndexFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await this.masterACIndexService.getMasterACIndexFilters();

      res.json({
        success: true,
        data: result,
        message: 'Master AC Index filters retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterACIndexFilters controller:', { error });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master AC Index search results with specific filters (agency and AC only)
   * Returns only 6 fields: ac_code, ac_name, agency_id, agency_name, total_interview, valid_interview
   */
  getMasterACIndexSearch = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate query parameters
      const searchDto = plainToClass(MasterACIndexSearchQueryDto, req.query);
      const validationErrors = await validate(searchDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterACIndexService.getMasterACIndexSearch({
        agency_id: searchDto.agency_id,
        ac_code: searchDto.ac_code,
        page: searchDto.page || 1,
        limit: searchDto.limit || 20
      });

      res.json({
        success: true,
        data: result,
        message: 'Master AC Index search results retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterACIndexSearch controller:', { error, query: req.query });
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
   * GET /api/dashboard/master-ac-index/acupdate?ac_code={ac_code}
   */
  getMasterACForUpdate = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.query.ac_code as string);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const masterAC = await this.masterACIndexService.getMasterACForUpdate(ac_code);
      
      if (!masterAC) {
        return res.status(404).json({
          success: false,
          error: 'Master AC not found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.json({
        success: true,
        data: masterAC,
        message: 'Master AC data retrieved for update form',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    } catch (error) {
      console.error('Error in getMasterACForUpdate controller:', { error, ac_code: req.query.ac_code });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Update Master AC agency assignment
   * PUT /api/dashboard/master-ac-index/acupdate?ac_code={ac_code}
   */
  updateMasterAC = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.query.ac_code as string);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Validate request body
      const updateDto = plainToClass(MasterACIndexUpdateDto, req.body);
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

      const result = await this.masterACIndexService.updateMasterAC(ac_code, updateDto.agency_id);

      if (result) {
        res.json({
          success: true,
          data: { ac_code, agency_id: updateDto.agency_id, updated: true },
          message: 'Master AC agency updated successfully',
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
      console.error('Error in updateMasterAC controller:', { error, ac_code: req.query.ac_code, body: req.body });
      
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
   * Update agency assignment for a specific AC
   * POST /api/dashboard/master-ac-index/update
   */
  updateMasterACIndexAgency = asyncHandler(async (req: Request, res: Response) => {
    try {
      const ac_code = parseInt(req.query.ac_code as string);
      
      if (isNaN(ac_code)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid AC code',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Validate request body
      const updateDto = plainToClass(MasterACIndexUpdateDto, req.body);
      const validationErrors = await validate(updateDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const { agency_id } = updateDto;

      // Update the agency assignment
      const success = await this.masterACIndexService.updateMasterACIndexAgency(ac_code, agency_id);

      if (success) {
        res.json({
          success: true,
          data: {
            ac_code: ac_code,
            agency_id: agency_id,
            message: 'Agency assignment updated successfully'
          },
          message: 'Master AC Index agency updated successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to update agency assignment',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      console.error('Error in updateMasterACIndexAgency controller:', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });
}
