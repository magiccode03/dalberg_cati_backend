/**
 * Master Polling Station Service
 * Business logic for Master Polling Station management
 */

import { IMasterPollingStationService, IMasterPollingStationRepository, IMasterPollingStationList, IMasterPollingStation, IMasterPollingStationFilter, IMasterPollingStationSearch } from '@/interfaces/master-polling-station.interfaces';

export class MasterPollingStationService implements IMasterPollingStationService {
  constructor(private masterPollingStationRepository: IMasterPollingStationRepository) {}

  async getMasterPollingStationList(searchParams: IMasterPollingStationSearch): Promise<IMasterPollingStationList> {
    return await this.masterPollingStationRepository.getMasterPollingStationList(searchParams);
  }

  async getMasterPollingStationById(id: number): Promise<IMasterPollingStation | null> {
    return await this.masterPollingStationRepository.getMasterPollingStationById(id);
  }

  async getMasterPollingStationFilters(): Promise<IMasterPollingStationFilter> {
    return await this.masterPollingStationRepository.getMasterPollingStationFilters();
  }

  async getMasterPollingStationByACCode(ac_code: number): Promise<IMasterPollingStation[]> {
    return await this.masterPollingStationRepository.getMasterPollingStationByACCode(ac_code);
  }

  async getMasterPollingStationByName(polling_station_name: string): Promise<IMasterPollingStation[]> {
    return await this.masterPollingStationRepository.getMasterPollingStationByName(polling_station_name);
  }

  async getMasterPollingStationByNo(polling_station_no: string): Promise<IMasterPollingStation[]> {
    return await this.masterPollingStationRepository.getMasterPollingStationByNo(polling_station_no);
  }

  async getMasterPollingStationSearch(searchParams: { ac_code?: number, polling_station_no?: string, polling_station_name?: string, page: number, limit: number }): Promise<IMasterPollingStationList> {
    return await this.masterPollingStationRepository.getMasterPollingStationSearch(searchParams);
  }

  async updateMasterPollingStation(id: number, updateData: any): Promise<boolean> {
    return await this.masterPollingStationRepository.updateMasterPollingStation(id, updateData);
  }
}
