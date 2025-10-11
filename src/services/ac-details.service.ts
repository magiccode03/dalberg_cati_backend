import { AcDetailsRepository } from '@/repositories/ac-details.repository';
import {
  IAcDetailsResponse,
  IAcDetailsItem
} from '@/interfaces/ac-details.interfaces';
import { ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';

export class AcDetailsService {
  private acDetailsRepository: AcDetailsRepository;

  constructor() {
    this.acDetailsRepository = new AcDetailsRepository();
  }

  /**
   * Get AC details with QC statistics
   */
  async getAcDetails(qcType: 'audio' | 'gps'): Promise<IAcDetailsResponse> {
    logger.debug('AC Details Service: Getting AC details', { qcType });

    try {
      // Validate QC type
      if (!qcType || !['audio', 'gps'].includes(qcType)) {
        throw new ValidationError('QC type must be either "audio" or "gps"');
      }

      const response = await this.acDetailsRepository.getAcDetails(qcType);

      logger.info('AC Details Service: AC details retrieved successfully', {
        qcType,
        total_acs: response.total_acs
      });

      return response;
    } catch (error) {
      logger.error('AC Details Service: Error getting AC details', { qcType, error });
      throw error;
    }
  }

  /**
   * Get specific AC details by AC code
   */
  async getAcDetailsByCode(acCode: number, qcType: 'audio' | 'gps'): Promise<IAcDetailsItem | null> {
    logger.debug('AC Details Service: Getting AC details by code', { acCode, qcType });

    try {
      // Validate inputs
      if (!acCode || acCode <= 0) {
        throw new ValidationError('Invalid AC code provided');
      }

      if (!qcType || !['audio', 'gps'].includes(qcType)) {
        throw new ValidationError('QC type must be either "audio" or "gps"');
      }

      const acDetails = await this.acDetailsRepository.getAcDetailsByCode(acCode, qcType);

      if (acDetails) {
        logger.info('AC Details Service: AC details retrieved successfully', {
          acCode,
          qcType,
          ac_name: acDetails.ac_name
        });
      } else {
        logger.warn('AC Details Service: AC not found', { acCode, qcType });
      }

      return acDetails;
    } catch (error) {
      logger.error('AC Details Service: Error getting AC details by code', { acCode, qcType, error });
      throw error;
    }
  }
}

