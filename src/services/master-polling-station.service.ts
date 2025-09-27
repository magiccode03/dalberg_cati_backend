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
}
