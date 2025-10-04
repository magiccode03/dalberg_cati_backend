/**
 * Master Polling Station Dynamic Service
 * 
 * Business logic layer for Master Polling Station Dynamic operations
 */

import { logger } from '@/utils/logger';
import { 
  IMasterPollingStationDynamicSearch, 
  IMasterPollingStationDynamicList,
  IMasterPollingStationDynamicFilters,
  IMasterPollingStationDynamicService,
  IMasterPollingStationDynamicRepository
} from '@/interfaces/master-polling-station-dynamic.interfaces';

export class MasterPollingStationDynamicService implements IMasterPollingStationDynamicService {
  constructor(private masterPollingStationDynamicRepository: IMasterPollingStationDynamicRepository) {}

  async getMasterPollingStationDynamicList(searchParams: IMasterPollingStationDynamicSearch): Promise<IMasterPollingStationDynamicList> {
    try {
      // Set default pagination values
      const params = {
        page: 1,
        limit: 20,
        ...searchParams
      };

      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicList(params);
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicList service:', { error, searchParams });
      throw error;
    }
  }

  async getMasterPollingStationDynamicFilters(): Promise<IMasterPollingStationDynamicFilters> {
    try {
      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicFilters();
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicFilters service:', { error });
      throw error;
    }
  }

  async getMasterPollingStationDynamicSearch(searchParams: { polling_station_no?: string, polling_station_name?: string, ac_code?: number, page: number, limit: number }): Promise<IMasterPollingStationDynamicList> {
    try {
      // Set default pagination values
      const params = {
        page: 1,
        limit: 20,
        ...searchParams
      };

      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicSearch(params);
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicSearch service:', { error, searchParams });
      throw error;
    }
  }
}
