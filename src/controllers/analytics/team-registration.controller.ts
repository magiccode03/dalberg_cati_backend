/**
 * Team Registration Controller
 * 
 * Handles HTTP requests for Team Registration API endpoints
 */

import { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { ITeamRegistrationService } from '@/interfaces/team-registration.interfaces';
import { TeamRegistrationListQueryDto } from '@/dto/team-registration.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class TeamRegistrationController {
  constructor(private teamRegistrationService: ITeamRegistrationService) {}

  /**
   * Get Team Registration list with filtering and pagination
   * Returns agency-wise team registration summary with all 11 required fields
   */
  getTeamRegistrationList = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate query parameters
      const queryDto = plainToClass(TeamRegistrationListQueryDto, req.query);
      const validationErrors = await validate(queryDto);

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

      const result = await this.teamRegistrationService.getTeamRegistrationList({
        agency_id: queryDto.agency_id,
        agency_name: queryDto.agency_name,
        username: queryDto.username,
        status: queryDto.status,
        page: queryDto.page || 1,
        limit: queryDto.limit || 20
      });

      res.json({
        success: true,
        data: result,
        message: 'Team Registration list retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getTeamRegistrationList controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Team Registration filter options for dropdowns
   * Returns agencies, QC agencies, and status options
   */
  getTeamRegistrationFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await this.teamRegistrationService.getTeamRegistrationFilters();

      res.json({
        success: true,
        data: result,
        message: 'Team Registration filters retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getTeamRegistrationFilters controller:', { error });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });
}
