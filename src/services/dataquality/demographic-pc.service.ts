import { DemographicPCRepository } from '@/repositories/dataquality/demographic-pc.repository';
import {
  IGenderWiseResponse,
  IAgeWiseResponse,
  ILocalityWiseResponse,
  IReligionWiseResponse,
  ISocialCategoryWiseResponse,
  ICasteWiseResponse
} from '@/interfaces/dataquality/demographic-pc.interfaces';
import { logger } from '@/utils/logger';

export class DemographicPCService {
  private repository: DemographicPCRepository;

  constructor() {
    this.repository = new DemographicPCRepository();
  }

  async getGenderWiseData(): Promise<IGenderWiseResponse> {
    try {
      logger.info('DemographicPCService: Fetching gender wise data');
      
      const pcData = await this.repository.getGenderWiseData();
      
      const total_pcs = pcData.length;
      const total_sample = pcData.reduce((sum, pc) => sum + pc.sample_achieved, 0);

      const response: IGenderWiseResponse = {
        summary: {
          total_pcs,
          total_sample
        },
        pc_data: pcData
      };

      logger.info(`DemographicPCService: Gender wise data fetched successfully - ${total_pcs} PCs, ${total_sample} total samples`);
      return response;
    } catch (error) {
      logger.error('DemographicPCService: Error fetching gender wise data', error);
      throw error;
    }
  }

  async getAgeWiseData(): Promise<IAgeWiseResponse> {
    try {
      logger.info('DemographicPCService: Fetching age wise data');
      
      const pcData = await this.repository.getAgeWiseData();
      
      const total_pcs = pcData.length;
      const total_sample = pcData.reduce((sum, pc) => sum + pc.sample_achieved, 0);

      const response: IAgeWiseResponse = {
        summary: {
          total_pcs,
          total_sample
        },
        pc_data: pcData
      };

      logger.info(`DemographicPCService: Age wise data fetched successfully - ${total_pcs} PCs, ${total_sample} total samples`);
      return response;
    } catch (error) {
      logger.error('DemographicPCService: Error fetching age wise data', error);
      throw error;
    }
  }

  async getLocalityWiseData(): Promise<ILocalityWiseResponse> {
    try {
      logger.info('DemographicPCService: Fetching locality wise data');
      
      const pcData = await this.repository.getLocalityWiseData();
      
      // Calculate overall statistics
      const total_sample = pcData.reduce((sum, pc) => sum + pc.sample_achieved, 0);
      const urban_sample = pcData.reduce((sum, pc) => sum + (pc.urban.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const rural_sample = pcData.reduce((sum, pc) => sum + (pc.rural.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const urban_percentage = total_sample > 0 ? (urban_sample / total_sample) * 100 : 0;
      const rural_percentage = total_sample > 0 ? (rural_sample / total_sample) * 100 : 0;

      const response: ILocalityWiseResponse = {
        summary: {
          total_sample,
          urban_sample: Math.round(urban_sample),
          rural_sample: Math.round(rural_sample),
          urban_percentage: Math.round(urban_percentage * 100) / 100,
          rural_percentage: Math.round(rural_percentage * 100) / 100
        },
        overall: {
          urban: {
            population: 65.2, // Default values as per MD
            sample: Math.round(urban_sample),
            difference: Math.abs(65.2 - urban_percentage)
          },
          rural: {
            population: 34.8, // Default values as per MD
            sample: Math.round(rural_sample),
            difference: Math.abs(34.8 - rural_percentage)
          }
        },
        pc_data: pcData
      };

      logger.info(`DemographicPCService: Locality wise data fetched successfully - ${total_sample} total samples`);
      return response;
    } catch (error) {
      logger.error('DemographicPCService: Error fetching locality wise data', error);
      throw error;
    }
  }

  async getReligionWiseData(): Promise<IReligionWiseResponse> {
    try {
      logger.info('DemographicPCService: Fetching religion wise data');
      
      const pcData = await this.repository.getReligionWiseData();
      
      // Calculate overall statistics
      const total_sample = pcData.reduce((sum, pc) => sum + pc.sample_achieved, 0);
      const hindu_sample = pcData.reduce((sum, pc) => sum + (pc.hindu.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const muslim_sample = pcData.reduce((sum, pc) => sum + (pc.muslim.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const christian_sample = pcData.reduce((sum, pc) => sum + (pc.christian.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const others_sample = pcData.reduce((sum, pc) => sum + (pc.others.sample_percentage || 0) * pc.sample_achieved / 100, 0);

      const response: IReligionWiseResponse = {
        summary: {
          total_sample,
          hindu_sample: Math.round(hindu_sample),
          muslim_sample: Math.round(muslim_sample),
          christian_sample: Math.round(christian_sample),
          others_sample: Math.round(others_sample)
        },
        overall: {
          hindu: {
            population: 75.2, // Default values as per MD
            sample: Math.round(hindu_sample),
            difference: Math.abs(75.2 - (hindu_sample / total_sample * 100))
          },
          muslim: {
            population: 18.5, // Default values as per MD
            sample: Math.round(muslim_sample),
            difference: Math.abs(18.5 - (muslim_sample / total_sample * 100))
          },
          christian: {
            population: 5.8, // Default values as per MD
            sample: Math.round(christian_sample),
            difference: Math.abs(5.8 - (christian_sample / total_sample * 100))
          },
          others: {
            population: 0.5, // Default values as per MD
            sample: Math.round(others_sample),
            difference: Math.abs(0.5 - (others_sample / total_sample * 100))
          }
        },
        pc_data: pcData
      };

      logger.info(`DemographicPCService: Religion wise data fetched successfully - ${total_sample} total samples`);
      return response;
    } catch (error) {
      logger.error('DemographicPCService: Error fetching religion wise data', error);
      throw error;
    }
  }

  async getSocialCategoryWiseData(): Promise<ISocialCategoryWiseResponse> {
    try {
      logger.info('DemographicPCService: Fetching social category wise data');
      
      const pcData = await this.repository.getSocialCategoryWiseData();
      
      // Calculate overall statistics
      const total_sample = pcData.reduce((sum, pc) => sum + pc.sample_achieved, 0);
      const sc_sample = pcData.reduce((sum, pc) => sum + (pc.sc.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const st_sample = pcData.reduce((sum, pc) => sum + (pc.st.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const general_sample = pcData.reduce((sum, pc) => sum + (pc.general.sample_percentage || 0) * pc.sample_achieved / 100, 0);
      const obc_sample = pcData.reduce((sum, pc) => sum + (pc.obc.sample_percentage || 0) * pc.sample_achieved / 100, 0);

      const response: ISocialCategoryWiseResponse = {
        summary: {
          total_sample,
          sc_sample: Math.round(sc_sample),
          st_sample: Math.round(st_sample),
          general_sample: Math.round(general_sample),
          obc_sample: Math.round(obc_sample)
        },
        overall: {
          sc: {
            population: 16.5, // Default values as per MD
            sample: Math.round(sc_sample),
            difference: Math.abs(16.5 - (sc_sample / total_sample * 100))
          },
          st: {
            population: 12.0, // Default values as per MD
            sample: Math.round(st_sample),
            difference: Math.abs(12.0 - (st_sample / total_sample * 100))
          },
          general: {
            population: 48.0, // Default values as per MD
            sample: Math.round(general_sample),
            difference: Math.abs(48.0 - (general_sample / total_sample * 100))
          },
          obc: {
            population: 23.5, // Default values as per MD
            sample: Math.round(obc_sample),
            difference: Math.abs(23.5 - (obc_sample / total_sample * 100))
          }
        },
        pc_data: pcData
      };

      logger.info(`DemographicPCService: Social category wise data fetched successfully - ${total_sample} total samples`);
      return response;
    } catch (error) {
      logger.error('DemographicPCService: Error fetching social category wise data', error);
      throw error;
    }
  }

  async getCasteWiseData(): Promise<ICasteWiseResponse> {
    try {
      logger.info('DemographicPCService: Fetching caste wise data');
      
      const pcData = await this.repository.getCasteWiseData();
      
      const total_pcs = pcData.length;
      const max_castes = Math.max(...pcData.map(pc => pc.castes.length));

      const response: ICasteWiseResponse = {
        summary: {
          total_pcs,
          max_castes
        },
        pc_data: pcData
      };

      logger.info(`DemographicPCService: Caste wise data fetched successfully - ${total_pcs} PCs, max ${max_castes} castes`);
      return response;
    } catch (error) {
      logger.error('DemographicPCService: Error fetching caste wise data', error);
      throw error;
    }
  }
}