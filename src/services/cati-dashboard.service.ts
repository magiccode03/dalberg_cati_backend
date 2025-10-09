import { CatiDashboardRepository } from '@/repositories/cati-dashboard.repository';
import { ICatiDashboardMetrics } from '@/interfaces/cati-dashboard.interfaces';
import { logger } from '@/utils/logger';

export class CatiDashboardService {
  private repository: CatiDashboardRepository;

  constructor() {
    this.repository = new CatiDashboardRepository();
  }

  /**
   * Get today's dashboard metrics
   */
  async getTodayMetrics(): Promise<ICatiDashboardMetrics> {
    try {
      logger.info('Getting today\'s CATI dashboard metrics');
      
      const metrics = await this.repository.getTodayMetrics();
      
      logger.info('Today\'s dashboard metrics retrieved successfully', {
        total_callers: metrics.total_callers,
        number_of_dials: metrics.number_of_dials
      });

      return metrics;
    } catch (error) {
      logger.error('Error getting today\'s dashboard metrics:', { error });
      throw error;
    }
  }
}

