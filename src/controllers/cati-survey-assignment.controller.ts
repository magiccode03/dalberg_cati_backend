import { Request, Response } from 'express';
import { CatiSurveyAssignmentService } from '@/services/cati-survey-assignment.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { AuthenticatedRequest } from '@/types';
import { logger } from '@/utils/logger';
import { CatiSurveyAssignmentDto, CatiAssignmentStatsDto, CatiSurveyUnassignmentDto, CatiQcUserUnassignmentDto } from '@/dto/cati-survey.dto';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ValidationError, NotFoundError } from '@/utils/errors';

/**
 * Controller for CATI Survey Assignment operations
 */
export class CatiSurveyAssignmentController {
  private service: CatiSurveyAssignmentService;

  constructor() {
    this.service = new CatiSurveyAssignmentService();
  }

  /**
   * Assign data to telecaller for calling survey
   * POST /api/cati/assign-data
   */
  assignDataToTelecaller = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CATI survey assignment request received', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(CatiSurveyAssignmentDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        logger.error('DTO validation failed in assignDataToTelecaller', {
          body: req.body,
          dto,
          errors: errors.map(e => ({
            property: e.property,
            value: e.value,
            constraints: e.constraints
          }))
        });
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Perform assignment
      const assignmentResult = await this.service.assignDataToTelecaller({
        teleform_user_id: dto.teleform_user_id,
        ac_code: dto.ac_code
      });

      logger.info('CATI survey assignment completed successfully', {
        teleformUserId: dto.teleform_user_id,
        acCode: dto.ac_code,
        assignedCount: assignmentResult.assigned_count,
        userId: req.user?.id
      });

      ResponseHelper.success(res, assignmentResult, 'Data assigned to telecaller successfully');
    } catch (error: any) {
      logger.error('Error in assignDataToTelecaller:', {
        error,
        errorName: error?.name,
        errorMessage: error?.message,
        errorStatusCode: error?.statusCode,
        body: req.body,
        userId: req.user?.id
      });
      
      // Handle validation errors specifically
      if (error?.name === 'ValidationError') {
        ResponseHelper.validationError(res, error.message || 'Validation failed');
        return;
      }
      
      // Handle not found errors
      if (error?.name === 'NotFoundError') {
        ResponseHelper.notFound(res, error.message);
        return;
      }
      
      ResponseHelper.internalError(res, error instanceof Error ? error.message : 'Internal server error');
    }
  };

  /**
   * Get assignment statistics
   * GET /api/cati/assignment-stats/:acCode/:teleformUserId
   */
  getAssignmentStatistics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { acCode, teleformUserId } = req.params;

      logger.info('Getting assignment statistics request', {
        acCode,
        teleformUserId,
        userId: req.user?.id
      });

      if (!acCode || !teleformUserId) {
        ResponseHelper.badRequest(res, 'AC code and teleform user ID are required');
        return;
      }

      const acCodeNumber = parseInt(acCode);
      const teleformUserIdNumber = parseInt(teleformUserId);

      if (isNaN(acCodeNumber) || isNaN(teleformUserIdNumber)) {
        ResponseHelper.badRequest(res, 'AC code and teleform user ID must be valid numbers');
        return;
      }

      const stats = await this.service.getAssignmentStatistics(acCodeNumber, teleformUserIdNumber);

      ResponseHelper.success(res, stats, 'Assignment statistics retrieved successfully');
    } catch (error) {
      logger.error('Error in getAssignmentStatistics:', {
        error,
        params: req.params,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, error instanceof Error ? error.message : 'Internal server error');
    }
  };

  /**
   * Get telecaller assignment history
   * GET /api/cati/assignment-history/:teleformUserId
   */
  getTelecallerAssignmentHistory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { teleformUserId } = req.params;
      const { limit = 50 } = req.query;

      logger.info('Getting telecaller assignment history request', {
        teleformUserId,
        limit,
        userId: req.user?.id
      });

      if (!teleformUserId) {
        ResponseHelper.badRequest(res, 'Teleform user ID is required');
        return;
      }

      const teleformUserIdNumber = parseInt(teleformUserId);
      const limitNumber = parseInt(limit as string) || 50;

      if (isNaN(teleformUserIdNumber)) {
        ResponseHelper.badRequest(res, 'Teleform user ID must be a valid number');
        return;
      }

      if (limitNumber < 1 || limitNumber > 100) {
        ResponseHelper.badRequest(res, 'Limit must be between 1 and 100');
        return;
      }

      const history = await this.service.getTelecallerAssignmentHistory(teleformUserIdNumber, limitNumber);

      ResponseHelper.success(res, history, 'Telecaller assignment history retrieved successfully');
    } catch (error) {
      logger.error('Error in getTelecallerAssignmentHistory:', {
        error,
        params: req.params,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, error instanceof Error ? error.message : 'Internal server error');
    }
  };

  /**
   * Check available data for AC
   * GET /api/cati/available-data/:acCode
   */
  checkAvailableDataForAc = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { acCode } = req.params;

      logger.info('Checking available data for AC request', {
        acCode,
        userId: req.user?.id
      });

      if (!acCode) {
        ResponseHelper.badRequest(res, 'AC code is required');
        return;
      }

      const acCodeNumber = parseInt(acCode);

      if (isNaN(acCodeNumber)) {
        ResponseHelper.badRequest(res, 'AC code must be a valid number');
        return;
      }

      const availableData = await this.service.checkAvailableDataForAc(acCodeNumber);

      ResponseHelper.success(res, availableData, 'Available data check completed successfully');
    } catch (error) {
      logger.error('Error in checkAvailableDataForAc:', {
        error,
        params: req.params,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, error instanceof Error ? error.message : 'Internal server error');
    }
  };

  /**
   * Validate assignment request
   * POST /api/cati/validate-assignment
   */
  validateAssignmentRequest = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('Validating assignment request', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(CatiSurveyAssignmentDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Perform validation
      const validationResult = await this.service.validateAssignmentRequest({
        teleform_user_id: dto.teleform_user_id,
        ac_code: dto.ac_code
      });

      ResponseHelper.success(res, validationResult, 'Assignment validation completed');
    } catch (error) {
      logger.error('Error in validateAssignmentRequest:', {
        error,
        body: req.body,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, error instanceof Error ? error.message : 'Internal server error');
    }
  };

  /**
   * Unassign data from telecaller
   * POST /api/cati/unassign-data
   */
  unassignDataFromTelecaller = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CATI survey unassignment request received', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(CatiSurveyUnassignmentDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        logger.error('DTO validation failed in unassignDataFromTelecaller', {
          body: req.body,
          dto,
          errors: errors.map(e => ({
            property: e.property,
            value: e.value,
            constraints: e.constraints
          }))
        });
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Perform unassignment
      const unassignmentResult = await this.service.unassignDataFromTelecaller({
        teleform_user_id: dto.teleform_user_id,
        ac_code: dto.ac_code
      });

      logger.info('CATI survey unassignment completed successfully', {
        teleformUserId: dto.teleform_user_id,
        acCode: dto.ac_code,
        unassignedCount: unassignmentResult.unassigned_count,
        userId: req.user?.id
      });

      ResponseHelper.success(res, unassignmentResult, 'Data unassigned from telecaller successfully');
    } catch (error: any) {
      logger.error('Error in unassignDataFromTelecaller:',
        {
          error: error.message,
          stack: error.stack,
          body: req.body,
          userId: req.user?.id
        }
      );

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      if (error instanceof NotFoundError) {
        return ResponseHelper.notFound(res, error.message);
      }

      ResponseHelper.internalError(res, error.message || 'Failed to unassign data from telecaller');
    }
  };

  /**
   * Unassign QC user from survey data
   * POST /api/cati/qc/unassign-data
   */
  unassignQcUserFromSurvey = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CATI QC user unassignment request received', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(CatiQcUserUnassignmentDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        logger.error('DTO validation failed in unassignQcUserFromSurvey', {
          body: req.body,
          dto,
          errors: errors.map(e => ({
            property: e.property,
            value: e.value,
            constraints: e.constraints
          }))
        });
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Perform unassignment
      const unassignmentResult = await this.service.unassignQcUserFromSurvey({
        qc_teleform_user_id: dto.qc_teleform_user_id,
        ac_code: dto.ac_code
      });

      logger.info('CATI QC user unassignment completed successfully', {
        qcTeleformUserId: dto.qc_teleform_user_id,
        acCode: dto.ac_code,
        unassignedCount: unassignmentResult.unassigned_count,
        userId: req.user?.id
      });

      ResponseHelper.success(res, unassignmentResult, 'QC user unassigned from survey data successfully');
    } catch (error: any) {
      logger.error('Error in unassignQcUserFromSurvey:',
        {
          error: error.message,
          stack: error.stack,
          body: req.body,
          userId: req.user?.id
        }
      );

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      if (error instanceof NotFoundError) {
        return ResponseHelper.notFound(res, error.message);
      }

      ResponseHelper.internalError(res, error.message || 'Failed to unassign QC user from survey data');
    }
  };
}
