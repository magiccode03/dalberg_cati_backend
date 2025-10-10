import { CatiDashboardRepository } from '@/repositories/cati-dashboard.repository';
import { ICatiDashboardMetrics } from '@/interfaces/cati-dashboard.interfaces';
import { logger } from '@/utils/logger';

export class CatiDashboardService {
  private repository: CatiDashboardRepository;

  constructor() {
    this.repository = new CatiDashboardRepository();
  }

  /**
   * Get dashboard metrics with filters
   */
  async getTodayMetrics(
    teleformUserId?: number,
    acCode?: number,
    date?: string,
    startDate?: string,
    endDate?: string
  ): Promise<ICatiDashboardMetrics> {
    try {
      logger.info('Getting CATI dashboard metrics', { teleformUserId, acCode, date, startDate, endDate });
      
      const metrics = await this.repository.getTodayMetrics(teleformUserId, acCode, date, startDate, endDate);
      
      logger.info('Dashboard metrics retrieved successfully', {
        total_callers: metrics.total_callers,
        number_of_dials: metrics.number_of_dials
      });

      return metrics;
    } catch (error) {
      logger.error('Error getting dashboard metrics:', { error });
      throw error;
    }
  }
}

