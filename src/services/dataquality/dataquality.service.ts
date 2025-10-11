/**
 * Data Quality Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for data quality functionality
 */

import { 
  IDataQualityService,
  IDataQualityResponse
} from '@/interfaces/dataquality/dataquality.interfaces';
import { DataQualityRepository } from '@/repositories/dataquality/dataquality.repository';
import { BaseService } from '../base.service';
import { MessageHelper } from '@/constants/messages';

export class DataQualityService extends BaseService implements IDataQualityService {
  private dataQualityRepository: DataQualityRepository;

  constructor() {
    super();
    this.dataQualityRepository = new DataQualityRepository();
  }

  async getDataQuality(agencyFilter?: { condition: string; params: any[] }): Promise<IDataQualityResponse> {
    try {
      this.logInfo('DataQualityService: Getting data quality information', { agencyFilter: agencyFilter?.condition });
      
      const dataQuality = await this.dataQualityRepository.getDataQuality(agencyFilter);
      
      this.logInfo('DataQualityService: Data quality information retrieved successfully', {
        totalSample: dataQuality.summary.total_sample,
        sampleAchieved: dataQuality.summary.sample_achieved_numbers,
        totalACs: dataQuality.ac_wise_progress.length,
        completedACs: dataQuality.summary.acs_completed,
        inProgressACs: dataQuality.summary.acs_in_progress,
        yetToInitiateACs: dataQuality.summary.acs_yet_to_initiate,
        agencyFilter: agencyFilter?.condition
      });

      return dataQuality;
    } catch (error) {
      this.handleServiceError(error, 'Error getting data quality information:');
    }
  }
}
