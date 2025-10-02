/**
 * Basic Demographics Service
 * Based on basic_demographic.md documentation
 */

import { logger } from '@/utils/logger';
import { BasicDemographicsRepository } from '@/repositories/fd/basic-demographics.repository';
import { 
  IBasicDemographicsFilters,
  IBasicDemographicsResponse,
  IMainDashboardResponse,
  IProgressResponse,
  ICasteResponse,
  IACDemographicsRecord,
  IPCDemographicsRecord,
  IDistrictDemographicsRecord,
  IZoneDemographicsRecord,
  ICasteDemographicsRecord
} from '@/interfaces/fd/basic-demographics.interfaces';

export class BasicDemographicsService {
  private repository: BasicDemographicsRepository;

  constructor() {
    this.repository = new BasicDemographicsRepository();
  }

  /**
   * Process basic demographics request
   */
  async processBasicDemographics(filters: IBasicDemographicsFilters): Promise<IBasicDemographicsResponse> {
    try {
      logger.info('BasicDemographicsService: Processing basic demographics request', { filters });

      // Set default progress_type to 4 (AC level) if not provided
      const progressType = filters.progress_type || 4;

      // Check if this is a main dashboard request (no parameters)
      if (this.isMainDashboardRequest(filters)) {
        return await this.getMainDashboard();
      }

      // Check if this is a caste request
      if (filters.psu_caste_met) {
        return await this.getCasteDemographics(filters);
      }

      // Handle progress type based requests
      switch (progressType) {
        case 1: // PC Level
          return await this.getPCProgress(filters);
        case 2: // District Level
          return await this.getDistrictProgress(filters);
        case 3: // Zone Level
          return await this.getZoneProgress(filters);
        case 4: // AC Level (default)
          return await this.getACProgress(filters);
        default:
          throw new Error(`Invalid progress_type: ${progressType}`);
      }
    } catch (error) {
      logger.error('BasicDemographicsService: Error processing basic demographics request', { error, filters });
      throw error;
    }
  }

  /**
   * Check if this is a main dashboard request
   */
  private isMainDashboardRequest(filters: IBasicDemographicsFilters): boolean {
    return !filters.progress_type && 
           !filters.progress_sub_type && 
           !filters.psu_code && 
           !filters.psu_name &&
           !filters.gender_met &&
           !filters.locality_met &&
           !filters.religion_met &&
           !filters.social_category_met &&
           !filters.age_met &&
           !filters.psu_caste_met;
  }

  /**
   * Get main dashboard data
   */
  private async getMainDashboard(): Promise<IMainDashboardResponse> {
    try {
      logger.info('BasicDemographicsService: Fetching main dashboard data');

      const [demographicCharts, navigationTiles] = await Promise.all([
        this.repository.getMainDashboardCharts(),
        this.repository.getNavigationTiles()
      ]);

      return {
        view_type: 'main_dashboard',
        demographic_charts: demographicCharts,
        navigation_tiles: navigationTiles
      };
    } catch (error) {
      logger.error('BasicDemographicsService: Error fetching main dashboard data', { error });
      throw error;
    }
  }

  /**
   * Get AC progress data
   */
  private async getACProgress(filters: IBasicDemographicsFilters): Promise<IProgressResponse> {
    try {
      logger.info('BasicDemographicsService: Fetching AC progress data', { filters });

      const [acData, selectedRecord] = await Promise.all([
        this.repository.getACDemographics(filters),
        filters.progress_sub_type ? this.repository.getSpecificRecord(4, filters.progress_sub_type) : null
      ]);

      const viewType = this.getViewType('ac', filters);
      const filterDescription = this.getFilterDescription(filters);

      return {
        view_type: viewType,
        progress_type: 4,
        progress_page: 'ac',
        filter_applied: this.getFilterApplied(filters),
        filter_description: filterDescription,
        data_provider: acData,
        sub_model: selectedRecord
      };
    } catch (error) {
      logger.error('BasicDemographicsService: Error fetching AC progress data', { error, filters });
      throw error;
    }
  }

  /**
   * Get PC progress data
   */
  private async getPCProgress(filters: IBasicDemographicsFilters): Promise<IProgressResponse> {
    try {
      logger.info('BasicDemographicsService: Fetching PC progress data', { filters });

      const [pcData, selectedRecord] = await Promise.all([
        this.repository.getPCDemographics(filters),
        filters.progress_sub_type ? this.repository.getSpecificRecord(1, filters.progress_sub_type) : null
      ]);

      const viewType = this.getViewType('pc', filters);
      const filterDescription = this.getFilterDescription(filters);

      return {
        view_type: viewType,
        progress_type: 1,
        progress_page: 'pc',
        filter_applied: this.getFilterApplied(filters),
        filter_description: filterDescription,
        data_provider: pcData,
        sub_model: selectedRecord
      };
    } catch (error) {
      logger.error('BasicDemographicsService: Error fetching PC progress data', { error, filters });
      throw error;
    }
  }

  /**
   * Get District progress data
   */
  private async getDistrictProgress(filters: IBasicDemographicsFilters): Promise<IProgressResponse> {
    try {
      logger.info('BasicDemographicsService: Fetching District progress data', { filters });

      const [districtData, selectedRecord] = await Promise.all([
        this.repository.getDistrictDemographics(filters),
        filters.progress_sub_type ? this.repository.getSpecificRecord(2, filters.progress_sub_type) : null
      ]);

      const viewType = this.getViewType('district', filters);
      const filterDescription = this.getFilterDescription(filters);

      return {
        view_type: viewType,
        progress_type: 2,
        progress_page: 'district',
        filter_applied: this.getFilterApplied(filters),
        filter_description: filterDescription,
        data_provider: districtData,
        sub_model: selectedRecord
      };
    } catch (error) {
      logger.error('BasicDemographicsService: Error fetching District progress data', { error, filters });
      throw error;
    }
  }

  /**
   * Get Zone progress data
   */
  private async getZoneProgress(filters: IBasicDemographicsFilters): Promise<IProgressResponse> {
    try {
      logger.info('BasicDemographicsService: Fetching Zone progress data', { filters });

      const [zoneData, selectedRecord] = await Promise.all([
        this.repository.getZoneDemographics(filters),
        filters.progress_sub_type ? this.repository.getSpecificRecord(3, filters.progress_sub_type) : null
      ]);

      const viewType = this.getViewType('zone', filters);
      const filterDescription = this.getFilterDescription(filters);

      return {
        view_type: viewType,
        progress_type: 3,
        progress_page: 'zone',
        filter_applied: this.getFilterApplied(filters),
        filter_description: filterDescription,
        data_provider: zoneData,
        sub_model: selectedRecord
      };
    } catch (error) {
      logger.error('BasicDemographicsService: Error fetching Zone progress data', { error, filters });
      throw error;
    }
  }

  /**
   * Get caste demographics
   */
  private async getCasteDemographics(filters: IBasicDemographicsFilters): Promise<ICasteResponse> {
    try {
      logger.info('BasicDemographicsService: Fetching caste demographics data', { filters });

      const casteData = await this.repository.getCasteDemographics(filters);

      return {
        view_type: 'caste_progress',
        progress_type: filters.progress_type || 4,
        progress_page: this.getProgressPage(filters.progress_type || 4),
        caste_filter: this.getCasteFilter(filters),
        data_provider: casteData
      };
    } catch (error) {
      logger.error('BasicDemographicsService: Error fetching caste demographics data', { error, filters });
      throw error;
    }
  }

  /**
   * Get view type based on progress type and filters
   */
  private getViewType(progressType: string, filters: IBasicDemographicsFilters): 'pc_progress' | 'district_progress' | 'zone_progress' | 'ac_progress' | 'ac_progress_filtered' | 'pc_progress_filtered' | 'district_progress_filtered' | 'zone_progress_filtered' {
    const hasFilters = this.hasDemographicFilters(filters);
    const suffix = hasFilters ? '_filtered' : '';
    
    switch (progressType) {
      case 'pc':
        return hasFilters ? 'pc_progress_filtered' : 'pc_progress';
      case 'district':
        return hasFilters ? 'district_progress_filtered' : 'district_progress';
      case 'zone':
        return hasFilters ? 'zone_progress_filtered' : 'zone_progress';
      case 'ac':
        return hasFilters ? 'ac_progress_filtered' : 'ac_progress';
      default:
        return hasFilters ? 'ac_progress_filtered' : 'ac_progress';
    }
  }

  /**
   * Check if demographic filters are applied
   */
  private hasDemographicFilters(filters: IBasicDemographicsFilters): boolean {
    return !!(filters.gender_met || 
              filters.locality_met || 
              filters.religion_met || 
              filters.social_category_met || 
              filters.age_met);
  }

  /**
   * Get filter applied string
   */
  private getFilterApplied(filters: IBasicDemographicsFilters): string | undefined {
    const appliedFilters: string[] = [];
    
    if (filters.gender_met) appliedFilters.push(`gender_met=${filters.gender_met}`);
    if (filters.locality_met) appliedFilters.push(`locality_met=${filters.locality_met}`);
    if (filters.religion_met) appliedFilters.push(`religion_met=${filters.religion_met}`);
    if (filters.social_category_met) appliedFilters.push(`social_category_met=${filters.social_category_met}`);
    if (filters.age_met) appliedFilters.push(`age_met=${filters.age_met}`);
    
    return appliedFilters.length > 0 ? appliedFilters.join('&') : undefined;
  }

  /**
   * Get filter description
   */
  private getFilterDescription(filters: IBasicDemographicsFilters): string | undefined {
    const descriptions: string[] = [];
    
    if (filters.gender_met === 1) descriptions.push('Low Female Coverage');
    if (filters.locality_met === 1) descriptions.push('Low Urban Coverage');
    if (filters.religion_met === 1) descriptions.push('Low Muslim Coverage');
    
    if (filters.social_category_met === 1) descriptions.push('Low G+O+E Coverage');
    else if (filters.social_category_met === 2) descriptions.push('Low SC Coverage');
    else if (filters.social_category_met === 3) descriptions.push('Low ST Coverage');
    
    if (filters.age_met === 1) descriptions.push('Low 18-24 years Coverage');
    else if (filters.age_met === 2) descriptions.push('Low 25-34 years Coverage');
    else if (filters.age_met === 3) descriptions.push('Low 35-50 years Coverage');
    else if (filters.age_met === 4) descriptions.push('Low 50+ years Coverage');
    
    return descriptions.length > 0 ? descriptions.join(', ') : undefined;
  }

  /**
   * Get progress page identifier
   */
  private getProgressPage(progressType: number): string {
    switch (progressType) {
      case 1: return 'pc';
      case 2: return 'district';
      case 3: return 'zone';
      case 4: return 'ac';
      default: return 'ac';
    }
  }

  /**
   * Get caste filter string
   */
  private getCasteFilter(filters: IBasicDemographicsFilters): string {
    if (filters.psu_caste_met) {
      return `psu_caste_met=${filters.psu_caste_met}`;
    }
    return '';
  }
}
