/**
 * GPS QC Service
 * Business logic layer for GPS Quality Control functionality
 */

import { GpsQcRepository } from '@/repositories/qc/gps-qc.repository';
import { 
  IGpsQcFilters, 
  IGpsQcResponse,
  IGpsQcPageFilters,
  IGpsQcPageResponse,
  IInterviewDetail,
  IRejectInterviewParams
} from '@/interfaces/qc/gps-qc.interfaces';
import { logger } from '@/utils/logger';

export class GpsQcService {
  private gpsQcRepository: GpsQcRepository;

  constructor() {
    this.gpsQcRepository = new GpsQcRepository();
  }

  /**
   * Get GPS QC records with pagination
   */
  async getGpsQcRecords(filters: IGpsQcFilters, qc_id?: number): Promise<IGpsQcResponse> {
    try {
      logger.info('GpsQcService: Getting GPS QC records', { filters, qc_id });

      // Verify QC user has GPS QC permissions (if qc_id is provided and not 0)
      // qc_id = 0 or undefined means admin user, skip permission check
      if (qc_id !== undefined && qc_id !== null && qc_id !== 0) {
        const hasPermission = await this.gpsQcRepository.verifyGpsQcPermission(qc_id);
        if (!hasPermission) {
          throw new Error('You are Not Allowed to Perform GPS QC');
        }
      }

      const { records, totalCount } = await this.gpsQcRepository.getGpsQcRecords(filters);

      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const pageCount = Math.ceil(totalCount / limit);

      const response: IGpsQcResponse = {
        dataProvider: {
          models: records,
          pagination: {
            total_count: totalCount,
            page_count: pageCount,
            current_page: page,
            per_page: limit
          },
          sort: {
            field: 'interview_date',
            direction: 'DESC'
          }
        },
        model: {
          user_id: Array.isArray(filters.user_id) ? null : (filters.user_id || null),
          interview_date: Array.isArray(filters.interview_date) ? null : (filters.interview_date || null),
          device_id: filters.device_id || null
        }
      };

      logger.info('GpsQcService: GPS QC records retrieved successfully', {
        recordsCount: records.length,
        totalCount,
        page
      });

      return response;
    } catch (error) {
      logger.error('GpsQcService: Error getting GPS QC records', { error, filters, qc_id });
      throw error;
    }
  }

  /**
   * Get GPS QC page data (detailed view with map)
   */
  async getGpsQcPage(filters: IGpsQcPageFilters, qc_id?: number): Promise<IGpsQcPageResponse> {
    try {
      logger.info('GpsQcService: Getting GPS QC page data', { filters, qc_id });

      // Verify QC user has GPS QC permissions (if qc_id is provided and not 0)
      // qc_id = 0 or undefined means admin user, skip permission check
      if (qc_id !== undefined && qc_id !== null && qc_id !== 0) {
        const hasPermission = await this.gpsQcRepository.verifyGpsQcPermission(qc_id);
        if (!hasPermission) {
          throw new Error('You are Not Allowed to Perform GPS QC');
        }
      }

      // Validate that at least one filter is provided
      if (!filters.ac_code && !filters.user_id && !filters.interview_date && !filters.device_id) {
        throw new Error('At least one filter (ac_code, user_id, interview_date, or device_id) must be provided');
      }

      // Fetch all data in parallel
      const [gps_all, pscodes, total_interview, enumeratorprogress] = await Promise.all([
        this.gpsQcRepository.getGpsMapData(filters, 2000),
        this.gpsQcRepository.getPollingStationData(filters),
        this.gpsQcRepository.getTotalInterviewCount(filters),
        this.gpsQcRepository.getEnumeratorProgress(filters)
      ]);

      const response: IGpsQcPageResponse = {
        gps_all,
        searchModel: filters,
        total_interview,
        enumeratorprogress,
        pscodes
      };

      logger.info('GpsQcService: GPS QC page data retrieved successfully', {
        gpsCount: gps_all.length,
        psCount: pscodes.length,
        total_interview
      });

      return response;
    } catch (error) {
      logger.error('GpsQcService: Error getting GPS QC page data', { error, filters, qc_id });
      throw error;
    }
  }

  /**
   * Get interview detail for changestatus endpoint
   */
  async getInterviewDetail(server_id: number, qc_id?: number): Promise<IInterviewDetail> {
    try {
      logger.info('GpsQcService: Getting interview detail', { server_id, qc_id });

      // Verify QC user has GPS QC permissions (if qc_id is provided and not 0)
      // qc_id = 0 or undefined means admin user, skip permission check
      if (qc_id !== undefined && qc_id !== null && qc_id !== 0) {
        const hasPermission = await this.gpsQcRepository.verifyGpsQcPermission(qc_id);
        if (!hasPermission) {
          throw new Error('You are Not Allowed to Perform GPS QC');
        }
      }

      const interview = await this.gpsQcRepository.getInterviewDetail(server_id);
      
      if (!interview) {
        throw new Error('Interview not found');
      }

      return interview;
    } catch (error) {
      logger.error('GpsQcService: Error getting interview detail', { error, server_id, qc_id });
      throw error;
    }
  }

  /**
   * Reject a single interview
   */
  async rejectInterview(server_id: number, qc_id: number): Promise<boolean> {
    try {
      logger.info('GpsQcService: Rejecting interview', { server_id, qc_id });

      // Verify QC user has GPS QC permissions (qc_id = 0 means admin, skip check)
      if (qc_id !== 0) {
        const hasPermission = await this.gpsQcRepository.verifyGpsQcPermission(qc_id);
        if (!hasPermission) {
          throw new Error('You are Not Allowed to Perform GPS QC');
        }
      }

      const success = await this.gpsQcRepository.rejectInterview(server_id, qc_id);

      logger.info('GpsQcService: Interview rejected successfully', { server_id, qc_id, success });

      return success;
    } catch (error) {
      logger.error('GpsQcService: Error rejecting interview', { error, server_id, qc_id });
      throw error;
    }
  }

  /**
   * Reject all interviews matching criteria
   */
  async rejectAllInterviews(params: IRejectInterviewParams, qc_id: number): Promise<number> {
    try {
      logger.info('GpsQcService: Rejecting all interviews', { params, qc_id });

      // Verify QC user has GPS QC permissions (qc_id = 0 means admin, skip check)
      if (qc_id !== 0) {
        const hasPermission = await this.gpsQcRepository.verifyGpsQcPermission(qc_id);
        if (!hasPermission) {
          throw new Error('You are Not Allowed to Perform GPS QC');
        }
      }

      const affectedRows = await this.gpsQcRepository.rejectAllInterviews(params, qc_id);

      logger.info('GpsQcService: All interviews rejected successfully', { params, qc_id, affectedRows });

      return affectedRows;
    } catch (error) {
      logger.error('GpsQcService: Error rejecting all interviews', { error, params, qc_id });
      throw error;
    }
  }

  /**
   * Pass all interviews to next stage
   */
  async passToNextStage(params: IRejectInterviewParams, qc_id: number): Promise<number> {
    try {
      logger.info('GpsQcService: Passing interviews to next stage', { params, qc_id });

      // Verify QC user has GPS QC permissions (qc_id = 0 means admin, skip check)
      if (qc_id !== 0) {
        const hasPermission = await this.gpsQcRepository.verifyGpsQcPermission(qc_id);
        if (!hasPermission) {
          throw new Error('You are Not Allowed to Perform GPS QC');
        }
      }

      const affectedRows = await this.gpsQcRepository.passToNextStage(params, qc_id);

      logger.info('GpsQcService: Interviews passed to next stage successfully', { params, qc_id, affectedRows });

      return affectedRows;
    } catch (error) {
      logger.error('GpsQcService: Error passing interviews to next stage', { error, params, qc_id });
      throw error;
    }
  }
}

