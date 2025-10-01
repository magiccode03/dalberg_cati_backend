/**
 * Master AC Caste Controller
 * Handles Master AC Caste related API endpoints
 */

import { Request, Response } from 'express';
import { getMasterACCasteService } from '@/container/service-container';
import { IMasterACCasteService } from '@/interfaces/master-ac-caste.interfaces';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/async-handler';
import { MasterACCasteListQueryDto } from '@/dto/master-ac-caste.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class MasterACCasteController {
  private masterACCasteService: IMasterACCasteService;

  constructor(masterACCasteService?: IMasterACCasteService) {
    this.masterACCasteService = masterACCasteService || getMasterACCasteService();
  }

  /**
   * Get Master AC Caste list with filtering and pagination
   */
  getMasterACCasteList = asyncHandler(async (req: Request, res: Response) => {
    try {
      const queryDto = plainToClass(MasterACCasteListQueryDto, req.query);
      const errors = await validate(queryDto);
      
      if (errors.length > 0) {
        return ResponseHelper.error(res, 'Validation failed', 400, errors);
      }

      const { page = 1, limit = 20, ...filters } = queryDto;

      const result = await this.masterACCasteService.getMasterACCasteList({
        ...filters,
        page: Number(page),
        limit: Number(limit)
      });

      return ResponseHelper.success(res, result, 'Master AC Caste list retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterACCasteList controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get specific Master AC Caste details by ID
   */
  getMasterACCasteById = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(Number(id))) {
        return ResponseHelper.error(res, 'Invalid ID', 400);
      }

      const caste = await this.masterACCasteService.getMasterACCasteById(Number(id));
      
      if (!caste) {
        return ResponseHelper.error(res, 'Master AC Caste not found', 404);
      }

      return ResponseHelper.success(res, caste, 'Master AC Caste details retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterACCasteById controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get Master AC Caste filter options
   */
  getMasterACCasteFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const filters = await this.masterACCasteService.getMasterACCasteFilters();
      return ResponseHelper.success(res, filters, 'Master AC Caste filters retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterACCasteFilters controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get Master AC Caste by AC Code
   */
  getMasterACCasteByACCode = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { ac_code } = req.params;
      
      if (!ac_code || isNaN(Number(ac_code))) {
        return ResponseHelper.error(res, 'Invalid AC code', 400);
      }

      const castes = await this.masterACCasteService.getMasterACCasteByACCode(Number(ac_code));
      return ResponseHelper.success(res, castes, 'Master AC Caste by AC code retrieved successfully');
    } catch (error) {
      console.error('Error in getMasterACCasteByACCode controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });
}
