import { Request, Response } from 'express';
import { CatiAcDetailService } from '@/services/cati-ac-detail.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { AuthenticatedRequest } from '@/types';
import { logger } from '@/utils/logger';
import { ICatiAcDetailFilters, ICatiAcDetailPagination } from '@/interfaces/cati.interfaces';

/**
 * Controller for CATI AC Detail operations
 */
export class CatiAcDetailController {
  private readonly service: CatiAcDetailService;

  constructor() {
    this.service = new CatiAcDetailService();
  }

  /**
   * Get AC detail by AC code
   * GET /api/cati/ac-details/:acCode
   */
  getAcDetailByCode = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { acCode } = req.params;

      logger.info('Getting AC detail by code request', { 
        acCode, 
        userId: req.user?.id 
      });

      if (!acCode) {
        ResponseHelper.badRequest(res, MessageHelper.getError('CATI', 'AC_CODE_REQUIRED'));
        return;
      }

      const acCodeNumber = parseInt(acCode);
      if (isNaN(acCodeNumber)) {
        ResponseHelper.badRequest(res, 'AC code must be a valid number');
        return;
      }

      const acDetail = await this.service.getAcDetailByCode(acCodeNumber);

      if (!acDetail) {
        ResponseHelper.notFound(res, MessageHelper.getError('CATI', 'AC_DETAIL_NOT_FOUND'));
        return;
      }

      ResponseHelper.success(res, acDetail, MessageHelper.getSuccess('CATI', 'AC_DETAIL_RETRIEVED'));
    } catch (error) {
      logger.error('Error in getAcDetailByCode:', { 
        error, 
        acCode: req.params.acCode,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get all AC details with filters and pagination
   * GET /api/cati/ac-details
   */
  getAllAcDetails = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        zone_code_custom,
        zone_name_custom,
        zone_code,
        zone_name,
        district_code,
        district_name,
        pc_code,
        pc_name,
        ac_code,
        ac_name,
        mla_name,
        winner_2014,
        winner_2019_ae,
        agency_id,
        min_electorate,
        max_electorate,
        min_total_data,
        max_total_data,
        min_complete_data,
        max_complete_data,
        min_success_interview,
        max_success_interview,
        page = 1,
        limit = 10,
        sort_by = 'ac_name',
        sort_order = 'ASC'
      } = req.query;

      // Extract group filter from authenticated user
      const groupId = (req as any).user?.group ?? null;

      logger.info('Getting all AC details request', { 
        query: req.query,
        userId: req.user?.id,
        groupId
      });

      // Build filters
      const filters: ICatiAcDetailFilters = {};

      if (zone_code_custom) filters.zone_code_custom = parseInt(zone_code_custom as string);
      if (zone_name_custom) filters.zone_name_custom = zone_name_custom as string;
      if (zone_code) filters.zone_code = parseInt(zone_code as string);
      if (zone_name) filters.zone_name = zone_name as string;
      if (district_code) filters.district_code = parseInt(district_code as string);
      if (district_name) filters.district_name = district_name as string;
      if (pc_code) filters.pc_code = parseInt(pc_code as string);
      if (pc_name) filters.pc_name = pc_name as string;
      if (ac_code) filters.ac_code = parseInt(ac_code as string);
      if (ac_name) filters.ac_name = ac_name as string;
      if (mla_name) filters.mla_name = mla_name as string;
      if (winner_2014) filters.winner_2014 = winner_2014 as string;
      if (winner_2019_ae) filters.winner_2019_ae = winner_2019_ae as string;
      if (agency_id) filters.agency_id = parseInt(agency_id as string);
      if (min_electorate) filters.min_electorate = parseInt(min_electorate as string);
      if (max_electorate) filters.max_electorate = parseInt(max_electorate as string);
      if (min_total_data) filters.min_total_data = parseInt(min_total_data as string);
      if (max_total_data) filters.max_total_data = parseInt(max_total_data as string);
      if (min_complete_data) filters.min_complete_data = parseInt(min_complete_data as string);
      if (max_complete_data) filters.max_complete_data = parseInt(max_complete_data as string);
      if (min_success_interview) filters.min_success_interview = parseInt(min_success_interview as string);
      if (max_success_interview) filters.max_success_interview = parseInt(max_success_interview as string);

      // Check if any filters are applied first
      const hasFilters = Object.keys(filters).length > 0;
      
      // Build pagination with appropriate default limit
      const pagination: ICatiAcDetailPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || (hasFilters ? 10 : 50), // Higher default when no filters
        offset: 0
      };
      
      // Validate pagination with appropriate limits based on filters
      if (pagination.page < 1) pagination.page = 1;
      
      const defaultLimit = hasFilters ? 10 : 50;
      const maxLimit = 1000; // Increased limit to 1000
      
      if (pagination.limit < 1 || pagination.limit > maxLimit) {
        pagination.limit = defaultLimit;
      }

      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.service.getAllAcDetails(
        filters,
        pagination,
        sort_by as string,
        sort_order as 'ASC' | 'DESC',
        groupId
      );

      const response = {
        data: result.data,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: result.total,
          totalPages: result.totalPages
        }
      };

      ResponseHelper.success(res, response, MessageHelper.getSuccess('CATI', 'AC_DETAILS_RETRIEVED'));
    } catch (error) {
      logger.error('Error in getAllAcDetails:', { 
        error, 
        query: req.query,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get AC detail summary statistics
   * GET /api/cati/ac-details/summary
   */
  getAcDetailSummary = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const groupId = (req as any).user?.group ?? null;

      logger.info('Getting AC detail summary request', { 
        userId: req.user?.id,
        groupId
      });

      const summary = await this.service.getAcDetailSummary(groupId);

      ResponseHelper.success(res, summary, MessageHelper.getSuccess('CATI', 'AC_DETAIL_SUMMARY_RETRIEVED'));
    } catch (error) {
      logger.error('Error in getAcDetailSummary:', { 
        error,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Check if AC code exists
   * GET /api/cati/ac-details/check/:acCode
   */
  checkAcCodeExists = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { acCode } = req.params;

      logger.info('Checking AC code existence request', { 
        acCode, 
        userId: req.user?.id 
      });

      if (!acCode) {
        ResponseHelper.badRequest(res, MessageHelper.getError('CATI', 'AC_CODE_REQUIRED'));
        return;
      }

      const acCodeNumber = parseInt(acCode);
      if (isNaN(acCodeNumber)) {
        ResponseHelper.badRequest(res, 'AC code must be a valid number');
        return;
      }

      const exists = await this.service.checkAcCodeExists(acCodeNumber);

      const response = {
        acCode: acCodeNumber,
        exists
      };

      ResponseHelper.success(res, response, MessageHelper.getSuccess('CATI', 'AC_CODE_CHECK_COMPLETED'));
    } catch (error) {
      logger.error('Error in checkAcCodeExists:', { 
        error, 
        acCode: req.params.acCode,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get AC details by district
   * GET /api/cati/ac-details/district/:districtCode
   */
  getAcDetailsByDistrict = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { districtCode } = req.params;
      const groupId = (req as any).user?.group ?? null;

      logger.info('Getting AC details by district request', { 
        districtCode,
        userId: req.user?.id,
        groupId
      });

      if (!districtCode) {
        ResponseHelper.badRequest(res, MessageHelper.getError('CATI', 'DISTRICT_CODE_REQUIRED'));
        return;
      }

      const districtCodeNumber = parseInt(districtCode);
      if (isNaN(districtCodeNumber)) {
        ResponseHelper.badRequest(res, 'District code must be a valid number');
        return;
      }

      const acDetails = await this.service.getAcDetailsByDistrict(districtCodeNumber, groupId);

      ResponseHelper.success(res, acDetails, MessageHelper.getSuccess('CATI', 'AC_DETAILS_BY_DISTRICT_RETRIEVED'));
    } catch (error) {
      logger.error('Error in getAcDetailsByDistrict:', { 
        error, 
        districtCode: req.params.districtCode,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get AC details by zone
   * GET /api/cati/ac-details/zone/:zoneCode
   */
  getAcDetailsByZone = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { zoneCode } = req.params;
      const groupId = (req as any).user?.group ?? null;

      logger.info('Getting AC details by zone request', { 
        zoneCode,
        userId: req.user?.id,
        groupId
      });

      if (!zoneCode) {
        ResponseHelper.badRequest(res, 'Zone code is required');
        return;
      }

      const zoneCodeNumber = parseInt(zoneCode);
      if (isNaN(zoneCodeNumber)) {
        ResponseHelper.badRequest(res, 'Zone code must be a valid number');
        return;
      }

      const acDetails = await this.service.getAcDetailsByZone(zoneCodeNumber, groupId);

      ResponseHelper.success(res, acDetails, 'AC details by zone retrieved successfully');
    } catch (error) {
      logger.error('Error in getAcDetailsByZone:', { 
        error, 
        zoneCode: req.params.zoneCode,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Search AC details
   * GET /api/cati/ac-details/search
   */
  searchAcDetails = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        q: searchTerm,
        zone_code_custom,
        zone_name_custom,
        zone_code,
        zone_name,
        district_code,
        district_name,
        pc_code,
        pc_name,
        ac_code,
        ac_name,
        mla_name,
        winner_2014,
        winner_2019_ae,
        agency_id,
        min_electorate,
        max_electorate,
        min_total_data,
        max_total_data,
        min_complete_data,
        max_complete_data,
        min_success_interview,
        max_success_interview,
        page = 1,
        limit = 10
      } = req.query;

      const groupId = (req as any).user?.group ?? null;

      logger.info('Searching AC details request', { 
        searchTerm,
        query: req.query,
        userId: req.user?.id,
        groupId
      });

      if (!searchTerm) {
        ResponseHelper.badRequest(res, MessageHelper.getError('CATI', 'SEARCH_TERM_REQUIRED'));
        return;
      }

      // Build filters
      const filters: ICatiAcDetailFilters = {};

      if (zone_code_custom) filters.zone_code_custom = parseInt(zone_code_custom as string);
      if (zone_name_custom) filters.zone_name_custom = zone_name_custom as string;
      if (zone_code) filters.zone_code = parseInt(zone_code as string);
      if (zone_name) filters.zone_name = zone_name as string;
      if (district_code) filters.district_code = parseInt(district_code as string);
      if (district_name) filters.district_name = district_name as string;
      if (pc_code) filters.pc_code = parseInt(pc_code as string);
      if (pc_name) filters.pc_name = pc_name as string;
      if (ac_code) filters.ac_code = parseInt(ac_code as string);
      if (ac_name) filters.ac_name = ac_name as string;
      if (mla_name) filters.mla_name = mla_name as string;
      if (winner_2014) filters.winner_2014 = winner_2014 as string;
      if (winner_2019_ae) filters.winner_2019_ae = winner_2019_ae as string;
      if (agency_id) filters.agency_id = parseInt(agency_id as string);
      if (min_electorate) filters.min_electorate = parseInt(min_electorate as string);
      if (max_electorate) filters.max_electorate = parseInt(max_electorate as string);
      if (min_total_data) filters.min_total_data = parseInt(min_total_data as string);
      if (max_total_data) filters.max_total_data = parseInt(max_total_data as string);
      if (min_complete_data) filters.min_complete_data = parseInt(min_complete_data as string);
      if (max_complete_data) filters.max_complete_data = parseInt(max_complete_data as string);
      if (min_success_interview) filters.min_success_interview = parseInt(min_success_interview as string);
      if (max_success_interview) filters.max_success_interview = parseInt(max_success_interview as string);

      // Build pagination
      const pagination: ICatiAcDetailPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
        offset: 0
      };

      // Validate pagination
      if (pagination.page < 1) pagination.page = 1;
      if (pagination.limit < 1 || pagination.limit > 100) pagination.limit = 10;

      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.service.searchAcDetails(
        searchTerm as string,
        filters,
        pagination,
        groupId
      );

      const response = {
        searchTerm,
        data: result.data,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: result.total,
          totalPages: result.totalPages
        }
      };

      ResponseHelper.success(res, response, MessageHelper.getSuccess('CATI', 'AC_DETAILS_SEARCH_COMPLETED'));
    } catch (error) {
      logger.error('Error in searchAcDetails:', { 
        error, 
        query: req.query,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get AC details with interview statistics
   * GET /api/cati/ac-details/interview-stats
   */
  getAcDetailsWithInterviewStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        zone_code_custom,
        zone_name_custom,
        zone_code,
        zone_name,
        district_code,
        district_name,
        pc_code,
        pc_name,
        ac_code,
        ac_name,
        mla_name,
        winner_2014,
        winner_2019_ae,
        agency_id,
        min_electorate,
        max_electorate,
        min_total_data,
        max_total_data,
        min_complete_data,
        max_complete_data,
        min_success_interview,
        max_success_interview,
        page = 1,
        limit = 10
      } = req.query;

      const groupId = (req as any).user?.group ?? null;

      logger.info('Getting AC details with interview stats request', { 
        query: req.query,
        userId: req.user?.id,
        groupId
      });

      // Build filters
      const filters: ICatiAcDetailFilters = {};

      if (zone_code_custom) filters.zone_code_custom = parseInt(zone_code_custom as string);
      if (zone_name_custom) filters.zone_name_custom = zone_name_custom as string;
      if (zone_code) filters.zone_code = parseInt(zone_code as string);
      if (zone_name) filters.zone_name = zone_name as string;
      if (district_code) filters.district_code = parseInt(district_code as string);
      if (district_name) filters.district_name = district_name as string;
      if (pc_code) filters.pc_code = parseInt(pc_code as string);
      if (pc_name) filters.pc_name = pc_name as string;
      if (ac_code) filters.ac_code = parseInt(ac_code as string);
      if (ac_name) filters.ac_name = ac_name as string;
      if (mla_name) filters.mla_name = mla_name as string;
      if (winner_2014) filters.winner_2014 = winner_2014 as string;
      if (winner_2019_ae) filters.winner_2019_ae = winner_2019_ae as string;
      if (agency_id) filters.agency_id = parseInt(agency_id as string);
      if (min_electorate) filters.min_electorate = parseInt(min_electorate as string);
      if (max_electorate) filters.max_electorate = parseInt(max_electorate as string);
      if (min_total_data) filters.min_total_data = parseInt(min_total_data as string);
      if (max_total_data) filters.max_total_data = parseInt(max_total_data as string);
      if (min_complete_data) filters.min_complete_data = parseInt(min_complete_data as string);
      if (max_complete_data) filters.max_complete_data = parseInt(max_complete_data as string);
      if (min_success_interview) filters.min_success_interview = parseInt(min_success_interview as string);
      if (max_success_interview) filters.max_success_interview = parseInt(max_success_interview as string);

      // Build pagination
      const pagination: ICatiAcDetailPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
        offset: 0
      };

      // Validate pagination
      if (pagination.page < 1) pagination.page = 1;
      if (pagination.limit < 1 || pagination.limit > 100) pagination.limit = 10;

      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.service.getAcDetailsWithInterviewStats(filters, pagination, groupId);

      const response = {
        data: result.data,
        interviewStats: result.interviewStats,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: result.total,
          totalPages: result.totalPages
        }
      };

      ResponseHelper.success(res, response, MessageHelper.getSuccess('CATI', 'AC_DETAILS_WITH_VOTER_STATS_RETRIEVED'));
    } catch (error) {
      logger.error('Error in getAcDetailsWithVoterStats:', { 
        error, 
        query: req.query,
        userId: req.user?.id 
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get AC details with data-entry specific statistics
   * GET /api/cati/ac-details/data-entry
   */
  getAcDetailsWithDataEntry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        zone_code_custom,
        zone_name_custom,
        zone_code,
        zone_name,
        district_code,
        district_name,
        pc_code,
        pc_name,
        ac_code,
        ac_name,
        mla_name,
        winner_2014,
        winner_2019_ae,
        agency_id,
        page = 1,
        limit = 10,
        sort_by = 'ac_name',
        sort_order = 'ASC'
      } = req.query;

      const groupId = (req as any).user?.group ?? null;

      logger.info('Getting AC details (data-entry) request', { query: req.query, userId: req.user?.id, groupId });

      const filters: ICatiAcDetailFilters = {};
      if (zone_code_custom) filters.zone_code_custom = parseInt(zone_code_custom as string);
      if (zone_name_custom) filters.zone_name_custom = zone_name_custom as string;
      if (zone_code) filters.zone_code = parseInt(zone_code as string);
      if (zone_name) filters.zone_name = zone_name as string;
      if (district_code) filters.district_code = parseInt(district_code as string);
      if (district_name) filters.district_name = district_name as string;
      if (pc_code) filters.pc_code = parseInt(pc_code as string);
      if (pc_name) filters.pc_name = pc_name as string;
      if (ac_code) filters.ac_code = parseInt(ac_code as string);
      if (ac_name) filters.ac_name = ac_name as string;
      if (mla_name) filters.mla_name = mla_name as string;
      if (winner_2014) filters.winner_2014 = winner_2014 as string;
      if (winner_2019_ae) filters.winner_2019_ae = winner_2019_ae as string;
      if (agency_id) filters.agency_id = parseInt(agency_id as string);

      const pagination: ICatiAcDetailPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
        offset: 0
      };

      if (pagination.page < 1) pagination.page = 1;
      if (pagination.limit < 1 || pagination.limit > 1000) pagination.limit = 10;
      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.service.getAcDetailsWithDataEntry(filters, pagination, sort_by as string, sort_order as 'ASC' | 'DESC', groupId);

      const response = {
        data: result.data,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: result.total,
          totalPages: result.totalPages
        }
      };

      ResponseHelper.success(res, response, 'AC details (data-entry) retrieved successfully');
    } catch (error) {
      logger.error('Error in getAcDetailsWithDataEntry:', { error, query: req.query, userId: req.user?.id });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };
}
