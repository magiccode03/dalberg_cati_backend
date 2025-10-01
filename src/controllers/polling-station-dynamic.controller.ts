/**
 * Master Polling Station Dynamic Controller
 * PRIMARY USED IN PMT DASHBOARD - API endpoints for polling station dynamic functionality
 */

import { Request, Response } from 'express';
import { MasterPollingStationDynamicService } from '@/services/polling-station-dynamic.service';
import { 
  MasterPollingStationDynamicSearchDto,
  CreateMasterPollingStationDynamicDto,
  UpdateMasterPollingStationDynamicDto,
  BulkUpdateMasterPollingStationDynamicDto,
  BulkDeleteMasterPollingStationDynamicDto,
  CalculateValidInterviewDto,
  DownloadPSListDto,
  UploadPSListDto
} from '@/dto/polling-station-dynamic.dto';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';

export class MasterPollingStationDynamicController {
  private pollingStationDynamicService: MasterPollingStationDynamicService;

  constructor() {
    this.pollingStationDynamicService = new MasterPollingStationDynamicService();
  }

  /**
   * Get all polling station dynamic records with filtering and pagination
   * GET /api/polling-station-dynamic
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const filters = req.query as any;
      
      const result = await this.pollingStationDynamicService.findAll(filters);
      
      ResponseHelper.success(res, result, MessageHelper.POLLING_STATION_DYNAMIC_LIST_RETRIEVED_SUCCESSFULLY);
    } catch (error) {
      ResponseHelper.error(res, MessageHelper.POLLING_STATION_DYNAMIC_LIST_RETRIEVAL_FAILED, 500);
    }
  }

  /**
   * Get polling station dynamic record by ID
   * GET /api/polling-station-dynamic/:id
   */
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        ResponseHelper.error(res,
          MessageHelper.INVALID_ID_FORMAT
        );
        return;
      }

      const result = await this.pollingStationDynamicService.findById(id);
      
      if (!result) {
        ResponseHelper.error(res,
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        );
        return;
      }
      
      ResponseHelper.success(res, result, MessageHelper.POLLING_STATION_DYNAMIC_RETRIEVED_SUCCESSFULLY);
    } catch (error) {
      ResponseHelper.error(res, MessageHelper.POLLING_STATION_DYNAMIC_RETRIEVAL_FAILED, 500);
    }
  }

  /**
   * Create new polling station dynamic record
   * POST /api/polling-station-dynamic
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const data = req.body as CreateMasterPollingStationDynamicDto;
      
      const result = await this.pollingStationDynamicService.create(data);
      
      ResponseHelper.success(res, result, MessageHelper.POLLING_STATION_DYNAMIC_CREATED_SUCCESSFULLY, 201);
    } catch (error) {
      ResponseHelper.error(res, MessageHelper.POLLING_STATION_DYNAMIC_CREATION_FAILED, 500);
    }
  }

  /**
   * Update polling station dynamic record
   * PUT /api/polling-station-dynamic/:id
   */
  async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const data = req.body as UpdateMasterPollingStationDynamicDto;
      
      if (isNaN(id)) {
        ResponseHelper.error(res,
          MessageHelper.INVALID_ID_FORMAT
        );
        return;
      }

      const result = await this.pollingStationDynamicService.update(id, data);
      
      ResponseHelper.success(res,
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_UPDATED_SUCCESSFULLY
      );
    } catch (error) {
      const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 500;
      ResponseHelper.error(res, MessageHelper.POLLING_STATION_DYNAMIC_UPDATE_FAILED, statusCode);
    }
  }

  /**
   * Delete polling station dynamic record
   * DELETE /api/polling-station-dynamic/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        ResponseHelper.error(res,
          MessageHelper.INVALID_ID_FORMAT
        );
        return;
      }

      const deleted = await this.pollingStationDynamicService.delete(id);
      
      if (!deleted) {
        ResponseHelper.error(res,
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        );
        return;
      }
      
      ResponseHelper.success(res,
        { id },
        MessageHelper.POLLING_STATION_DYNAMIC_DELETED_SUCCESSFULLY
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_DELETION_FAILED,
500
      );
    }
  }

  /**
   * Bulk update polling station dynamic records
   * PUT /api/polling-station-dynamic/bulk-update
   */
  async bulkUpdate(req: Request, res: Response): Promise<void> {
    try {
      const data = req.body as BulkUpdateMasterPollingStationDynamicDto;
      
      const result = await this.pollingStationDynamicService.bulkUpdate(data);
      
      ResponseHelper.success(res,
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_UPDATE_SUCCESSFUL
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_UPDATE_FAILED,
500
      );
    }
  }

  /**
   * Bulk delete polling station dynamic records
   * DELETE /api/polling-station-dynamic/bulk-delete
   */
  async bulkDelete(req: Request, res: Response): Promise<void> {
    try {
      const data = req.body as BulkDeleteMasterPollingStationDynamicDto;
      
      const result = await this.pollingStationDynamicService.bulkDelete(data);
      
      ResponseHelper.success(res,
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_DELETE_SUCCESSFUL
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_DELETE_FAILED,
500
      );
    }
  }

  /**
   * Calculate valid interview for polling stations
   * POST /api/polling-station-dynamic/calculate-valid-interview
   */
  async calculateValidInterview(req: Request, res: Response): Promise<void> {
    try {
      const data = req.query as any as CalculateValidInterviewDto;
      
      const result = await this.pollingStationDynamicService.calculateValidInterview(data);
      
      ResponseHelper.success(res,
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_VALID_INTERVIEW_CALCULATED
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_VALID_INTERVIEW_CALCULATION_FAILED,
500
      );
    }
  }

  /**
   * Download PS list
   * GET /api/polling-station-dynamic/download-ps-list
   */
  async downloadPSList(req: Request, res: Response): Promise<void> {
    try {
      const filters = req.query as any as DownloadPSListDto;
      
      const result = await this.pollingStationDynamicService.downloadPSList(filters);
      
      ResponseHelper.success(res,
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_DOWNLOADED
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_DOWNLOAD_FAILED,
500
      );
    }
  }

  /**
   * Upload PS list
   * POST /api/polling-station-dynamic/upload-ps-list
   */
  async uploadPSList(req: Request, res: Response): Promise<void> {
    try {
      const data = req.body as UploadPSListDto;
      
      const result = await this.pollingStationDynamicService.uploadPSList(data);
      
      ResponseHelper.success(res,
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_UPLOADED
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_UPLOAD_FAILED,
500
      );
    }
  }

  /**
   * Get polling station full name (utility endpoint)
   * GET /api/polling-station-dynamic/:id/full-name
   */
  async getFullName(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        ResponseHelper.error(res,
          MessageHelper.INVALID_ID_FORMAT
        );
        return;
      }

      const record = await this.pollingStationDynamicService.findById(id);
      
      if (!record) {
        ResponseHelper.error(res,
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        );
        return;
      }

      const fullName = this.pollingStationDynamicService.getPollingStationFullName(record);
      
      ResponseHelper.success(res,
        { full_name: fullName },
        MessageHelper.POLLING_STATION_DYNAMIC_FULL_NAME_RETRIEVED
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_FULL_NAME_RETRIEVAL_FAILED,
500
      );
    }
  }

  /**
   * Get PS name and code (utility endpoint)
   * GET /api/polling-station-dynamic/:id/name-and-code
   */
  async getNameAndCode(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        ResponseHelper.error(res,
          MessageHelper.INVALID_ID_FORMAT
        );
        return;
      }

      const record = await this.pollingStationDynamicService.findById(id);
      
      if (!record) {
        ResponseHelper.error(res,
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        );
        return;
      }

      const nameAndCode = this.pollingStationDynamicService.getPSNameAndCode(record);
      
      ResponseHelper.success(res,
        { name_and_code: nameAndCode },
        MessageHelper.POLLING_STATION_DYNAMIC_NAME_AND_CODE_RETRIEVED
      );
    } catch (error) {
      ResponseHelper.error(res,
        MessageHelper.POLLING_STATION_DYNAMIC_NAME_AND_CODE_RETRIEVAL_FAILED,
500
      );
    }
  }

  /**
   * Validate GPS coordinates (utility endpoint)
   * POST /api/polling-station-dynamic/validate-gps
   */
  async validateGPS(req: Request, res: Response): Promise<void> {
    try {
      const { gps } = req.body;
      
      if (!gps) {
        ResponseHelper.error(res,
          'GPS coordinates are required'
        );
        return;
      }

      const isValid = this.pollingStationDynamicService.validateGPS(gps);
      
      ResponseHelper.success(res,
        { valid: isValid, gps },
        isValid ? 'GPS coordinates are valid' : 'GPS coordinates are invalid'
      );
    } catch (error) {
      ResponseHelper.error(res,
        'GPS validation failed',
500
      );
    }
  }
}

// Export controller instance
export const pollingStationDynamicController = new MasterPollingStationDynamicController();
