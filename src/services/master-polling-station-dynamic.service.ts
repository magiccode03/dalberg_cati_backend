/**
 * Master Polling Station Dynamic Service
 * 
 * Business logic layer for Master Polling Station Dynamic operations
 */

import { logger } from '@/utils/logger';
import { 
  IMasterPollingStationDynamic,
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

  async getMasterPollingStationDynamicForUpdate(id: number): Promise<IMasterPollingStationDynamic & { id: number } | null> {
    try {
      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicForUpdate(id);
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicForUpdate service:', { error, id });
      throw error;
    }
  }

  async updateMasterPollingStationDynamic(id: number, updateData: {
    polling_station_name?: string;
    polling_station_name_l2?: string;
    polling_station_location?: string;
    valid_interview_limit?: number;
  }): Promise<boolean> {
    try {
      return await this.masterPollingStationDynamicRepository.updateMasterPollingStationDynamic(id, updateData);
    } catch (error) {
      logger.error('Error in updateMasterPollingStationDynamic service:', { error, id, updateData });
      throw error;
    }
  }

  async getAllMasterPollingStationDynamicRecords(): Promise<IMasterPollingStationDynamic[]> {
    try {
      logger.info('Getting all master polling station dynamic records for download');
      const records = await this.masterPollingStationDynamicRepository.getAllMasterPollingStationDynamicRecords();
      logger.info('Retrieved all master polling station dynamic records', { count: records.length });
      return records;
    } catch (error) {
      logger.error('Error in getAllMasterPollingStationDynamicRecords service:', { error });
      throw error;
    }
  }

  async calculateValidInterview(): Promise<{ affectedRows: number; message: string }> {
    try {
      logger.info('Calculating valid interviews for all polling stations');
      const result = await this.masterPollingStationDynamicRepository.calculateValidInterview();
      logger.info('Valid interview calculation completed', { affectedRows: result.affectedRows });
      return {
        affectedRows: result.affectedRows,
        message: 'Polling Station wise Interview Calculated Successfully!'
      };
    } catch (error) {
      logger.error('Error in calculateValidInterview service:', { error });
      throw error;
    }
  }
}
