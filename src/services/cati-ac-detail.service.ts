import { CatiAcDetailRepository } from '@/repositories/cati-ac-detail.repository';
import { ICatiAcDetail, ICatiAcDetailFilters, ICatiAcDetailPagination, ICatiAcDetailSummary } from '@/interfaces/cati.interfaces';
import { logger } from '@/utils/logger';

/**
 * Service for CATI AC Detail business logic
 */
export class CatiAcDetailService {
  private readonly repository: CatiAcDetailRepository;

  constructor() {
    this.repository = new CatiAcDetailRepository();
  }

  /**
   * Get AC detail by AC code
   */
  async getAcDetailByCode(acCode: number): Promise<ICatiAcDetail | null> {
    try {
      logger.info('Getting AC detail by code', { acCode });

      if (!acCode || isNaN(acCode)) {
        throw new Error('AC code is required and must be a valid number');
      }

      const acDetail = await this.repository.findByAcCode(acCode);

      if (!acDetail) {
        logger.info('AC detail not found', { acCode });
        return null;
      }

      logger.info('AC detail retrieved successfully', { 
        acCode, 
        acName: acDetail.ac_name,
        districtName: acDetail.district_name,
        electorate: acDetail.electorate
      });

      return acDetail;
    } catch (error) {
      logger.error('Error getting AC detail by code:', { acCode, error });
      throw error;
    }
  }

  /**
   * Get all AC details with filters and pagination
   */
  async getAllAcDetails(
    filters: ICatiAcDetailFilters = {},
    pagination: ICatiAcDetailPagination = { page: 1, limit: 10, offset: 0 },
    sortBy: string = 'ac_name',
    sortOrder: 'ASC' | 'DESC' = 'ASC',
    groupId?: number | null
  ): Promise<{ data: ICatiAcDetail[]; total: number; totalPages: number }> {
    try {
      logger.info('Getting all AC details', { 
        filters, 
        pagination, 
        sortBy, 
        sortOrder 
      });

      // Validate pagination
      if (pagination.page < 1) {
        pagination.page = 1;
      }
      if (pagination.limit < 1 || pagination.limit > 1000) {
        pagination.limit = 10;
      }

      // Calculate offset
      pagination.offset = (pagination.page - 1) * pagination.limit;

      // Validate sort field
      const allowedSortFields = [
        'ac_code', 'ac_name', 'state_name', 'district_name', 'pc_name',
        'total_voters', 'total_polling_stations', 'male_voters', 'female_voters',
        'reserved_category', 'status', 'created_at', 'updated_at'
      ];

      if (!allowedSortFields.includes(sortBy)) {
        sortBy = 'ac_name';
      }

      // Validate sort order
      if (!['ASC', 'DESC'].includes(sortOrder)) {
        sortOrder = 'ASC';
      }

      const result = await this.repository.findAll(filters, pagination, sortBy, sortOrder, groupId);
      const totalPages = Math.ceil(result.total / pagination.limit);

      logger.info('AC details retrieved successfully', {
        total: result.total,
        returned: result.data.length,
        page: pagination.page,
        totalPages
      });

      return {
        data: result.data,
        total: result.total,
        totalPages
      };
    } catch (error) {
      logger.error('Error getting all AC details:', { filters, pagination, error });
      throw error;
    }
  }

  /**
   * Get AC detail summary statistics
   */
  async getAcDetailSummary(groupId?: number | null): Promise<ICatiAcDetailSummary> {
    try {
      logger.info('Getting AC detail summary');

      const summary = await this.repository.getSummary(groupId);

      logger.info('AC detail summary retrieved successfully', {
        totalAc: summary.total_ac,
        totalElectorate: summary.total_electorate,
        totalData: summary.total_data,
        totalCompleteData: summary.total_complete_data,
        totalSuccessInterview: summary.total_success_interview,
        winners2014Count: Object.keys(summary.ac_by_winner_2014).length,
        winners2019Count: Object.keys(summary.ac_by_winner_2019_ae).length,
        agenciesCount: Object.keys(summary.ac_by_agency).length
      });

      return summary;
    } catch (error) {
      logger.error('Error getting AC detail summary:', { error });
      throw error;
    }
  }

  /**
   * Check if AC code exists
   */
  async checkAcCodeExists(acCode: number): Promise<boolean> {
    try {
      logger.info('Checking AC code existence', { acCode });

      if (!acCode || isNaN(acCode)) {
        return false;
      }

      const exists = await this.repository.existsByAcCode(acCode);

      logger.info('AC code existence check completed', { acCode, exists });

      return exists;
    } catch (error) {
      logger.error('Error checking AC code existence:', { acCode, error });
      throw error;
    }
  }

  /**
   * Get AC details by district
   */
  async getAcDetailsByDistrict(districtCode: number, groupId?: number | null): Promise<ICatiAcDetail[]> {
    try {
      logger.info('Getting AC details by district', { districtCode });

      if (!districtCode || isNaN(districtCode)) {
        throw new Error('District code is required and must be a valid number');
      }

      const acDetails = await this.repository.findByDistrict(districtCode, groupId);

      logger.info('AC details by district retrieved successfully', {
        districtCode,
        count: acDetails.length
      });

      return acDetails;
    } catch (error) {
      logger.error('Error getting AC details by district:', { districtCode, error });
      throw error;
    }
  }

  /**
   * Get AC details by zone
   */
  async getAcDetailsByZone(zoneCode: number, groupId?: number | null): Promise<ICatiAcDetail[]> {
    try {
      logger.info('Getting AC details by zone', { zoneCode });

      if (!zoneCode || isNaN(zoneCode)) {
        throw new Error('Zone code is required and must be a valid number');
      }

      const acDetails = await this.repository.findByZone(zoneCode, groupId);

      logger.info('AC details by zone retrieved successfully', {
        zoneCode,
        count: acDetails.length
      });

      return acDetails;
    } catch (error) {
      logger.error('Error getting AC details by zone:', { zoneCode, error });
      throw error;
    }
  }

  /**
   * Search AC details with advanced filters
   */
  async searchAcDetails(
    searchTerm: string,
    filters: ICatiAcDetailFilters = {},
    pagination: ICatiAcDetailPagination = { page: 1, limit: 10, offset: 0 },
    groupId?: number | null
  ): Promise<{ data: ICatiAcDetail[]; total: number; totalPages: number }> {
    try {
      logger.info('Searching AC details', { searchTerm, filters, pagination });

      if (!searchTerm || searchTerm.trim() === '') {
        // If no search term, return regular filtered results
        return this.getAllAcDetails(filters, pagination, 'ac_name', 'ASC', groupId);
      }

      // Add search term to filters (search in AC name, district name, MLA name)
      const searchFilters = {
        ...filters,
        ac_name: searchTerm.trim()
      };

      const result = await this.getAllAcDetails(searchFilters, pagination, 'ac_name', 'ASC', groupId);

      logger.info('AC details search completed', {
        searchTerm,
        total: result.total,
        returned: result.data.length
      });

      return result;
    } catch (error) {
      logger.error('Error searching AC details:', { searchTerm, filters, error });
      throw error;
    }
  }

  /**
   * Get AC details with interview statistics
   */
  async getAcDetailsWithInterviewStats(
    filters: ICatiAcDetailFilters = {},
    pagination: ICatiAcDetailPagination = { page: 1, limit: 10, offset: 0 },
    groupId?: number | null
  ): Promise<{ data: ICatiAcDetail[]; total: number; totalPages: number; interviewStats: any }> {
    try {
      logger.info('Getting AC details with interview statistics', { filters, pagination });

      const result = await this.getAllAcDetails(filters, pagination, 'success_interview', 'DESC', groupId);

      // Calculate interview statistics
      const interviewStats = {
        totalElectorate: result.data.reduce((sum, ac) => sum + (ac.electorate || 0), 0),
        totalData: result.data.reduce((sum, ac) => sum + (ac.total_data || 0), 0),
        totalCompleteData: result.data.reduce((sum, ac) => sum + (ac.complete_data || 0), 0),
        totalSuccessInterview: result.data.reduce((sum, ac) => sum + (ac.success_interview || 0), 0),
        totalRejectCall: result.data.reduce((sum, ac) => sum + (ac.reject_call || 0), 0),
        totalIncompleteCall: result.data.reduce((sum, ac) => sum + (ac.incomplete_call || 0), 0),
        averageElectoratePerAC: result.data.length > 0 ? Math.round(result.data.reduce((sum, ac) => sum + (ac.electorate || 0), 0) / result.data.length) : 0,
        averageSuccessInterviewPerAC: result.data.length > 0 ? Math.round(result.data.reduce((sum, ac) => sum + (ac.success_interview || 0), 0) / result.data.length) : 0,
        maxElectorate: result.data.length > 0 ? Math.max(...result.data.map(ac => ac.electorate || 0)) : 0,
        minElectorate: result.data.length > 0 ? Math.min(...result.data.map(ac => ac.electorate || 0)) : 0,
        maxSuccessInterview: result.data.length > 0 ? Math.max(...result.data.map(ac => ac.success_interview || 0)) : 0,
        minSuccessInterview: result.data.length > 0 ? Math.min(...result.data.map(ac => ac.success_interview || 0)) : 0
      };

      logger.info('AC details with interview statistics retrieved successfully', {
        total: result.total,
        returned: result.data.length,
        interviewStats
      });

      return {
        ...result,
        interviewStats
      };
    } catch (error) {
      logger.error('Error getting AC details with interview statistics:', { filters, pagination, error });
      throw error;
    }
  }

  /**
   * Get AC details with data-entry-specific statistics
   * GET /api/cati/ac-details/data-entry
   */
  async getAcDetailsWithDataEntry(
    filters: ICatiAcDetailFilters = {},
    pagination: ICatiAcDetailPagination = { page: 1, limit: 10, offset: 0 },
    sortBy: string = 'ac_name',
    sortOrder: 'ASC' | 'DESC' = 'ASC',
    groupId?: number | null
  ): Promise<{ data: ICatiAcDetail[]; total: number; totalPages: number }> {
    try {
      logger.info('Getting AC details with data-entry stats', { filters, pagination });

      // Validate pagination
      if (pagination.page < 1) pagination.page = 1;
      if (pagination.limit < 1 || pagination.limit > 1000) pagination.limit = 10;

      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.repository.findAllWithDataEntry(filters, pagination, sortBy, sortOrder, groupId);
      const totalPages = Math.ceil(result.total / pagination.limit);

      logger.info('AC details (data-entry) retrieved successfully', {
        total: result.total,
        returned: result.data.length,
        page: pagination.page,
        totalPages
      });

      return {
        data: result.data,
        total: result.total,
        totalPages
      };
    } catch (error) {
      logger.error('Error getting AC details with data-entry stats:', { filters, pagination, error });
      throw error;
    }
  }
}
