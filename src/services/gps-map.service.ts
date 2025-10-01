/**
 * GPS Map Service
 * Business logic for GPS Map system
 */

import { IGPSSearchService, IGPSSearchRepository, IGPSSearchList, IGPSSearchFilters, IGPSSearch, IPollingStationGPS, IInterviewDetail } from '@/interfaces/gps-map.interfaces';

export class GPSMapService implements IGPSSearchService {
  constructor(private gpsMapRepository: IGPSSearchRepository) {}

  async getGPSMapData(searchParams: IGPSSearch): Promise<IGPSSearchList> {
    return await this.gpsMapRepository.getGPSMapData(searchParams);
  }

  async getGPSSearchFilters(): Promise<IGPSSearchFilters> {
    return await this.gpsMapRepository.getGPSSearchFilters();
  }

  async getPollingStationGPS(ac_code: number, ps_code: number): Promise<IPollingStationGPS | null> {
    return await this.gpsMapRepository.getPollingStationGPS(ac_code, ps_code);
  }

  async getInterviewDetail(server_id: number): Promise<IInterviewDetail | null> {
    return await this.gpsMapRepository.getInterviewDetail(server_id);
  }
}
