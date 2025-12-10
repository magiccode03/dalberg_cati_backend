import { CatiSurveyCallingInterviewRepository } from '@/repositories/cati-survey-calling-interview.repository';
import { 
  ICatiSurveyCallingInterview,
  ICatiSurveyCallingInterviewFilters, 
  ICatiSurveyCallingInterviewPagination,
  ICatiSurveyCallingInterviewSummary,
  ICatiTeleformUserStatistics
} from '@/interfaces/cati-survey-calling-interview.interfaces';
import { ICatiSurveySaveFormLogRequest, SaveType } from '@/interfaces/cati-survey-save-form-log.interfaces';
import { ICatiSurveyQcLog, QcSaveType } from '@/interfaces/cati-survey-qc-log.interfaces';
import { logger } from '@/utils/logger';
import { NotFoundError, ValidationError } from '@/utils/errors';
import { MessageHelper } from '@/constants/messages';
import { externalApiConfig } from '@/config/environment';

export class CatiSurveyCallingInterviewService {
  private repository: CatiSurveyCallingInterviewRepository;

  constructor() {
    this.repository = new CatiSurveyCallingInterviewRepository();
  }

  /**
   * Get all interviews with filters and pagination
   */
  async getAllInterviews(
    filters: ICatiSurveyCallingInterviewFilters = {},
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 },
    orderByField: string = 'id',
    sortBy: 'ASC' | 'DESC' = 'ASC'
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      logger.info('Getting all CATI survey calling interviews with filters and pagination', { 
        filters, 
        pagination, 
        orderByField, 
        sortBy 
      });

      const { data, total } = await this.repository.findAll(filters, pagination, orderByField, sortBy);
      const totalPages = Math.ceil(total / pagination.limit);

      logger.info(`Successfully retrieved ${data.length} interviews (total: ${total})`);
      return {
        data,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages,
      };
    } catch (error) {
      logger.error('Error getting all interviews:', { filters, pagination, error });
      throw error;
    }
  }

  /**
   * Get interviews by teleform user ID and status
   */
  async getInterviewsByTeleformUser(
    teleformUserId: number,
    status: number = 0,
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 }
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      logger.info('Getting interviews by teleform user and status', { 
        teleformUserId, 
        status, 
        pagination 
      });

      if (!teleformUserId || isNaN(teleformUserId)) {
        throw new ValidationError('Teleform user ID is required and must be a valid number');
      }

      const { data, total } = await this.repository.findByTeleformUserAndStatus(teleformUserId, status, pagination);
      const totalPages = Math.ceil(total / pagination.limit);

      logger.info(`Successfully retrieved ${data.length} interviews for teleform user ${teleformUserId} with status ${status} (total: ${total})`);
      return {
        data,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages,
      };
    } catch (error) {
      logger.error('Error getting interviews by teleform user:', { teleformUserId, status, error });
      throw error;
    }
  }

  /**
   * Get interview by ID
   */
  async getInterviewById(id: number): Promise<ICatiSurveyCallingInterview | null> {
    try {
      logger.info('Getting interview by ID', { id });

      if (!id || isNaN(id)) {
        throw new ValidationError('Interview ID is required and must be a valid number');
      }

      const interview = await this.repository.findById(id);

      if (!interview) {
        logger.info('Interview not found', { id });
        return null;
      }

      // Generate audio URL if audio file exists
      if (interview.audio_file) {
        const { baseUrl, userId, token } = externalApiConfig.sarvCtc;
        const trimmedBase = (baseUrl || '').replace(/\/$/, '');
        const normalizedBase = trimmedBase.includes('/Audio/v1')
          ? trimmedBase
          : trimmedBase.includes('/v2')
            ? trimmedBase.replace(/\/v2$/, '/Audio/v1')
            : `${trimmedBase}/Audio/v1`;

        const audioData = JSON.stringify({ userId, token, file: interview.audio_file });
        (interview as any).audio_url = `${normalizedBase}/recording?data=${audioData}`;
      }

      logger.info('Interview retrieved successfully', {
        id,
        teleformUserId: interview.teleform_user_id,
        status: interview.status,
        acName: interview.ac_name,
        phone: interview.phone,
        hasAudio: !!interview.audio_file
      });

      return interview;
    } catch (error) {
      logger.error('Error getting interview by ID:', { id, error });
      throw error;
    }
  }

  /**
   * Get summary statistics for interviews
   */
  async getInterviewSummary(filters: ICatiSurveyCallingInterviewFilters = {}): Promise<ICatiSurveyCallingInterviewSummary> {
    try {
      logger.info('Getting interview summary');

      const summary = await this.repository.getSummary(filters);

      logger.info('Interview summary retrieved successfully', {
        totalInterviews: summary.total_interviews,
        completedInterviews: summary.completed_interviews,
        pendingInterviews: summary.pending_interviews,
        rejectedInterviews: summary.rejected_interviews,
        qcPendingInterviews: summary.qc_pending_interviews,
        qcCompletedInterviews: summary.qc_completed_interviews,
        statusCount: Object.keys(summary.interviews_by_status).length,
        acCount: Object.keys(summary.interviews_by_ac).length,
        teleformUserCount: Object.keys(summary.interviews_by_teleform_user).length
      });

      return summary;
    } catch (error) {
      logger.error('Error getting interview summary:', { error });
      throw error;
    }
  }

  /**
   * Search interviews with AC details
   */
  async searchInterviews(
    searchTerm: string,
    filters: ICatiSurveyCallingInterviewFilters = {},
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 }
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      logger.info('Searching interviews', { searchTerm, filters, pagination });

      if (!searchTerm || searchTerm.trim() === '') {
        // If no search term, return regular filtered results
        return this.getAllInterviews(filters, pagination);
      }

      const { data, total } = await this.repository.search(searchTerm.trim(), filters, pagination);
      const totalPages = Math.ceil(total / pagination.limit);

      logger.info('Interview search completed', {
        searchTerm,
        count: data.length,
        total
      });

      return {
        data,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages,
      };
    } catch (error) {
      logger.error('Error searching interviews:', { searchTerm, filters, error });
      throw error;
    }
  }

  /**
   * Get interviews by status
   */
  async getInterviewsByStatus(
    status: number,
    filters: ICatiSurveyCallingInterviewFilters = {},
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 }
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      logger.info('Getting interviews by status', { status, filters, pagination });

      if (status === undefined || status === null) {
        throw new ValidationError('Status is required');
      }

      // Add status to filters
      const statusFilters = { ...filters, status };

      const result = await this.getAllInterviews(statusFilters, pagination);

      logger.info('Interviews by status retrieved successfully', {
        status,
        count: result.data.length,
        total: result.total
      });

      return result;
    } catch (error) {
      logger.error('Error getting interviews by status:', { status, filters, error });
      throw error;
    }
  }

  /**
   * Get interviews by AC code
   */
  async getInterviewsByAcCode(
    acCode: number,
    filters: ICatiSurveyCallingInterviewFilters = {},
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 }
  ): Promise<{ data: ICatiSurveyCallingInterview[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      logger.info('Getting interviews by AC code', { acCode, filters, pagination });

      if (!acCode || isNaN(acCode)) {
        throw new ValidationError('AC code is required and must be a valid number');
      }

      // Add AC code to filters
      const acFilters = { ...filters, ac_code: acCode };

      const result = await this.getAllInterviews(acFilters, pagination);

      logger.info('Interviews by AC code retrieved successfully', {
        acCode,
        count: result.data.length,
        total: result.total
      });

      return result;
    } catch (error) {
      logger.error('Error getting interviews by AC code:', { acCode, filters, error });
      throw error;
    }
  }

  /**
   * Get interviews with call statistics
   */
  async getInterviewsWithCallStats(
    filters: ICatiSurveyCallingInterviewFilters = {},
    pagination: ICatiSurveyCallingInterviewPagination = { page: 1, limit: 10, offset: 0 }
  ): Promise<{ 
    data: ICatiSurveyCallingInterview[]; 
    total: number; 
    totalPages: number; 
    callStats: any 
  }> {
    try {
      logger.info('Getting interviews with call statistics', { filters, pagination });

      const result = await this.getAllInterviews(filters, pagination, 'call_attempt', 'DESC');

      // Calculate call statistics
      const callStats = {
        totalCallAttempts: result.data.reduce((sum, interview) => sum + (interview.call_attempt || 0), 0),
        averageCallAttempts: result.data.length > 0 ? Math.round(result.data.reduce((sum, interview) => sum + (interview.call_attempt || 0), 0) / result.data.length * 100) / 100 : 0,
        maxCallAttempts: result.data.length > 0 ? Math.max(...result.data.map(interview => interview.call_attempt || 0)) : 0,
        minCallAttempts: result.data.length > 0 ? Math.min(...result.data.map(interview => interview.call_attempt || 0)) : 0,
        totalCallsReceived: result.data.reduce((sum, interview) => sum + interview.call_received, 0),
        completedInterviews: result.data.filter(interview => interview.status === 1).length,
        pendingInterviews: result.data.filter(interview => interview.status === 0).length,
        rejectedInterviews: result.data.filter(interview => interview.reject_reason !== null).length,
        qcPendingInterviews: result.data.filter(interview => interview.qc === 0).length,
        qcCompletedInterviews: result.data.filter(interview => interview.qc === 1).length,
        interviewsByStatus: result.data.reduce((acc, interview) => {
          acc[interview.status] = (acc[interview.status] || 0) + 1;
          return acc;
        }, {} as { [key: string]: number }),
        interviewsByAC: result.data.reduce((acc, interview) => {
          if (interview.ac_code) {
            acc[interview.ac_code] = (acc[interview.ac_code] || 0) + 1;
          }
          return acc;
        }, {} as { [key: string]: number })
      };

      logger.info('Interviews with call statistics retrieved successfully', {
        total: result.total,
        returned: result.data.length,
        callStats
      });

      return {
        ...result,
        callStats
      };
    } catch (error) {
      logger.error('Error getting interviews with call statistics:', { filters, pagination, error });                                                           
      throw error;
    }
  }

  /**
   * Update interview by ID
   * @param id - Interview ID
   * @param updateData - Partial interview data to update
   * @param updatedBy - ID of user making the update
   * @returns Updated interview
   */
  async updateInterview(
    id: number,
    updateData: Partial<ICatiSurveyCallingInterview>,
    updatedBy?: number,
    allowNull: boolean = false
  ): Promise<ICatiSurveyCallingInterview | null> {
    try {
      logger.info('Updating CATI survey calling interview', { id, updatedBy, allowNull });

      // Check if interview exists
      const existingInterview = await this.repository.findById(id);
      if (!existingInterview) {
        logger.warn(`Interview with ID ${id} not found`);
        return null;
      }

      // Add updated_by if provided
      const dataToUpdate = {
        ...updateData,
        ...(updatedBy && { updated_by: updatedBy })
      };

      const updatedInterview = await this.repository.update(id, dataToUpdate, allowNull);

      logger.info('Interview updated successfully', { id });

      // QC log: use qclogcomprehensive (save_type only 1 or 2)
      try {
        // Prefer save_type from payload if valid (1 or 2), else default to 1 (auto-save)
        const payloadSaveType = (updateData as any)?.save_type;
        const qcSaveType = payloadSaveType === 2 ? 2 : 1;
        // Determine QC user: prefer explicit qc_teleform_user_id in payload, else updatedBy, else existing interview's qc_teleform_user_id
        const payloadQcUserId = (updateData as any)?.qc_teleform_user_id;
        const qcTeleformUserId = payloadQcUserId ?? updatedBy ?? (existingInterview as any)?.qc_teleform_user_id ?? 0;

        // COMMENTED OUT: Stopped saving to cati_survey_qc_log
        // await this.repository.qclogcomprehensive(
        //   id,
        //   updateData,
        //   Number(qcTeleformUserId),
        //   qcSaveType
        // );

        // logger.info('QC log saved via qclogcomprehensive (updateInterview)', {
        //   surveyId: id,
        //   qcTeleformUserId,
        //   saveType: qcSaveType,
        // });
      } catch (logError) {
        // Log the error but don't fail the main update
        logger.error('Error saving QC log (updateInterview)', {
          surveyId: id,
          userId: updatedBy,
          error: logError,
        });
      }

      return updatedInterview;
    } catch (error) {
      logger.error('Error updating interview:', { id, error });
      throw error;
    }
  }

  /**
   * Update data entry teleform fields for interview by ID
   * Simplified version without date extraction logic
   * @param id - Interview ID
   * @param updateData - Partial interview data to update
   * @param updatedBy - ID of user making the update
   * @returns Updated interview
   */
  async updateDataEntryTeleform(
    id: number,
    updateData: Partial<ICatiSurveyCallingInterview>,
    updatedBy?: number
  ): Promise<ICatiSurveyCallingInterview | null> {
    try {
      logger.info('Updating data entry teleform for CATI survey calling interview', { id, updatedBy });

      // Check if interview exists
      const existingInterview = await this.repository.findById(id);
      if (!existingInterview) {
        logger.warn(`Interview with ID ${id} not found`);
        return null;
      }

      // Add updated_by if provided
      const dataToUpdate = {
        ...updateData,
        ...(updatedBy && { updated_by: updatedBy })
      };

      const updatedInterview = await this.repository.updatedataentryteleform(id, dataToUpdate);

      logger.info('Data entry teleform updated successfully', { id });

      return updatedInterview;
    } catch (error: any) {
      const errorDetails = {
        message: error?.message || 'Unknown error',
        code: error?.code,
        errno: error?.errno,
        sqlState: error?.sqlState,
        sqlMessage: error?.sqlMessage,
        stack: error?.stack,
        id,
        updatedBy,
        updateDataKeys: Object.keys(updateData || {})
      };
      
      logger.error('Error updating data entry teleform:', errorDetails);
      throw error;
    }
  }

  /**
   * Comprehensive update method for CATI survey calling interview
   * Supports updating ALL fields from the table schema
   * @param id - Interview ID
   * @param updateData - Complete interview data to update
   * @param updatedBy - ID of user making the update
   * @returns Updated interview
   */
  async comprehensiveUpdateInterview(
    id: number,
    updateData: any,
    updatedBy?: number
  ): Promise<ICatiSurveyCallingInterview | null> {
    try {
      logger.info('Comprehensive update for CATI survey calling interview', { id, updatedBy });

      // Check if interview exists
      const existingInterview = await this.repository.findById(id);
      if (!existingInterview) {
        logger.warn(`Interview with ID ${id} not found`);
        return null;
      }

      // Add updated_by if provided
      const dataToUpdate = {
        ...updateData,
        ...(updatedBy && { updated_by: updatedBy })
      };

      // Perform the comprehensive update
      const updatedInterview = await this.repository.comprehensiveUpdate(id, dataToUpdate);

      // COMMENTED OUT: Stopped saving to cati_survey_save_form_log
      // Save form data to log table
      // try {
      //   const formLogRequest: ICatiSurveySaveFormLogRequest = {
      //     survey_id: id,
      //     teleform_user_id: existingInterview.teleform_user_id || 0,
      //     form_data: updateData, // Save the complete form data
      //     save_type: updateData.status
      //   };

      //   await this.repository.saveFormLog(formLogRequest);
        
      //   logger.info('Form data saved to log table successfully', {
      //     surveyId: id,
      //     userId: formLogRequest.teleform_user_id,
      //     saveType: SaveType.UPDATE
      //   });
      // } catch (logError) {
      //   // Log the error but don't fail the main update
      //   logger.error('Error saving form data to log table', {
      //     surveyId: id,
      //     userId: updatedBy,
      //     error: logError
      //   });
      // }

      logger.info('Interview comprehensive update completed successfully', { id });

      return updatedInterview;
    } catch (error) {
      logger.error('Error in comprehensive update for interview:', { id, error });
      throw error;
    }
  }

  /**
   * Comprehensive QC log method for CATI survey calling interview
   * Saves QC form data to cati_survey_qc_log table
   * @param id - Interview ID
   * @param qcData - Complete QC form data to log
   * @param qcTeleformUserId - QC user ID
   * @param saveType - Save type (1=onChange/onClick auto-save, 2=Submit button click)
   * @returns Created QC log entry
   */
  async qclogcomprehensive(
    id: number,
    qcData: any,
    qcTeleformUserId: number,
    saveType: QcSaveType
  ): Promise<ICatiSurveyQcLog> {
    try {
      logger.info('Comprehensive QC log for CATI survey calling interview', { 
        id, 
        qcTeleformUserId, 
        saveType 
      });

      // Check if interview exists
      const existingInterview = await this.repository.findById(id);
      if (!existingInterview) {
        logger.warn(`Interview with ID ${id} not found for QC log`);
        throw new NotFoundError(`Interview with ID ${id} not found`);
      }

      // Perform the QC log
      const qcLog = await this.repository.qclogcomprehensive(
        id,
        qcData,
        qcTeleformUserId,
        saveType
      );

      logger.info('QC log completed successfully', {
        logId: qcLog.id,
        surveyId: id,
        saveType
      });

      return qcLog;
    } catch (error) {
      logger.error('Error in comprehensive QC log for interview:', { id, error });
      throw error;
    }
  }

  /**
   * Get teleform user statistics
   * @param teleformUserId - Teleform user ID
   * @returns Statistics including total count, AC details, and call status counts
   */
  async getTeleformUserStatistics(teleformUserId: number): Promise<ICatiTeleformUserStatistics> {
    try {
      logger.info('Getting teleform user statistics', { teleformUserId });

      const statistics = await this.repository.getTeleformUserStatistics(teleformUserId);

      logger.info('Teleform user statistics retrieved successfully', {
        teleformUserId,
        total_assigned_count: statistics.total_assigned_count,
        ac_count: statistics.ac_detail.length
      });

      return statistics;
    } catch (error) {
      logger.error('Error getting teleform user statistics:', { teleformUserId, error });
      throw error;
    }
  }

  /**
   * Get AC-wise interview audio and construct Sarv audio URLs with pagination
   */
  async getAcWiseAudio(acCode?: number, date?: string, dateFrom?: string, dateTo?: string, page: number = 1, limit: number = 100): Promise<{
    data: Array<{ id: number; ac_code: number | null; ac_name: string | null; audio: string; interview_date: string | null }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const offset = (page - 1) * limit;
      const [rows, total] = await Promise.all([
        this.repository.findAcWiseAudio(acCode, date, dateFrom, dateTo, limit, offset),
        this.repository.getAcWiseAudioCount(acCode, date, dateFrom, dateTo)
      ]);

      const { baseUrl, userId, token } = externalApiConfig.sarvCtc;
      // Normalize base to Audio v1 path as per working example
      const trimmedBase = (baseUrl || '').replace(/\/$/, '');
      const normalizedBase = trimmedBase.includes('/Audio/v1')
        ? trimmedBase
        : trimmedBase.includes('/v2')
          ? trimmedBase.replace(/\/v2$/, '/Audio/v1')
          : `${trimmedBase}/Audio/v1`;
      const data = rows.map(r => {
        const data = JSON.stringify({ userId, token, file: r.file });
        const audio = `${normalizedBase}/recording?data=${data}`;
        return { id: r.id, ac_code: r.ac_code, ac_name: r.ac_name, audio, interview_date: r.interview_date };
      });

      const totalPages = Math.ceil(total / limit);
      const pagination = {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };

      return { data, pagination };
    } catch (error) {
      logger.error('Error building AC-wise audio URLs', { error, acCode, page, limit });
      throw error;
    }
  }

  /**
   * Get call details with pagination and audio URLs
   */
  async getCallDetails(
    teleformUserId?: number,
    acCode?: number,
    callReceived?: number,
    duration?: number,
    telecallingGroupId?: number,
    filter?: 'today' | 'week',
    date?: string,
    dateFrom?: string,
    dateTo?: string,
    page: number = 1,
    limit: number = 100,
    isaudio?: string,
    groupId?: number | null
  ): Promise<{
    data: Array<{
      id: number;
      caller_id: number;
      caller_name: string | null;
      phone: string;
      ac_code: number | null;
      call_time: string | null;
      call_received: number;
      ivr_duration: number | null;
      talk_duration: number | null;
      audio: string | null;
      status: number;
      form_duration: number | null;
      telecalling_group_id: number | null;
      telecalling_group_name: string | null;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const offset = (page - 1) * limit;
      const [callDetails, total] = await Promise.all([
        this.repository.findCallDetails(teleformUserId, acCode, callReceived, duration, telecallingGroupId, filter, date, dateFrom, dateTo, limit, offset,isaudio, groupId),
        this.repository.getCallDetailsCount(teleformUserId, acCode, callReceived, duration, telecallingGroupId, filter, date, dateFrom, dateTo, isaudio, groupId)
      ]);

      const { baseUrl, userId, token } = externalApiConfig.sarvCtc;
      const trimmedBase = (baseUrl || '').replace(/\/$/, '');
      const normalizedBase = trimmedBase.includes('/Audio/v1')
        ? trimmedBase
        : trimmedBase.includes('/v2')
          ? trimmedBase.replace(/\/v2$/, '/Audio/v1')
          : `${trimmedBase}/Audio/v1`;

      const data = callDetails.map(record => {
        let audio: string | null = null;
        if (record.audio_file) {
          const audioData = JSON.stringify({ userId, token, file: record.audio_file });
          audio = `${normalizedBase}/recording?data=${audioData}`;
        }

        return {
          id: record.id,
          caller_id: record.caller_id,
          caller_name: record.caller_name,
          phone: record.phone,
          ac_code: record.ac_code,
          call_time: record.call_time,
          call_received: record.call_received,
          ivr_duration: record.ivr_duration,
          talk_duration: record.talk_duration,
          audio,
          status: record.status,
          form_duration: record.form_duration,
          telecalling_group_id: record.telecalling_group_id,
          telecalling_group_name: record.telecalling_group_name,
          isaudio: record.audio_file ? 'available' : 'not_available'
        };
      });

      const totalPages = Math.ceil(total / limit);
      const pagination = {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };

      return { data, pagination };
    } catch (error) {
      logger.error('Error getting call details', { error, teleformUserId, acCode, callReceived, page, limit });
      throw error;
    }
  }
}
