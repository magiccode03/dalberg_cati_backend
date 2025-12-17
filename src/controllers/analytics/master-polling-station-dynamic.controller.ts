/**
 * Master Polling Station Dynamic Controller
 * 
 * Handles HTTP requests for Master Polling Station Dynamic API endpoints
 */

import { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { MasterPollingStationDynamicService } from '@/services/master-polling-station-dynamic.service';
import { MasterPollingStationDynamicListQueryDto, MasterPollingStationDynamicSearchQueryDto, MasterPollingStationDynamicUpdateDto, MasterPollingStationDynamicListLogsQueryDto, DownloadFileDto } from '@/dto/master-polling-station-dynamic.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import multer from 'multer';
import { uploadConfig } from '@/config/environment';
import { log } from 'console';
import { logger } from '@/utils/logger-simple';

export class MasterPollingStationDynamicController {
  constructor(private masterPollingStationDynamicService: MasterPollingStationDynamicService) { }

  /**
   * Get Master Polling Station Dynamic list with search and filtering
   * Returns all 10 required fields with search by name, number, and AC code filter
   */
  getMasterPollingStationDynamicList = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate query parameters
      const queryDto = plainToClass(MasterPollingStationDynamicListQueryDto, req.query);
      const validationErrors = await validate(queryDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterPollingStationDynamicService.getMasterPollingStationDynamicList({
        polling_station_name: queryDto.polling_station_name,
        polling_station_no: queryDto.polling_station_no,
        ac_code: queryDto.ac_code,
        page: queryDto.page || 1,
        limit: queryDto.limit || 20
      });

      res.json({
        success: true,
        data: result.polling_stations, // Return array directly as per sample response
        pagination: {
          total: result.total_count,
          page: result.current_page,
          total_pages: result.total_pages,
          has_next: result.has_next,
          has_previous: result.has_previous
        },
        message: 'Master Polling Station Dynamic list retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterPollingStationDynamicList controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });



  /**
   * Get Master Polling Station Dynamic list with search and filtering
   * Returns all 10 required fields with search by name, number, and AC code filter
   */
  getMasterPollingStationDynamicListUploadLogs = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate query parameters
      const queryDto = plainToClass(MasterPollingStationDynamicListLogsQueryDto, req.query);
      const validationErrors = await validate(queryDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterPollingStationDynamicService.getMasterPollingStationDynamicListUploadLogs({
        page: queryDto.page || 1,
        limit: queryDto.limit || 20
      });

      res.json({
        success: true,
        data: result.logs, // Return array directly as per sample response
        pagination: {
          total: result.total_count,
          page: result.current_page,
          total_pages: result.total_pages,
          has_next: result.has_next,
          has_previous: result.has_previous
        },
        message: 'Master Polling Station Dynamic list retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterPollingStationDynamicList controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master Polling Station Dynamic filter options for dropdowns
   * Returns AC codes with counts for filtering
   */
  getMasterPollingStationDynamicFilters = asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await this.masterPollingStationDynamicService.getMasterPollingStationDynamicFilters();

      res.json({
        success: true,
        data: result,
        message: 'Master Polling Station Dynamic filters retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterPollingStationDynamicFilters controller:', { error });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master Polling Station Dynamic search results with specific filters
   * Returns 9 fields with search by polling_station_no, polling_station_name, and ac_code
   */
  getMasterPollingStationDynamicSearch = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate query parameters
      const searchDto = plainToClass(MasterPollingStationDynamicSearchQueryDto, req.query);
      const validationErrors = await validate(searchDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterPollingStationDynamicService.getMasterPollingStationDynamicSearch({
        polling_station_no: searchDto.polling_station_no,
        polling_station_name: searchDto.polling_station_name,
        ac_code: searchDto.ac_code,
        page: searchDto.page || 1,
        limit: searchDto.limit || 20
      });

      res.json({
        success: true,
        data: result.polling_stations, // Return array directly as per existing format
        message: 'Master Polling Station Dynamic search results retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Error in getMasterPollingStationDynamicSearch controller:', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Get Master Polling Station Dynamic data for update form
   * GET /api/dashboard/master-polling-station-dynamic/update?id={id}
   */
  getMasterPollingStationDynamicForUpdate = asyncHandler(async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.query.id as string);

      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid ID',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const pollingStation = await this.masterPollingStationDynamicService.getMasterPollingStationDynamicForUpdate(id);

      if (!pollingStation) {
        return res.status(404).json({
          success: false,
          error: 'Master Polling Station Dynamic not found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.json({
        success: true,
        data: pollingStation,
        message: 'Master Polling Station Dynamic data retrieved for update form',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    } catch (error) {
      console.error('Error in getMasterPollingStationDynamicForUpdate controller:', { error, id: req.query.id });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Update Master Polling Station Dynamic data
   * PUT /api/dashboard/master-polling-station-dynamic/update?id={id}
   */
  updateMasterPollingStationDynamic = asyncHandler(async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.query.id as string);

      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid ID',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Validate request body
      const updateDto = plainToClass(MasterPollingStationDynamicUpdateDto, req.body);
      const errors = await validate(updateDto);

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.map(error => ({
            property: error.property,
            constraints: error.constraints
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Check if at least one field is provided for update
      const updateData = req.body;
      const hasUpdateFields = Object.keys(updateData).some(key =>
        ['polling_station_name', 'polling_station_name_l2', 'valid_interview_limit'].includes(key)
      );

      if (!hasUpdateFields) {
        return res.status(400).json({
          success: false,
          error: 'At least one field must be provided for update',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const result = await this.masterPollingStationDynamicService.updateMasterPollingStationDynamic(id, updateData);

      if (result) {
        res.json({
          success: true,
          data: { id, updated: true },
          message: 'Master Polling Station Dynamic updated successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Master Polling Station Dynamic not found or no changes made',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      console.error('Error in updateMasterPollingStationDynamic controller:', { error, id: req.query.id, body: req.body });

      if (error.message && error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: error.message,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Download all Master Polling Station Dynamic records as CSV
   * Returns all records without pagination for download purposes
   */
  downloadMasterPollingStationDynamicRecords = asyncHandler(async (req: Request, res: Response) => {
    try {
      const records = await this.masterPollingStationDynamicService.getAllMasterPollingStationDynamicRecords();

      // Convert to CSV format with new column sequence
      const csvHeaders = [
        'id',
        'ac_code',
        'round_code',
        'round_name',
        'lot_no',
        'ac_lot',
        'polling_station_no',
        'polling_station_name',
        'polling_station_name_l2',
        'gps',
        'gps_lat',
        'gps_lng',
        'booster',
        'valid_interview_limit'
      ];

      const csvRows = records.map(record => [
        record.id,
        record.ac_code,
        record.round_code,
        record.round_name || '',
        record.lot_no,
        record.ac_lot,
        record.polling_station_no,
        record.polling_station_name,
        record.polling_station_name_l2 || '',
        record.gps || '',
        record.gps_lat || '',
        record.gps_lng || '',
        record.booster || 0,
        record.valid_interview_limit
      ]);

      // Create CSV content
      const csvContent = [
        csvHeaders.join(','),
        ...csvRows.map(row => row.map(field => `"${field}"`).join(','))
      ].join('\n');

      // Set response headers for file download
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `master-polling-station-dynamic-${timestamp}.csv`;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'no-cache');

      res.send(csvContent);

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to download master polling station dynamic records',
        message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Calculate valid interviews for all polling stations
   * Updates valid_interview count based on interview table
   * POST /api/dashboard/master-polling-station-dynamic/Calculatevalidinterview
   */
  calculateValidInterview = asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await this.masterPollingStationDynamicService.calculateValidInterview();

      res.json({
        success: true,
        data: {
          affected_rows: result.affectedRows,
          message: result.message
        },
        message: result.message,
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    } catch (error) {
      console.error('Error in calculateValidInterview controller:', { error });
      res.status(500).json({
        success: false,
        error: 'Failed to calculate valid interviews',
        message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Upload Master Polling Station Dynamic CSV file
   * POST /api/dashboard/master-polling-station-dynamic/upload
   */
  uploadMasterPollingStationDynamicRecords = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Ensure upload directory exists
      const uploadDir = 'downloads/uploads';
      if (!require('fs').existsSync(uploadDir)) {
        require('fs').mkdirSync(uploadDir, { recursive: true });
      }

      const storage = multer.diskStorage({
        destination: uploadDir,
        filename: (req, file, cb) => {
          // Use temporary filename - will be renamed after getting file ID
          const tempName = `temp_${Date.now()}-${file.originalname}`;
          cb(null, tempName);
        }
      });

      const uploadMiddleware = multer({ storage }).single('file');


      uploadMiddleware(req as any, res as any, async (err: any) => {
        try {
          if (err) {
            console.error('File upload failed', { error: err });
            return res.status(400).json({ success: false, error: 'File upload failed' });
          }

          const file = (req as any).file;
          if (!file) {
            return res.status(400).json({ success: false, error: 'No file provided' });
          }

          // Call service to process upload - pass file object and original filename
          const result = await this.masterPollingStationDynamicService.uploadPSList({
            file_path: file.path,
            uploaded_filename: file.filename,
            uploadDir: uploadDir,
            original_filename: file.originalname,
            uploaded_by: (req as any).user?.id || null
          });

          return res.json({ success: true, data: result, message: 'File processed', timestamp: new Date().toISOString(), requestId: req.headers['x-request-id'] || 'unknown' });
        } catch (e: any) {
          console.error('Error processing uploaded file:', { error: e });
          return res.status(500).json({ success: false, error: 'Failed to process uploaded file', message: e instanceof Error ? e.message : 'Unknown error' });
        }
      });

    } catch (error) {
      console.error('Error in uploadMasterPollingStationDynamicRecords controller:', { error });
      res.status(500).json({ success: false, error: 'Internal server error', timestamp: new Date().toISOString(), requestId: req.headers['x-request-id'] || 'unknown' });
    }
  });

  // download file methods can be added here
  public downloadFile = async (req: Request, res: Response) => {
    try {
      const dto = new DownloadFileDto();
      dto.id = Number(req.params.id);

      const result = await this.masterPollingStationDynamicService.getFile(dto);

      if (!result.success || !result.filePath) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }

      res.setHeader("Content-Disposition", `attachment; filename="${result.downloadName || result.filePath.split('/').pop()}"`);
      res.setHeader("Content-Type", "application/octet-stream");
      return res.download(result.filePath, result.downloadName || undefined);
      logger.info(`File download initiated: ${result.filePath, result.downloadName}`);
    } catch (error: any) {
      console.error('Download error:', error);
      return res.status(500).json({
        success: false,
        message: 'Error downloading file: ' + (error?.message || 'Unknown error')
      });
    }
  };
}
