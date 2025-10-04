/**
 * Team Registration New Controller
 * HTTP request handling for new team registrations
 */

import { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { ITeamRegistrationNewService } from '@/interfaces/team-registration-new.interfaces';
import { TeamRegistrationNewDto } from '@/dto/team-registration-new.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class TeamRegistrationNewController {
  constructor(private teamRegistrationNewService: ITeamRegistrationNewService) {}

  /**
   * Create new team registration
   */
  createNewRegistration = asyncHandler(async (req: Request, res: Response) => {
    try {
      const registrationDto = plainToClass(TeamRegistrationNewDto, req.body);
      const validationErrors = await validate(registrationDto);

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

      const {
        agency_name,
        qc_agency_id,
        show_second_level_column,
        status,
        qa_id,
        unique_id,
        first_name,
        last_name,
        email,
        password
      } = registrationDto;

      const result = await this.teamRegistrationNewService.createNewRegistration({
        agency_name,
        qc_agency_id,
        show_second_level_column,
        status,
        qa_id,
        unique_id,
        first_name,
        last_name,
        email,
        password
      });

      res.status(201).json({
        success: true,
        data: {
          agencyId: result.agencyId,
          userId: result.userId,
          agency_name,
          unique_id,
          message: 'Team registration created successfully'
        },
        message: 'Team registration created successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in createNewRegistration controller:', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get QC agencies for dropdown
   */
  getQCAgencies = asyncHandler(async (req: Request, res: Response) => {
    try {
      const qcAgencies = await this.teamRegistrationNewService.getQCAgencies();

      res.json({
        success: true,
        data: qcAgencies,
        message: 'QC agencies retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getQCAgencies controller:', { error });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });
}
