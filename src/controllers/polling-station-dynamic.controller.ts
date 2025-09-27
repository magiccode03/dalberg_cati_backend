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
import { SuccessResponse, ErrorResponse } from '@/utils/response';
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
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_LIST_RETRIEVED_SUCCESSFULLY
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_LIST_RETRIEVAL_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
        res.status(400).json(new ErrorResponse(
          MessageHelper.INVALID_ID_FORMAT
        ));
        return;
      }

      const result = await this.pollingStationDynamicService.findById(id);
      
      if (!result) {
        res.status(404).json(new ErrorResponse(
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        ));
        return;
      }
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_RETRIEVED_SUCCESSFULLY
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_RETRIEVAL_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
      
      res.status(201).json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_CREATED_SUCCESSFULLY
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_CREATION_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
        res.status(400).json(new ErrorResponse(
          MessageHelper.INVALID_ID_FORMAT
        ));
        return;
      }

      const result = await this.pollingStationDynamicService.update(id, data);
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_UPDATED_SUCCESSFULLY
      ));
    } catch (error) {
      const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_UPDATE_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
        res.status(400).json(new ErrorResponse(
          MessageHelper.INVALID_ID_FORMAT
        ));
        return;
      }

      const deleted = await this.pollingStationDynamicService.delete(id);
      
      if (!deleted) {
        res.status(404).json(new ErrorResponse(
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        ));
        return;
      }
      
      res.json(new SuccessResponse(
        { id },
        MessageHelper.POLLING_STATION_DYNAMIC_DELETED_SUCCESSFULLY
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_DELETION_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_UPDATE_SUCCESSFUL
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_UPDATE_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_DELETE_SUCCESSFUL
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_BULK_DELETE_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_VALID_INTERVIEW_CALCULATED
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_VALID_INTERVIEW_CALCULATION_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_DOWNLOADED
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_DOWNLOAD_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
      
      res.json(new SuccessResponse(
        result,
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_UPLOADED
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_PS_LIST_UPLOAD_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
        res.status(400).json(new ErrorResponse(
          MessageHelper.INVALID_ID_FORMAT
        ));
        return;
      }

      const record = await this.pollingStationDynamicService.findById(id);
      
      if (!record) {
        res.status(404).json(new ErrorResponse(
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        ));
        return;
      }

      const fullName = this.pollingStationDynamicService.getPollingStationFullName(record);
      
      res.json(new SuccessResponse(
        { full_name: fullName },
        MessageHelper.POLLING_STATION_DYNAMIC_FULL_NAME_RETRIEVED
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_FULL_NAME_RETRIEVAL_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
        res.status(400).json(new ErrorResponse(
          MessageHelper.INVALID_ID_FORMAT
        ));
        return;
      }

      const record = await this.pollingStationDynamicService.findById(id);
      
      if (!record) {
        res.status(404).json(new ErrorResponse(
          MessageHelper.POLLING_STATION_DYNAMIC_NOT_FOUND
        ));
        return;
      }

      const nameAndCode = this.pollingStationDynamicService.getPSNameAndCode(record);
      
      res.json(new SuccessResponse(
        { name_and_code: nameAndCode },
        MessageHelper.POLLING_STATION_DYNAMIC_NAME_AND_CODE_RETRIEVED
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        MessageHelper.POLLING_STATION_DYNAMIC_NAME_AND_CODE_RETRIEVAL_FAILED,
        error instanceof Error ? error.message : 'Unknown error'
      ));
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
        res.status(400).json(new ErrorResponse(
          'GPS coordinates are required'
        ));
        return;
      }

      const isValid = this.pollingStationDynamicService.validateGPS(gps);
      
      res.json(new SuccessResponse(
        { valid: isValid, gps },
        isValid ? 'GPS coordinates are valid' : 'GPS coordinates are invalid'
      ));
    } catch (error) {
      res.status(500).json(new ErrorResponse(
        'GPS validation failed',
        error instanceof Error ? error.message : 'Unknown error'
      ));
    }
  }
}

// Export controller instance
export const pollingStationDynamicController = new MasterPollingStationDynamicController();
