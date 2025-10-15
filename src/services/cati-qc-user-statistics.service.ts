import {
  ICatiQcUserStatistics,
  ICatiQcUserStatisticsService
} from '@/interfaces/cati-qc-user-statistics.interfaces';
import { CatiQcUserStatisticsRepository } from '@/repositories/cati-qc-user-statistics.repository';
import { logger } from '@/utils/logger';

export class CatiQcUserStatisticsService implements ICatiQcUserStatisticsService {
  private repository: CatiQcUserStatisticsRepository;

  constructor() {
    this.repository = new CatiQcUserStatisticsRepository();
  }

  /**
   * Get QC user statistics
   */
  async getQcUserStatistics(teleformUserId: number): Promise<ICatiQcUserStatistics> {
    logger.info('Getting CATI QC user statistics', { teleformUserId });

    try {
      // Validate input
      if (!teleformUserId || teleformUserId <= 0) {
        throw new Error('Invalid teleform user ID');
      }

      const statistics = await this.repository.getQcUserStatistics(teleformUserId);

      logger.info('CATI QC user statistics retrieved successfully', { 
        teleformUserId,
        total_assigned: statistics.total_assigned,
        ac_count: statistics.ac_wise_statistics.length
      });

      return statistics;
    } catch (error) {
      logger.error('Error in CATI QC user statistics service', { teleformUserId, error });
      throw error;
    }
  }
}

