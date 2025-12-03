import { CatiSurveyAssignmentRepository } from '@/repositories/cati-survey-assignment.repository';
import { 
  ICatiSurveyAssignmentRequest, 
  ICatiSurveyAssignmentResponse, 
  ICatiAssignmentStats,
  ICatiAssignmentValidation,
  ICatiSurveyUnassignmentRequest,
  ICatiSurveyUnassignmentResponse,
  ICatiQcUserUnassignmentRequest,
  ICatiQcUserUnassignmentResponse
} from '@/interfaces/cati-survey.interfaces';
import { logger } from '@/utils/logger';
import { ValidationError, NotFoundError } from '@/utils/errors';

/**
 * Service for CATI Survey Assignment operations
 */
export class CatiSurveyAssignmentService {
  private repository: CatiSurveyAssignmentRepository;

  constructor() {
    this.repository = new CatiSurveyAssignmentRepository();
  }

  /**
   * Validate assignment request
   */
  async validateAssignmentRequest(request: ICatiSurveyAssignmentRequest): Promise<ICatiAssignmentValidation> {
    try {
      logger.info('Validating assignment request', { request });

      const errors: string[] = [];
      let isValid = true;

      // Validate teleform_user_id
      if (!request.teleform_user_id || request.teleform_user_id <= 0) {
        errors.push('Teleform user ID is required and must be positive');
        isValid = false;
      }

      // Validate ac_code
      if (!request.ac_code || request.ac_code <= 0) {
        errors.push('AC code is required and must be positive');
        isValid = false;
      }

      // Check if AC code exists in survey master
      let acCodeExists = false;
      if (request.ac_code > 0) {
        acCodeExists = await this.repository.checkAcCodeExists(request.ac_code);
        if (!acCodeExists) {
          errors.push(`AC code ${request.ac_code} does not exist in survey master`);
          isValid = false;
        }
      }

      // Get available data count
      let availableDataCount = 0;
      if (request.ac_code > 0) {
        availableDataCount = await this.repository.getAvailableCallerDataCount(request.ac_code);
        if (availableDataCount === 0) {
          errors.push(`No available data found for AC code ${request.ac_code}`);
          isValid = false;
        }
      }

      // For now, assume telecaller exists (you might want to add user validation)
      const telecallerExists = true;

      const validation: ICatiAssignmentValidation = {
        isValid,
        errors,
        acCodeExists,
        telecallerExists,
        availableDataCount
      };

      logger.info('Assignment request validation completed', { request, validation });

      return validation;
    } catch (error) {
      logger.error('Error validating assignment request:', { request, error });
      throw error;
    }
  }

  /**
   * Assign data to telecaller
   */
  async assignDataToTelecaller(request: ICatiSurveyAssignmentRequest): Promise<ICatiSurveyAssignmentResponse> {
    try {
      logger.info('Starting data assignment to telecaller', { request });

      // Validate the request
      const validation = await this.validateAssignmentRequest(request);
      if (!validation.isValid) {
        logger.error('Assignment validation failed', { 
          request, 
          validation,
          errors: validation.errors 
        });
        throw new ValidationError(`Assignment validation failed: ${validation.errors.join(', ')}`);
      }

      // Check if there's available data
      if (validation.availableDataCount === 0) {
        throw new NotFoundError(`No available data found for AC code ${request.ac_code}`);
      }

      // Determine how many records to assign (minimum of 500 or available count)
      const recordsToAssign = Math.min(500, validation.availableDataCount);

      logger.info('Fetching available caller data for assignment', {
        acCode: request.ac_code,
        recordsToAssign
      });

      // Get available caller data
      const availableData = await this.repository.getAvailableCallerData(
        request.ac_code,
        recordsToAssign
      );

      if (availableData.length === 0) {
        throw new NotFoundError(`No available caller data found for AC code ${request.ac_code}`);
      }

      logger.info('Assigning caller data to telecaller', {
        teleformUserId: request.teleform_user_id,
        acCode: request.ac_code,
        dataCount: availableData.length
      });

      // Assign the data to telecaller
      const assignmentResult = await this.repository.assignCallerDataToTelecaller(
        availableData,
        request.teleform_user_id,
        request.ac_code
      );

      // Prepare response
      const response: ICatiSurveyAssignmentResponse = {
        assigned_count: assignmentResult.assignedCount,
        teleform_user_id: request.teleform_user_id,
        ac_code: request.ac_code,
        assignment_date: new Date(),
        assigned_phones: assignmentResult.assignedPhones,
        message: `Successfully assigned ${assignmentResult.assignedCount} records to telecaller ${request.teleform_user_id} for AC ${request.ac_code}`
      };

      logger.info('Data assignment completed successfully', {
        request,
        response: {
          assigned_count: response.assigned_count,
          teleform_user_id: response.teleform_user_id,
          ac_code: response.ac_code,
          assignment_date: response.assignment_date
        }
      });

      return response;
    } catch (error) {
      logger.error('Error assigning data to telecaller:', { request, error });
      throw error;
    }
  }

  /**
   * Get assignment statistics
   */
  async getAssignmentStatistics(acCode: number, teleformUserId: number): Promise<ICatiAssignmentStats> {
    try {
      logger.info('Getting assignment statistics', { acCode, teleformUserId });

      if (!acCode || acCode <= 0) {
        throw new ValidationError('AC code is required and must be positive');
      }

      if (!teleformUserId || teleformUserId <= 0) {
        throw new ValidationError('Teleform user ID is required and must be positive');
      }

      const stats = await this.repository.getAssignmentStats(acCode, teleformUserId);

      logger.info('Assignment statistics retrieved successfully', { acCode, teleformUserId, stats });

      return stats;
    } catch (error) {
      logger.error('Error getting assignment statistics:', { acCode, teleformUserId, error });
      throw error;
    }
  }

  /**
   * Get telecaller assignment history
   */
  async getTelecallerAssignmentHistory(teleformUserId: number, limit: number = 50): Promise<any[]> {
    try {
      logger.info('Getting telecaller assignment history', { teleformUserId, limit });

      if (!teleformUserId || teleformUserId <= 0) {
        throw new ValidationError('Teleform user ID is required and must be positive');
      }

      if (limit < 1 || limit > 100) {
        throw new ValidationError('Limit must be between 1 and 100');
      }

      const history = await this.repository.getTelecallerAssignmentHistory(teleformUserId, limit);

      logger.info('Telecaller assignment history retrieved successfully', {
        teleformUserId,
        limit,
        count: history.length
      });

      return history;
    } catch (error) {
      logger.error('Error getting telecaller assignment history:', { teleformUserId, limit, error });
      throw error;
    }
  }

  /**
   * Check available data for AC
   */
  async checkAvailableDataForAc(acCode: number): Promise<{ acCode: number; availableCount: number; hasData: boolean }> {
    try {
      logger.info('Checking available data for AC', { acCode });

      if (!acCode || acCode <= 0) {
        throw new ValidationError('AC code is required and must be positive');
      }

      // Check if AC exists
      const acExists = await this.repository.checkAcCodeExists(acCode);
      if (!acExists) {
        throw new NotFoundError(`AC code ${acCode} does not exist`);
      }

      // Get available data count
      const availableCount = await this.repository.getAvailableCallerDataCount(acCode);

      const result = {
        acCode,
        availableCount,
        hasData: availableCount > 0
      };

      logger.info('Available data check completed', result);

      return result;
    } catch (error) {
      logger.error('Error checking available data for AC:', { acCode, error });
      throw error;
    }
  }

  /**
   * Unassign data from telecaller
   */
  async unassignDataFromTelecaller(request: ICatiSurveyUnassignmentRequest): Promise<ICatiSurveyUnassignmentResponse> {
    try {
      logger.info('Starting data unassignment from telecaller', { request });

      // Validate the request
      if (!request.teleform_user_id || request.teleform_user_id <= 0) {
        throw new ValidationError('Valid telecaller user ID is required');
      }

      if (!request.ac_code || request.ac_code <= 0) {
        throw new ValidationError('Valid AC code is required');
      }

      // Perform unassignment
      const result = await this.repository.unassignDataFromTelecaller(request);

      logger.info('Data unassignment completed successfully', {
        teleformUserId: request.teleform_user_id,
        acCode: request.ac_code,
        unassignedCount: result.unassigned_count
      });

      return result;
    } catch (error) {
      logger.error('Error in unassignDataFromTelecaller:', { request, error });
      throw error;
    }
  }

  /**
   * Unassign QC user from survey data
   */
  async unassignQcUserFromSurvey(request: ICatiQcUserUnassignmentRequest): Promise<ICatiQcUserUnassignmentResponse> {
    try {
      logger.info('Starting QC user unassignment process', { request });

      // Validate request
      if (!request.qc_teleform_user_id || !request.ac_code) {
        throw new ValidationError('QC user ID and AC code are required');
      }

      if (request.qc_teleform_user_id <= 0 || request.ac_code <= 0) {
        throw new ValidationError('QC user ID and AC code must be positive numbers');
      }

      // Perform unassignment
      const result = await this.repository.unassignQcUserFromSurvey(request);

      logger.info('QC user unassignment completed successfully', {
        qcTeleformUserId: request.qc_teleform_user_id,
        acCode: request.ac_code,
        unassignedCount: result.unassigned_count
      });

      return result;
    } catch (error) {
      logger.error('Error in unassignQcUserFromSurvey:', { request, error });
      throw error;
    }
  }
}
