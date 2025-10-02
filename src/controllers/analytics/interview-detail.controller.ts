/**
 * Interview Detail Controller
 * Handles interview detail related API endpoints
 */

import { Request, Response } from 'express';
import { getInterviewDetailService } from '@/container/service-container';
import { IInterviewDetailService } from '@/interfaces/interview-detail.interfaces';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/async-handler';
import { InterviewDetailListQueryDto } from '@/dto/interview-detail.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class InterviewDetailController {
  private interviewDetailService: IInterviewDetailService;

  constructor(interviewDetailService?: IInterviewDetailService) {
    this.interviewDetailService = interviewDetailService || getInterviewDetailService();
  }

  /**
   * Get interview detail list with filtering and pagination
   */
  getInterviewList = asyncHandler(async (req: Request, res: Response) => {
    try {
      const queryDto = plainToClass(InterviewDetailListQueryDto, req.query);
      const errors = await validate(queryDto);
      
      if (errors.length > 0) {
        return ResponseHelper.validationError(res, 'Validation failed');
      }

      const { page = 1, limit = 50, ...filters } = queryDto;
      const agency_id = 1; // Hardcoded for now

      const result = await this.interviewDetailService.getInterviewList(
        { 
          ...filters, 
          agency_id, 
          page: Number(page), 
          limit: Number(limit),
          ac_code: filters.ac_code ? Number(filters.ac_code) : undefined
        }
      );

      return ResponseHelper.success(res, result, 'Interview detail list retrieved successfully');
    } catch (error) {
      console.error('Error in getInterviewList controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get specific interview details by server_id
   */
  getInterviewById = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { server_id } = req.params;
      
      if (!server_id || isNaN(Number(server_id))) {
        return ResponseHelper.error(res, 'Invalid server ID', 400);
      }

      const agency_id = 1; // Hardcoded for now
      const interview = await this.interviewDetailService.getInterviewById(Number(server_id), agency_id);
      
      if (!interview) {
        return ResponseHelper.error(res, 'Interview not found', 404);
      }

      return ResponseHelper.success(res, interview, 'Interview details retrieved successfully');
    } catch (error) {
      console.error('Error in getInterviewById controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get interview filter options
   */
  getInterviewFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const agency_id = 1; // Hardcoded for now
      const filters = await this.interviewDetailService.getInterviewFilters(agency_id);
      return ResponseHelper.success(res, filters, 'Interview filters retrieved successfully');
    } catch (error) {
      console.error('Error in getInterviewFilters controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get interview audio files
   */
  getInterviewAudioFiles = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { server_id } = req.params;
      
      if (!server_id || isNaN(Number(server_id))) {
        return ResponseHelper.error(res, 'Invalid server ID', 400);
      }

      const audioFiles = await this.interviewDetailService.getInterviewAudioFiles(Number(server_id));
      return ResponseHelper.success(res, audioFiles, 'Interview audio files retrieved successfully');
    } catch (error) {
      console.error('Error in getInterviewAudioFiles controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });

  /**
   * Get interview GPS data
   */
  getInterviewGPSData = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { server_id } = req.params;
      
      if (!server_id || isNaN(Number(server_id))) {
        return ResponseHelper.error(res, 'Invalid server ID', 400);
      }

      const gpsData = await this.interviewDetailService.getInterviewGPSData(Number(server_id));
      return ResponseHelper.success(res, gpsData, 'Interview GPS data retrieved successfully');
    } catch (error) {
      console.error('Error in getInterviewGPSData controller:', error);
      return ResponseHelper.error(res, 'Internal server error', 500);
    }
  });
}