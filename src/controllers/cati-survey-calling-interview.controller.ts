import { Request, Response, NextFunction } from 'express';
import { CatiSurveyCallingInterviewService } from '@/services/cati-survey-calling-interview.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { AuthenticatedRequest } from '@/types';
import { logger } from '@/utils/logger';
import { ICatiSurveyCallingInterviewFilters, ICatiSurveyCallingInterviewPagination } from '@/interfaces/cati-survey-calling-interview.interfaces';
import {
  CatiSurveyCallingInterviewQueryDto,
  CatiSurveyCallingInterviewByTeleformUserDto,
  CatiSurveyCallingInterviewByStatusDto,
  CatiSurveyCallingInterviewByAcCodeDto,
  CatiSurveyCallingInterviewSearchDto,
  CatiSurveyCallingInterviewSummaryDto,
} from '@/dto/cati-survey-calling-interview.dto';

export class CatiSurveyCallingInterviewController {
  private service: CatiSurveyCallingInterviewService;

  constructor() {
    this.service = new CatiSurveyCallingInterviewService();
  }

  /**
   * Get all interviews with filters and pagination
   * GET /api/cati/interviews
   */
  getAllInterviews = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        teleform_user_id,
        status,
        agency_id,
        supervisor_id,
        ac_code,
        ac_name,
        district_name,
        zone_name,
        phone,
        name,
        min_call_attempt,
        max_call_attempt,
        call_received,
        qc,
        qc_status,
        generate_date_from,
        generate_date_to,
        call_date_from,
        call_date_to,
        survey_complete_date_from,
        survey_complete_date_to,
        invalid_phone,
        reject_reason,
        recomplete,
        page = 1,
        limit = 10,
        sort_by = 'id',
        sort_order = 'ASC'
      } = req.query;

      logger.info('Getting all interviews request', {
        query: req.query,
        userId: req.user?.id
      });

      // Build filters
      const filters: ICatiSurveyCallingInterviewFilters = {};

      if (teleform_user_id) filters.teleform_user_id = parseInt(teleform_user_id as string);
      if (status !== undefined) filters.status = parseInt(status as string);
      if (agency_id) filters.agency_id = parseInt(agency_id as string);
      if (supervisor_id) filters.supervisor_id = parseInt(supervisor_id as string);
      if (ac_code) filters.ac_code = parseInt(ac_code as string);
      if (ac_name) filters.ac_name = ac_name as string;
      if (district_name) filters.district_name = district_name as string;
      if (zone_name) filters.zone_name = zone_name as string;
      if (phone) filters.phone = phone as string;
      if (name) filters.name = name as string;
      if (min_call_attempt) filters.min_call_attempt = parseInt(min_call_attempt as string);
      if (max_call_attempt) filters.max_call_attempt = parseInt(max_call_attempt as string);
      if (call_received !== undefined) filters.call_received = parseInt(call_received as string);
      if (qc !== undefined) filters.qc = parseInt(qc as string);
      if (qc_status !== undefined) filters.qc_status = parseInt(qc_status as string);
      if (generate_date_from) filters.generate_date_from = new Date(generate_date_from as string);
      if (generate_date_to) filters.generate_date_to = new Date(generate_date_to as string);
      if (call_date_from) filters.call_date_from = new Date(call_date_from as string);
      if (call_date_to) filters.call_date_to = new Date(call_date_to as string);
      if (survey_complete_date_from) filters.survey_complete_date_from = new Date(survey_complete_date_from as string);
      if (survey_complete_date_to) filters.survey_complete_date_to = new Date(survey_complete_date_to as string);
      if (invalid_phone !== undefined) filters.invalid_phone = parseInt(invalid_phone as string);
      if (reject_reason !== undefined) filters.reject_reason = parseInt(reject_reason as string);
      if (recomplete !== undefined) filters.recomplete = parseInt(recomplete as string);

      // Check if any filters are applied first
      const hasFilters = Object.keys(filters).length > 0;
      
      // Build pagination with appropriate default limit
      const pagination: ICatiSurveyCallingInterviewPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || (hasFilters ? 10 : 50), // Higher default when no filters
        offset: 0
      };

      // Validate pagination with appropriate limits based on filters
      if (pagination.page < 1) pagination.page = 1;
      
      const defaultLimit = hasFilters ? 10 : 50;
      const maxLimit = hasFilters ? 100 : 500; // Allow higher limit when no filters
      
      if (pagination.limit < 1 || pagination.limit > maxLimit) {
        pagination.limit = defaultLimit;
      }

      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.service.getAllInterviews(
        filters,
        pagination,
        sort_by as string,
        sort_order as 'ASC' | 'DESC'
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
      logger.error('Error in getAllInterviews:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get interviews by teleform user ID and status
   * GET /api/cati/interviews/teleform-user/:teleformUserId
   */
  getInterviewsByTeleformUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { teleformUserId } = req.params;
      const { status = 0, page = 1, limit = 10 } = req.query;

      logger.info('Getting interviews by teleform user request', {
        teleformUserId,
        status,
        userId: req.user?.id
      });

      if (!teleformUserId) {
        ResponseHelper.badRequest(res, 'Teleform user ID is required');
        return;
      }

      const teleformUserIdNumber = parseInt(teleformUserId);
      if (isNaN(teleformUserIdNumber)) {
        ResponseHelper.badRequest(res, 'Teleform user ID must be a valid number');
        return;
      }

      const statusNumber = parseInt(status as string) || 0;

      const pagination: ICatiSurveyCallingInterviewPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
        offset: 0
      };

      // Validate pagination
      if (pagination.page < 1) pagination.page = 1;
      if (pagination.limit < 1 || pagination.limit > 100) pagination.limit = 10;
      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.service.getInterviewsByTeleformUser(
        teleformUserIdNumber,
        statusNumber,
        pagination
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

      ResponseHelper.success(res, response, 'Interviews retrieved successfully');
    } catch (error) {
      logger.error('Error in getInterviewsByTeleformUser:', {
        error,
        teleformUserId: req.params.teleformUserId,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get interview by ID
   * GET /api/cati/interviews/:id
   */
  getInterviewById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      logger.info('Getting interview by ID request', {
        id,
        userId: req.user?.id
      });

      if (!id) {
        ResponseHelper.badRequest(res, 'Interview ID is required');
        return;
      }

      const idNumber = parseInt(id);
      if (isNaN(idNumber)) {
        ResponseHelper.badRequest(res, 'Interview ID must be a valid number');
        return;
      }

      const interview = await this.service.getInterviewById(idNumber);

      if (!interview) {
        ResponseHelper.notFound(res, 'Interview not found');
        return;
      }

      ResponseHelper.success(res, interview, 'Interview retrieved successfully');
    } catch (error) {
      logger.error('Error in getInterviewById:', {
        error,
        id: req.params.id,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get interview summary
   * GET /api/cati/interviews/summary
   */
  getInterviewSummary = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const filters: ICatiSurveyCallingInterviewFilters = req.query;

      logger.info('Getting interview summary request', {
        query: req.query,
        userId: req.user?.id
      });

      const summary = await this.service.getInterviewSummary(filters);
      ResponseHelper.success(res, summary, 'Interview summary retrieved successfully');
    } catch (error) {
      logger.error('Error in getInterviewSummary:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Search interviews
   * GET /api/cati/interviews/search
   */
  searchInterviews = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        q: searchTerm,
        teleform_user_id,
        status,
        agency_id,
        supervisor_id,
        ac_code,
        ac_name,
        district_name,
        zone_name,
        phone,
        name,
        min_call_attempt,
        max_call_attempt,
        call_received,
        qc,
        qc_status,
        generate_date_from,
        generate_date_to,
        call_date_from,
        call_date_to,
        survey_complete_date_from,
        survey_complete_date_to,
        invalid_phone,
        reject_reason,
        recomplete,
        page = 1,
        limit = 10
      } = req.query;

      logger.info('Searching interviews request', {
        searchTerm,
        query: req.query,
        userId: req.user?.id
      });

      if (!searchTerm) {
        ResponseHelper.badRequest(res, MessageHelper.getError('CATI', 'SEARCH_TERM_REQUIRED'));
        return;
      }

      // Build filters
      const filters: ICatiSurveyCallingInterviewFilters = {};

      if (teleform_user_id) filters.teleform_user_id = parseInt(teleform_user_id as string);
      if (status !== undefined) filters.status = parseInt(status as string);
      if (agency_id) filters.agency_id = parseInt(agency_id as string);
      if (supervisor_id) filters.supervisor_id = parseInt(supervisor_id as string);
      if (ac_code) filters.ac_code = parseInt(ac_code as string);
      if (ac_name) filters.ac_name = ac_name as string;
      if (district_name) filters.district_name = district_name as string;
      if (zone_name) filters.zone_name = zone_name as string;
      if (phone) filters.phone = phone as string;
      if (name) filters.name = name as string;
      if (min_call_attempt) filters.min_call_attempt = parseInt(min_call_attempt as string);
      if (max_call_attempt) filters.max_call_attempt = parseInt(max_call_attempt as string);
      if (call_received !== undefined) filters.call_received = parseInt(call_received as string);
      if (qc !== undefined) filters.qc = parseInt(qc as string);
      if (qc_status !== undefined) filters.qc_status = parseInt(qc_status as string);
      if (generate_date_from) filters.generate_date_from = new Date(generate_date_from as string);
      if (generate_date_to) filters.generate_date_to = new Date(generate_date_to as string);
      if (call_date_from) filters.call_date_from = new Date(call_date_from as string);
      if (call_date_to) filters.call_date_to = new Date(call_date_to as string);
      if (survey_complete_date_from) filters.survey_complete_date_from = new Date(survey_complete_date_from as string);
      if (survey_complete_date_to) filters.survey_complete_date_to = new Date(survey_complete_date_to as string);
      if (invalid_phone !== undefined) filters.invalid_phone = parseInt(invalid_phone as string);
      if (reject_reason !== undefined) filters.reject_reason = parseInt(reject_reason as string);
      if (recomplete !== undefined) filters.recomplete = parseInt(recomplete as string);

      // Build pagination
      const pagination: ICatiSurveyCallingInterviewPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
        offset: 0
      };

      // Validate pagination
      if (pagination.page < 1) pagination.page = 1;
      if (pagination.limit < 1 || pagination.limit > 100) pagination.limit = 10;
      pagination.offset = (pagination.page - 1) * pagination.limit;

      const { data, total, totalPages } = await this.service.searchInterviews(
        searchTerm as string,
        filters,
        pagination
      );

      const response = {
        data,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total,
          totalPages,
        }
      };

      ResponseHelper.success(res, response, 'Interview search completed successfully');
    } catch (error) {
      logger.error('Error in searchInterviews:', {
        error,
        searchTerm: req.query.q,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get interviews with call statistics
   * GET /api/cati/interviews/call-stats
   */
  getInterviewsWithCallStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        teleform_user_id,
        status,
        agency_id,
        supervisor_id,
        ac_code,
        ac_name,
        district_name,
        zone_name,
        phone,
        name,
        min_call_attempt,
        max_call_attempt,
        call_received,
        qc,
        qc_status,
        generate_date_from,
        generate_date_to,
        call_date_from,
        call_date_to,
        survey_complete_date_from,
        survey_complete_date_to,
        invalid_phone,
        reject_reason,
        recomplete,
        page = 1,
        limit = 10
      } = req.query;

      logger.info('Getting interviews with call stats request', {
        query: req.query,
        userId: req.user?.id
      });

      // Build filters
      const filters: ICatiSurveyCallingInterviewFilters = {};

      if (teleform_user_id) filters.teleform_user_id = parseInt(teleform_user_id as string);
      if (status !== undefined) filters.status = parseInt(status as string);
      if (agency_id) filters.agency_id = parseInt(agency_id as string);
      if (supervisor_id) filters.supervisor_id = parseInt(supervisor_id as string);
      if (ac_code) filters.ac_code = parseInt(ac_code as string);
      if (ac_name) filters.ac_name = ac_name as string;
      if (district_name) filters.district_name = district_name as string;
      if (zone_name) filters.zone_name = zone_name as string;
      if (phone) filters.phone = phone as string;
      if (name) filters.name = name as string;
      if (min_call_attempt) filters.min_call_attempt = parseInt(min_call_attempt as string);
      if (max_call_attempt) filters.max_call_attempt = parseInt(max_call_attempt as string);
      if (call_received !== undefined) filters.call_received = parseInt(call_received as string);
      if (qc !== undefined) filters.qc = parseInt(qc as string);
      if (qc_status !== undefined) filters.qc_status = parseInt(qc_status as string);
      if (generate_date_from) filters.generate_date_from = new Date(generate_date_from as string);
      if (generate_date_to) filters.generate_date_to = new Date(generate_date_to as string);
      if (call_date_from) filters.call_date_from = new Date(call_date_from as string);
      if (call_date_to) filters.call_date_to = new Date(call_date_to as string);
      if (survey_complete_date_from) filters.survey_complete_date_from = new Date(survey_complete_date_from as string);
      if (survey_complete_date_to) filters.survey_complete_date_to = new Date(survey_complete_date_to as string);
      if (invalid_phone !== undefined) filters.invalid_phone = parseInt(invalid_phone as string);
      if (reject_reason !== undefined) filters.reject_reason = parseInt(reject_reason as string);
      if (recomplete !== undefined) filters.recomplete = parseInt(recomplete as string);

      // Build pagination
      const pagination: ICatiSurveyCallingInterviewPagination = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
        offset: 0
      };

      // Validate pagination
      if (pagination.page < 1) pagination.page = 1;
      if (pagination.limit < 1 || pagination.limit > 100) pagination.limit = 10;
      pagination.offset = (pagination.page - 1) * pagination.limit;

      const result = await this.service.getInterviewsWithCallStats(filters, pagination);

      const response = {
        data: result.data,
        callStats: result.callStats,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: result.total,
          totalPages: result.totalPages
        }
      };

      ResponseHelper.success(res, response, 'Interviews with call statistics retrieved successfully');
    } catch (error) {
      logger.error('Error in getInterviewsWithCallStats:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));                                                                      
    }
  };

  /**
   * PUT /api/cati/interviews/:id
   * Update interview by ID
   */
  public updateInterview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const interviewId = parseInt(id, 10);

      if (isNaN(interviewId) || interviewId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid interview ID');
      }

      // Extract exact parameter from query (defaults to 0)
      const exact = req.query.exact ? parseInt(req.query.exact as string, 10) : 0;
      const allowNull = exact === 1;

      logger.info('Updating CATI survey calling interview', {
        interviewId,
        userId: req.user?.id,
        updates: Object.keys(req.body),
        allowNull
      });

      const updatedInterview = await this.service.updateInterview(
        interviewId,
        req.body,
        req.user?.id,
        allowNull
      );

      if (!updatedInterview) {
        return ResponseHelper.notFound(res, `Interview with ID ${interviewId} not found`);
      }

      ResponseHelper.success(res, updatedInterview, 'Interview updated successfully');
    } catch (error) {
      logger.error('Error in updateInterview:', {
        error,
        interviewId: req.params.id,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * PUT /api/cati/interviews/:id/data-entry-teleform
   * Update data entry teleform fields for interview by ID
   */
  public updateDataEntryTeleform = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const interviewId = parseInt(id, 10);

      if (isNaN(interviewId) || interviewId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid interview ID');
      }

      // Restore null values from rawBody that were converted to undefined by DTO transformer
      const rawBody = (req as any).rawBody || {};
      const updateData = { ...req.body };
      
      // For each key in rawBody that has null value, restore it in updateData
      Object.keys(rawBody).forEach(key => {
        if (rawBody[key] === null && updateData[key] === undefined) {
          updateData[key] = null;
        }
      });

      logger.info('Updating data entry teleform for CATI survey calling interview', {
        interviewId,
        userId: req.user?.id,
        updates: Object.keys(updateData)
      });

      const updatedInterview = await this.service.updateDataEntryTeleform(
        interviewId,
        updateData,
        req.user?.id
      );

      if (!updatedInterview) {
        return ResponseHelper.notFound(res, `Interview with ID ${interviewId} not found`);
      }

      ResponseHelper.success(res, updatedInterview, 'Data entry teleform updated successfully');
    } catch (error: any) {
      const errorDetails = {
        message: error?.message || 'Unknown error',
        code: error?.code,
        errno: error?.errno,
        sqlState: error?.sqlState,
        sqlMessage: error?.sqlMessage,
        stack: error?.stack,
        interviewId: req.params.id,
        userId: req.user?.id,
        bodyKeys: Object.keys(req.body || {})
      };
      
      logger.error('Error in updateDataEntryTeleform:', errorDetails);
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * PUT /api/cati/interviews/:id/comprehensive
   * Comprehensive update interview by ID - supports ALL fields from schema
   */
  public comprehensiveUpdateInterview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const interviewId = parseInt(id, 10);

      if (isNaN(interviewId) || interviewId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid interview ID');
      }

      logger.info('Comprehensive update for CATI survey calling interview', {
        interviewId,
        userId: req.user?.id,
        updates: Object.keys(req.body)
      });

      const updatedInterview = await this.service.comprehensiveUpdateInterview(
        interviewId,
        req.body,
        req.user?.id
      );

      if (!updatedInterview) {
        return ResponseHelper.notFound(res, `Interview with ID ${interviewId} not found`);
      }

      // Return success response with form logging indication
      ResponseHelper.success(res, {
        ...updatedInterview,
        form_logged: true // Indicate that form data was logged
      }, 'Interview comprehensive update completed successfully');
    } catch (error) {
      logger.error('Error in comprehensive update interview:', {
        error,
        interviewId: req.params.id,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * POST /api/cati/interviews/:id/qc-log/comprehensive
   * Comprehensive QC log interview by ID - saves QC form data to cati_survey_qc_log table
   */
  public qclogcomprehensive = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const interviewId = parseInt(id, 10);

      if (isNaN(interviewId) || interviewId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid interview ID');
      }

      const { qc_teleform_user_id, save_type, qc_data } = req.body;

      if (!qc_teleform_user_id) {
        return ResponseHelper.badRequest(res, 'qc_teleform_user_id is required');
      }

      if (!save_type || (save_type !== 1 && save_type !== 2)) {
        return ResponseHelper.badRequest(res, 'save_type must be 1 (onChange/onClick auto-save) or 2 (Submit button click)');
      }

      if (!qc_data) {
        return ResponseHelper.badRequest(res, 'qc_data is required');
      }

      logger.info('Comprehensive QC log for CATI survey calling interview', {
        interviewId,
        qcTeleformUserId: qc_teleform_user_id,
        saveType: save_type,
        userId: req.user?.id
      });

      const qcLog = await this.service.qclogcomprehensive(
        interviewId,
        qc_data,
        qc_teleform_user_id,
        save_type
      );

      ResponseHelper.success(res, {
        ...qcLog,
        qc_logged: true
      }, 'QC log saved successfully');
    } catch (error: any) {
      logger.error('Error in comprehensive QC log interview:', {
        error,
        interviewId: req.params.id,
        userId: req.user?.id
      });

      if (error.message?.includes('not found')) {
        return ResponseHelper.notFound(res, error.message);
      }

      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * GET /api/cati/interviews/teleform-user/:teleformUserId/statistics
   * Get statistics for a specific teleform user
   */
  public getTeleformUserStatistics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { teleformUserId } = req.params;
      const parsedTeleformUserId = parseInt(teleformUserId, 10);

      if (isNaN(parsedTeleformUserId) || parsedTeleformUserId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid teleform user ID');
      }

      logger.info('Getting teleform user statistics', {
        teleformUserId: parsedTeleformUserId,
        userId: req.user?.id
      });

      const statistics = await this.service.getTeleformUserStatistics(parsedTeleformUserId);

      ResponseHelper.success(res, statistics, 'Teleform user statistics retrieved successfully');
    } catch (error) {
      logger.error('Error in getTeleformUserStatistics:', {
        error,
        teleformUserId: req.params.teleformUserId,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * GET /api/cati/interviews/ac-audio
   * List AC-wise interview audio with pagination
   */
  getAcWiseAudio = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { ac_code, date, date_from, date_to, page = 1, limit = 100 } = req.query as { ac_code?: string; date?: string; date_from?: string; date_to?: string; page?: string; limit?: string };

      logger.info('AC-wise audio request', { ac_code, date, date_from, date_to, page, limit });

      const acCode = ac_code ? parseInt(ac_code, 10) : undefined;
      const pageNum = Math.max(parseInt(String(page), 10) || 1, 1);
      const lim = Math.min(Math.max(parseInt(String(limit), 10) || 100, 1), 1000);

      const result = await this.service.getAcWiseAudio(acCode, date, date_from, date_to, pageNum, lim);

      ResponseHelper.success(res, result, 'AC-wise interview audio retrieved successfully');
    } catch (error) {
      logger.error('Error in getAcWiseAudio:', { error, userId: req.user?.id });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * GET /api/cati/interviews/call-details
   * Get call details with caller info and audio
   */
  public getCallDetails = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { teleform_user_id, ac_code, telecalling_group_id, call_received, duration, filter, date, date_from, date_to, start_date, end_date, page, limit, isaudio } = req.query;

      // Support both parameter formats: date_from/date_to and start_date/end_date
      const finalDateFrom = date_from || start_date;
      const finalDateTo = date_to || end_date;

      // Extract group filter from authenticated user
      const groupId = (req as any).user?.group ?? null;

      logger.info('Getting call details', {
        teleform_user_id,
        ac_code,
        telecalling_group_id,
        call_received,
        duration,
        filter,
        date,
        date_from: finalDateFrom,
        date_to: finalDateTo,
        start_date,
        end_date,
        page,
        limit,
        userId: req.user?.id,
        isaudio,
        groupId
      });

      const result = await this.service.getCallDetails(
        teleform_user_id ? parseInt(String(teleform_user_id), 10) : undefined,
        ac_code ? parseInt(String(ac_code), 10) : undefined,
        call_received !== undefined ? parseInt(String(call_received), 10) : undefined,
        duration !== undefined ? parseInt(String(duration), 10) : undefined,
        telecalling_group_id ? parseInt(String(telecalling_group_id), 10) : undefined,
        filter as 'today' | 'week' | undefined,
        date as string | undefined,
        finalDateFrom as string | undefined,
        finalDateTo as string | undefined,
        page ? parseInt(String(page), 10) : 1,
        limit ? parseInt(String(limit), 10) : 100,
        isaudio as string | undefined,
        groupId
      );

      ResponseHelper.success(res, result, 'Call details retrieved successfully');
    } catch (error) {
      logger.error('Error in getCallDetails:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      next(error);
    }
  };
}
