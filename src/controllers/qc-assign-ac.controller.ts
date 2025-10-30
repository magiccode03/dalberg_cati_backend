import { Request, Response } from 'express';
import { QcAssignAcService } from '@/services/qc-assign-ac.service';
import { ResponseHelper } from '@/utils/response';
import { ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { QcAssignAcDto } from '@/dto/qc-assign-ac.dto';
import {
  IQcAssignAcRequest,
  IQcAssignAcResult,
  IQcUnassignAcRequest,
  IQcUnassignAcResult,
  IQcUserInterviewStatistics,
  IQcInterviewListFilters,
  IQcInterviewListResponse,
  IUpdateInterviewQcStatus,
  IUpdateInterviewQcStatusResult
} from '@/interfaces/qc-assign-ac.interfaces';
import { AuthenticatedRequest } from '@/types';

export class QcAssignAcController {
  private qcAssignAcService: QcAssignAcService;

  constructor() {
    this.qcAssignAcService = new QcAssignAcService();
  }

  /**
   * Assign AC interviews to QC user
   */
  assignAcToQc = async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('QC Assign AC Controller: Assigning AC to QC user', { body: req.body });

      const assignData: IQcAssignAcRequest = {
        qc_id: req.body.qc_id,
        ac_code: req.body.ac_code
      };

      const result: IQcAssignAcResult = await this.qcAssignAcService.assignAcToQc(assignData);

      if (result.success) {
        logger.info('QC Assign AC Controller: Assignment successful', {
          qc_id: assignData.qc_id,
          ac_code: assignData.ac_code,
          assigned_count: result.data?.assigned_count
        });
        ResponseHelper.success(res, result.data, result.message);
      } else {
        logger.warn('QC Assign AC Controller: Assignment failed', {
          qc_id: assignData.qc_id,
          ac_code: assignData.ac_code,
          message: result.message
        });
        ResponseHelper.badRequest(res, result.message);
      }
    } catch (error) {
      logger.error('QC Assign AC Controller: Error assigning AC to QC user', {
        error,
        body: req.body
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Unassign AC interviews from QC user
   */
  unassignAcFromQc = async (req: Request, res: Response): Promise<void> => {
    try {
      const unassignData: IQcUnassignAcRequest = {
        qc_id: req.body.qc_id,
        ac_code: req.body.ac_code
      };

      logger.info('QC Assign AC Controller: Unassigning AC from QC user', {
        unassignData
      });

      const result: IQcUnassignAcResult = await this.qcAssignAcService.unassignAcFromQc(unassignData);

      if (result.success) {
        logger.info('QC Assign AC Controller: AC unassigned successfully', {
          qc_id: unassignData.qc_id,
          ac_code: unassignData.ac_code,
          unassigned_count: result.data?.unassigned_count
        });
        ResponseHelper.success(res, result.data, result.message);
      } else {
        logger.warn('QC Assign AC Controller: AC unassignment failed', {
          qc_id: unassignData.qc_id,
          ac_code: unassignData.ac_code,
          message: result.message
        });
        ResponseHelper.badRequest(res, result.message);
      }
    } catch (error) {
      logger.error('QC Assign AC Controller: Error unassigning AC from QC user', {
        error,
        body: req.body
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Unassign AC interviews from GPS QC user
   */
  unassignAcFromGpsQc = async (req: Request, res: Response): Promise<void> => {
    try {
      const unassignData: IQcUnassignAcRequest = {
        qc_id: req.body.qc_id,
        ac_code: req.body.ac_code
      };

      logger.info('QC Assign AC Controller: Unassigning AC from GPS QC user', {
        unassignData
      });

      const result: IQcUnassignAcResult = await this.qcAssignAcService.unassignAcFromGpsQc(unassignData);

      if (result.success) {
        logger.info('QC Assign AC Controller: GPS AC unassigned successfully', {
          gps_qc_id: unassignData.qc_id,
          ac_code: unassignData.ac_code,
          unassigned_count: result.data?.unassigned_count
        });
        ResponseHelper.success(res, result.data, result.message);
      } else {
        logger.warn('QC Assign AC Controller: GPS AC unassignment failed', {
          gps_qc_id: unassignData.qc_id,
          ac_code: unassignData.ac_code,
          message: result.message
        });
        ResponseHelper.badRequest(res, result.message);
      }
    } catch (error) {
      logger.error('QC Assign AC Controller: Error unassigning AC from GPS QC user', {
        error,
        body: req.body
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Get QC user interview statistics
   */
  getQcUserStatistics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { qc_id } = req.params;
      const parsedQcId = parseInt(qc_id, 10);

      if (isNaN(parsedQcId) || parsedQcId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid QC ID provided');
      }

      logger.info('QC Assign AC Controller: Getting QC user interview statistics', {
        qc_id: parsedQcId,
        userId: req.user?.id
      });

      const statistics: IQcUserInterviewStatistics = await this.qcAssignAcService.getQcUserInterviewStatistics(parsedQcId);

      logger.info('QC Assign AC Controller: Statistics retrieved successfully', {
        qc_id: parsedQcId,
        total_acs: statistics.data.length,
        userId: req.user?.id
      });

      // Return just the data array as requested
      ResponseHelper.success(res, statistics.data, 'QC user interview statistics retrieved successfully');
    } catch (error) {
      logger.error('QC Assign AC Controller: Error getting QC user interview statistics', {
        error,
        qc_id: req.params.qc_id,
        userId: req.user?.id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Get GPS QC user interview statistics
   */
  getGpsQcUserStatistics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { gps_qc_id } = req.params;
      const parsedGpsQcId = parseInt(gps_qc_id, 10);

      if (isNaN(parsedGpsQcId) || parsedGpsQcId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid GPS QC ID provided');
      }

      logger.info('QC Assign AC Controller: Getting GPS QC user interview statistics', {
        gps_qc_id: parsedGpsQcId,
        userId: req.user?.id
      });

      const statistics: IQcUserInterviewStatistics = await this.qcAssignAcService.getGpsQcUserInterviewStatistics(parsedGpsQcId);

      logger.info('QC Assign AC Controller: GPS statistics retrieved successfully', {
        gps_qc_id: parsedGpsQcId,
        total_acs: statistics.data.length,
        userId: req.user?.id
      });

      // Return just the data array as requested
      ResponseHelper.success(res, statistics.data, 'GPS QC user interview statistics retrieved successfully');
    } catch (error) {
      logger.error('QC Assign AC Controller: Error getting GPS QC user interview statistics', {
        error,
        gps_qc_id: req.params.gps_qc_id,
        userId: req.user?.id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Get interview list for QC user with filters
   */
  getQcInterviewList = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { qc_id } = req.params;
      const parsedQcId = parseInt(qc_id, 10);

      if (isNaN(parsedQcId) || parsedQcId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid QC ID provided');
      }

      const filters: IQcInterviewListFilters = {
        qc_id: parsedQcId,
        audio_qc_status: req.query.audio_qc_status ? parseInt(req.query.audio_qc_status as string) : undefined,
        gps_qc_status: req.query.gps_qc_status ? parseInt(req.query.gps_qc_status as string) : undefined,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10
      };

      logger.info('QC Assign AC Controller: Getting QC interview list', {
        qc_id: parsedQcId,
        filters,
        userId: req.user?.id
      });

      const response: IQcInterviewListResponse = await this.qcAssignAcService.getQcInterviewList(filters);

      logger.info('QC Assign AC Controller: Interview list retrieved successfully', {
        qc_id: parsedQcId,
        total: response.pagination.total,
        page: response.pagination.page,
        userId: req.user?.id
      });

      ResponseHelper.success(res, response.data, 'QC interview list retrieved successfully');
    } catch (error) {
      logger.error('QC Assign AC Controller: Error getting QC interview list', {
        error,
        qc_id: req.params.qc_id,
        query: req.query,
        userId: req.user?.id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Update interview QC status
   */
  updateInterviewQcStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { server_id } = req.params;
      const parsedServerId = parseInt(server_id, 10);

      if (isNaN(parsedServerId) || parsedServerId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid server ID provided');
      }

      const updateData: IUpdateInterviewQcStatus = {
        audio_qc_status: req.body.audio_qc_status,
        gps_qc_status: req.body.gps_qc_status,
        audio_qc_rejection_level: req.body.audio_qc_rejection_level,
        audio_qc_assigned_date: req.body.audio_qc_assigned_date,
        qc_audio_status: req.body.qc_audio_status,
        qc_q2: req.body.qc_q2,
        qc_q3: req.body.qc_q3,
        qc_q4: req.body.qc_q4,
        qc_q5: req.body.qc_q5,
        qc_q6: req.body.qc_q6,
        qc_q7: req.body.qc_q7,
        qc_q8: req.body.qc_q8,
        qc_q9: req.body.qc_q9,
        audio_qc_complete_date: req.body.audio_qc_complete_date,
        status_reason_reject: req.body.status_reason_reject,
        status: req.body.status
      };

      logger.info('QC Assign AC Controller: Updating interview QC status', {
        server_id: parsedServerId,
        updateData
      });

      const result: IUpdateInterviewQcStatusResult = await this.qcAssignAcService.updateInterviewQcStatus(
        parsedServerId,
        updateData
      );

      if (result.success) {
        logger.info('QC Assign AC Controller: Interview QC status updated successfully', {
          server_id: parsedServerId,
          audio_qc_status: updateData.audio_qc_status,
          gps_qc_status: updateData.gps_qc_status
        });
        ResponseHelper.success(res, result.data, result.message);
      } else {
        logger.warn('QC Assign AC Controller: Interview QC status update failed', {
          server_id: parsedServerId,
          message: result.message
        });
        ResponseHelper.badRequest(res, result.message);
      }
    } catch (error) {
      logger.error('QC Assign AC Controller: Error updating interview QC status', {
        error,
        server_id: req.params.server_id,
        body: req.body
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Get interview QC details for verification
   */
  getInterviewQcDetails = async (req: Request, res: Response): Promise<void> => {
    try {
      const { server_id } = req.params;
      const parsedServerId = parseInt(server_id, 10);

      if (isNaN(parsedServerId) || parsedServerId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid server ID provided');
      }

      const details = await this.qcAssignAcService.getInterviewQcDetails(parsedServerId);

      if (!details) {
        return ResponseHelper.notFound(res, 'Interview not found');
      }

      ResponseHelper.success(res, details, 'Interview QC details retrieved successfully');
    } catch (error) {
      logger.error('QC Assign AC Controller: Error fetching interview QC details', {
        error,
        server_id: req.params.server_id
      });

      ResponseHelper.error(res, error);
    }
  };
}

