/**
 * Findings Service
 * Based on finding_api.md documentation
 * Handles business logic for findings API
 */

import { logger } from '@/utils/logger';
import { FindingsRepository } from '@/repositories/fd/findings.repository';
import {
  IFindingsService,
  FindingsQueryParams,
  ChartDataQueryParams,
  FindingsResponse,
  ChartData,
  FilterOptionsResponse,
  PAGE_TYPES,
  PROGRESS_TYPES,
  WEIGHT_TYPES,
  DEFAULT_CHART_CONFIGS,
  DEFAULT_DEMOGRAPHIC_OPTIONS
} from '@/interfaces/fd/findings.interfaces';

export class FindingsService implements IFindingsService {
  private findingsRepository: FindingsRepository;

  constructor() {
    this.findingsRepository = new FindingsRepository();
  }

  /**
   * Get findings data based on filters
   */
  async getFindings(filters: FindingsQueryParams): Promise<FindingsResponse> {
    try {
      logger.info('Getting findings data with filters:', filters);

      const {
        page_name = 'vote-share-estimates',
        progress_type = '',
        weight_type = 'nonweight',
        page = 1,
        per_page = 15
      } = filters;

      // Validate page_name
      if (!PAGE_TYPES[page_name as keyof typeof PAGE_TYPES]) {
        throw new Error(`Invalid page_name: ${page_name}`);
      }

      // Get total interviews count
      const totalInterviews = 50025; // Temporarily hardcoded for testing

      // Build page info
      const pageInfo = {
        page_name,
        page_title: this.getPageTitle(page_name, progress_type),
        total_interviews: totalInterviews,
        progress_type: progress_type || undefined
      };

      let response: FindingsResponse = {
        page_info: pageInfo
      };

      // Get data based on page_name
      switch (page_name) {
        case 'vote-share-estimates':
          response = await this.getVoteShareEstimates(filters, response);
          break;
        case 'gain-and-losses':
          response = await this.getGainAndLosses(filters, response);
          break;
        case 'second-choice':
          response = await this.getSecondChoice(filters, response);
          break;
        case 'approval-ratings':
          response = await this.getApprovalRatings(filters, response);
          break;
        case 'wisdom-of-crowds':
          response = await this.getWisdomOfCrowds(filters, response);
          break;
        default:
          throw new Error(`Unsupported page_name: ${page_name}`);
      }

      return response;

    } catch (error) {
      logger.error('Error in getFindings:', error);
      throw error;
    }
  }

  /**
   * Get chart data for specific parameters
   */
  async getChartData(params: ChartDataQueryParams): Promise<ChartData> {
    try {
      logger.info('Getting chart data with params:', params);

      return await this.findingsRepository.getChartData(params);

    } catch (error) {
      logger.error('Error in getChartData:', error);
      throw error;
    }
  }

  /**
   * Get filter options
   */
  async getFilterOptions(): Promise<FilterOptionsResponse> {
    try {
      logger.info('Getting filter options');

      return {
        page_types: PAGE_TYPES,
        progress_types: PROGRESS_TYPES,
        weight_types: WEIGHT_TYPES,
        demographic_options: DEFAULT_DEMOGRAPHIC_OPTIONS,
        chart_options: DEFAULT_CHART_CONFIGS
      };

    } catch (error) {
      logger.error('Error in getFilterOptions:', error);
      throw error;
    }
  }

  /**
   * Get total interviews count
   */
  async getTotalInterviews(): Promise<number> {
    try {
      return await this.findingsRepository.getTotalInterviews();
    } catch (error) {
      logger.error('Error in getTotalInterviews:', error);
      throw error;
    }
  }

  /**
   * Get AC data
   */
  async getACData(filters: FindingsQueryParams): Promise<any[]> {
    try {
      return await this.findingsRepository.getACData(filters);
    } catch (error) {
      logger.error('Error in getACData:', error);
      throw error;
    }
  }

  /**
   * Get demographic breakdown
   */
  async getDemographicBreakdown(filters: FindingsQueryParams): Promise<any> {
    try {
      return await this.findingsRepository.getDemographicBreakdown(filters);
    } catch (error) {
      logger.error('Error in getDemographicBreakdown:', error);
      throw error;
    }
  }

  /**
   * Get vote share estimates data
   */
  private async getVoteShareEstimates(filters: FindingsQueryParams, response: FindingsResponse): Promise<FindingsResponse> {
    try {
      const { progress_type, weight_type = 'nonweight' } = filters;

      if (progress_type) {
        // Get AC/PC/District/Zone level data
        const acData = await this.findingsRepository.getACData(filters);
        response.ac_data = acData;

        // Add pagination if needed
        if (acData.length > 0) {
          response.pagination = {
            current_page: filters.page || 1,
            per_page: filters.per_page || 15,
            total_count: acData.length, // This should be the actual total count
            total_pages: Math.ceil(acData.length / (filters.per_page || 15))
          };
        }
      } else {
        // Get state level data with charts and demographic breakdown
        const charts: { [key: string]: ChartData } = {};

        // Get 2025 preference data
        const preference2025 = await this.findingsRepository.getChartData({
          question_id: 'q6',
          chart_id: 'state_level_party',
          weight_type
        });
        charts['2025_preference'] = preference2025;

        // Get 2020 AE data
        const ae2020 = await this.findingsRepository.getChartData({
          question_id: 'q9',
          chart_id: 'party_2020',
          weight_type
        });
        charts['2020_ae'] = ae2020;

        response.charts = charts;

        // Get demographic breakdown
        const demographicBreakdown = await this.findingsRepository.getDemographicBreakdown(filters);
        response.demographic_breakdown = demographicBreakdown;
      }

      return response;

    } catch (error) {
      logger.error('Error in getVoteShareEstimates:', error);
      throw error;
    }
  }

  /**
   * Get gain and losses data
   */
  private async getGainAndLosses(filters: FindingsQueryParams, response: FindingsResponse): Promise<FindingsResponse> {
    try {
      const gainAndLossesData = await this.findingsRepository.getGainAndLossesData(filters);
      
      response.state_level = gainAndLossesData.state_level;
      response.zone_breakdown = gainAndLossesData.zone_breakdown;

      return response;

    } catch (error) {
      logger.error('Error in getGainAndLosses:', error);
      throw error;
    }
  }

  /**
   * Get second choice data
   */
  private async getSecondChoice(filters: FindingsQueryParams, response: FindingsResponse): Promise<FindingsResponse> {
    try {
      const secondChoiceData = await this.findingsRepository.getSecondChoiceData(filters);
      
      response.state_level = secondChoiceData.state_level;
      response.zone_breakdown = secondChoiceData.zone_breakdown;

      return response;

    } catch (error) {
      logger.error('Error in getSecondChoice:', error);
      throw error;
    }
  }

  /**
   * Get approval ratings data
   */
  private async getApprovalRatings(filters: FindingsQueryParams, response: FindingsResponse): Promise<FindingsResponse> {
    try {
      const approvalRatingsData = await this.findingsRepository.getApprovalRatingsData(filters);
      
      response.charts = approvalRatingsData.charts;
      response.mla_satisfaction = approvalRatingsData.mla_satisfaction;

      return response;

    } catch (error) {
      logger.error('Error in getApprovalRatings:', error);
      throw error;
    }
  }

  /**
   * Get wisdom of crowds data
   */
  private async getWisdomOfCrowds(filters: FindingsQueryParams, response: FindingsResponse): Promise<FindingsResponse> {
    try {
      const wisdomOfCrowdsData = await this.findingsRepository.getWisdomOfCrowdsData(filters);
      
      response.charts = wisdomOfCrowdsData.charts;

      return response;

    } catch (error) {
      logger.error('Error in getWisdomOfCrowds:', error);
      throw error;
    }
  }

  /**
   * Get page title based on page_name and progress_type
   */
  private getPageTitle(pageName: string, progressType?: string): string {
    const baseTitle = PAGE_TYPES[pageName as keyof typeof PAGE_TYPES] || pageName;
    
    if (progressType && PROGRESS_TYPES[progressType as keyof typeof PROGRESS_TYPES]) {
      const levelTitle = PROGRESS_TYPES[progressType as keyof typeof PROGRESS_TYPES];
      return `${baseTitle} - ${levelTitle} (%)`;
    }
    
    return baseTitle;
  }

  /**
   * Validate and normalize parameters
   */
  private validateAndNormalizeParams(params: FindingsQueryParams): FindingsQueryParams {
    const normalized = { ...params };

    // Set defaults
    normalized.page_name = normalized.page_name || 'vote-share-estimates';
    normalized.weight_type = normalized.weight_type || 'nonweight';
    normalized.page = normalized.page || 1;
    normalized.per_page = Math.min(normalized.per_page || 15, 1000);

    // Validate page_name
    if (!PAGE_TYPES[normalized.page_name as keyof typeof PAGE_TYPES]) {
      throw new Error(`Invalid page_name: ${normalized.page_name}`);
    }

    // Validate progress_type if provided
    if (normalized.progress_type && !PROGRESS_TYPES[normalized.progress_type as keyof typeof PROGRESS_TYPES]) {
      throw new Error(`Invalid progress_type: ${normalized.progress_type}`);
    }

    // Validate weight_type
    if (!WEIGHT_TYPES[normalized.weight_type as keyof typeof WEIGHT_TYPES]) {
      throw new Error(`Invalid weight_type: ${normalized.weight_type}`);
    }

    return normalized;
  }
}
