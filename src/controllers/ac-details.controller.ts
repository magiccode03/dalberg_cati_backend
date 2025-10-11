import { Response } from 'express';
import { AcDetailsService } from '@/services/ac-details.service';
import { ResponseHelper } from '@/utils/response';
import { ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';
import {
  IAcDetailsResponse,
  IAcDetailsItem
} from '@/interfaces/ac-details.interfaces';

export class AcDetailsController {
  private acDetailsService: AcDetailsService;

  constructor() {
    this.acDetailsService = new AcDetailsService();
  }

  /**
   * Get AC details with QC statistics
   */
  getAcDetails = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { qc_type } = req.params;

      if (!qc_type || !['audio', 'gps'].includes(qc_type)) {
        return ResponseHelper.badRequest(res, 'QC type must be either "audio" or "gps"');
      }

      logger.info('AC Details Controller: Getting AC details', {
        qc_type,
        userId: req.user?.id
      });

      const response: IAcDetailsResponse = await this.acDetailsService.getAcDetails(qc_type as 'audio' | 'gps');

      logger.info('AC Details Controller: AC details retrieved successfully', {
        qc_type,
        total_acs: response.total_acs,
        userId: req.user?.id
      });

      ResponseHelper.success(res, response.data, `AC details for ${qc_type} QC retrieved successfully`);
    } catch (error) {
      logger.error('AC Details Controller: Error getting AC details', {
        error,
        qc_type: req.params.qc_type,
        userId: req.user?.id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Get specific AC details by AC code
   */
  getAcDetailsByCode = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { qc_type, ac_code } = req.params;
      const parsedAcCode = parseInt(ac_code, 10);

      if (!qc_type || !['audio', 'gps'].includes(qc_type)) {
        return ResponseHelper.badRequest(res, 'QC type must be either "audio" or "gps"');
      }

      if (isNaN(parsedAcCode) || parsedAcCode <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid AC code provided');
      }

      logger.info('AC Details Controller: Getting AC details by code', {
        qc_type,
        ac_code: parsedAcCode,
        userId: req.user?.id
      });

      const acDetails: IAcDetailsItem | null = await this.acDetailsService.getAcDetailsByCode(
        parsedAcCode,
        qc_type as 'audio' | 'gps'
      );

      if (!acDetails) {
        return ResponseHelper.notFound(res, `AC with code ${parsedAcCode} not found`);
      }

      logger.info('AC Details Controller: AC details retrieved successfully', {
        qc_type,
        ac_code: parsedAcCode,
        ac_name: acDetails.ac_name,
        userId: req.user?.id
      });

      ResponseHelper.success(res, acDetails, `AC details for ${qc_type} QC retrieved successfully`);
    } catch (error) {
      logger.error('AC Details Controller: Error getting AC details by code', {
        error,
        qc_type: req.params.qc_type,
        ac_code: req.params.ac_code,
        userId: req.user?.id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };
}

