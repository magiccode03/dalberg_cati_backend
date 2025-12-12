/**
 * Download Item Controller
 * Handles download items management API endpoints
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { DownloadItemService } from '@/services/download-item.service';
import {
  CreateDownloadItemDto,
  UpdateDownloadItemDto,
  ListDownloadItemsQueryDto,
  TrackDownloadDto,
  DownloadItemResponseDto,
  ListDownloadItemsResponseDto
} from '@/dto/download-item.dto';
import { asyncHandler } from '@/utils/error-handler';
import { logger } from '@/utils/logger';

/**
 * Download Item Controller
 */
export class DownloadItemController {
  private downloadItemService: DownloadItemService;

  constructor(downloadItemService?: DownloadItemService) {
    this.downloadItemService = downloadItemService || new DownloadItemService();
  }

  /**
   * @swagger
   * /api/download-items:
   *   get:
   *     summary: List download items
   *     description: Get paginated list of download items with optional filters
   *     tags: [Download Items]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 20
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *       - in: query
   *         name: type
   *         schema:
   *           type: string
   *           enum: [CSV, EXCEL, ZIP, JSON, PDF, OTHER]
   *       - in: query
   *         name: survey_type
   *         schema:
   *           type: string
   *           enum: [CAPI, CATI, CAVI, CAPI QC, OTHER]
   *       - in: query
   *         name: status
   *         schema:
   *           type: integer
   *           enum: [0, 1]
   *     responses:
   *       200:
   *         description: Download items retrieved successfully
   */
  public listItems = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query as unknown as ListDownloadItemsQueryDto;
      const filters = {
        search: query.search,
        type: query.type,
        survey_type: query.survey_type,
        status: query.status
      };
      const pagination = {
        page: query.page || 1,
        limit: query.limit || 20
      };

      const result = await this.downloadItemService.listItems(filters, pagination);

      const response: ListDownloadItemsResponseDto = {
        data: result.data.map(this.mapItemToResponse),
        pagination: result.pagination
      };

      return ResponseHelper.success(res, response, 'Download items retrieved successfully');
    } catch (error) {
      next(error);
    }
  });

  /**
   * @swagger
   * /api/download-items/{id}:
   *   get:
   *     summary: Get download item by ID
   *     description: Get a single download item by its ID
   *     tags: [Download Items]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Download item retrieved successfully
   *       404:
   *         description: Download item not found
   */
  public getItemById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return ResponseHelper.error(res, 'Invalid download item ID', 400);
      }

      const item = await this.downloadItemService.getItemById(id);
      return ResponseHelper.success(res, this.mapItemToResponse(item), 'Download item retrieved successfully');
    } catch (error) {
      next(error);
    }
  });

  /**
   * @swagger
   * /api/download-items:
   *   post:
   *     summary: Create download item
   *     description: Create a new download item (requires Portal Admin role)
   *     tags: [Download Items]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - title
   *               - api
   *               - type
   *             properties:
   *               title:
   *                 type: string
   *               description:
   *                 type: string
   *               api:
   *                 type: object
   *                 properties:
   *                   url:
   *                     type: string
   *                   method:
   *                     type: string
   *                     enum: [GET, POST, PUT, DELETE]
   *                   params:
   *                     type: object
   *               type:
   *                 type: string
   *                 enum: [CSV, EXCEL, ZIP, JSON, PDF, OTHER]
   *               survey_type:
   *                 type: string
   *                 enum: [CAPI, CATI, CAVI, CAPI QC, OTHER]
   *               status:
   *                 type: integer
   *                 enum: [0, 1]
   *               sortOrder:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Download item created successfully
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden - Insufficient permissions
   */
  public createItem = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const data = req.body as CreateDownloadItemDto;
      const userId = req.user?.id?.toString() || '';

      const item = await this.downloadItemService.createItem(
        {
          title: data.title,
          description: data.description || null,
          api: data.api,
          type: data.type,
          survey_type: data.survey_type,
          status: data.status ?? 1,
          sortOrder: data.sortOrder ?? 0,
          createdBy: userId
        },
        userId
      );

      return ResponseHelper.success(res, this.mapItemToResponse(item), 'Download item created successfully', 201);
    } catch (error) {
      next(error);
    }
  });

  /**
   * @swagger
   * /api/download-items/{id}:
   *   put:
   *     summary: Update download item
   *     description: Update an existing download item (requires Portal Admin role)
   *     tags: [Download Items]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               title:
   *                 type: string
   *               description:
   *                 type: string
   *               api:
   *                 type: object
   *               type:
   *                 type: string
   *                 enum: [CSV, EXCEL, ZIP, JSON, PDF, OTHER]
   *               survey_type:
   *                 type: string
   *                 enum: [CAPI, CATI, CAVI, CAPI QC, OTHER]
   *               status:
   *                 type: integer
   *                 enum: [0, 1]
   *               sortOrder:
   *                 type: integer
   *     responses:
   *       200:
   *         description: Download item updated successfully
   *       400:
   *         description: Invalid request data
   *       404:
   *         description: Download item not found
   */
  public updateItem = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return ResponseHelper.error(res, 'Invalid download item ID', 400);
      }

      const data = req.body as UpdateDownloadItemDto;
      const userId = req.user?.id?.toString() || '';

      const updateData: any = {};
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.api !== undefined) updateData.api = data.api;
      if (data.type !== undefined) updateData.type = data.type;
      if (data.survey_type !== undefined) updateData.survey_type = data.survey_type;
      if (data.status !== undefined) updateData.status = data.status;
      if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

      const item = await this.downloadItemService.updateItem(id, updateData, userId);
      return ResponseHelper.success(res, this.mapItemToResponse(item), 'Download item updated successfully');
    } catch (error) {
      next(error);
    }
  });

  /**
   * @swagger
   * /api/download-items/{id}:
   *   delete:
   *     summary: Delete download item
   *     description: Delete a download item (requires Portal Admin role)
   *     tags: [Download Items]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Download item deleted successfully
   *       404:
   *         description: Download item not found
   */
  public deleteItem = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return ResponseHelper.error(res, 'Invalid download item ID', 400);
      }

      const userId = req.user?.id?.toString() || '';
      await this.downloadItemService.deleteItem(id, userId);
      return ResponseHelper.success(res, null, 'Download item deleted successfully');
    } catch (error) {
      next(error);
    }
  });

  /**
   * @swagger
   * /api/download-items/{id}/track:
   *   post:
   *     summary: Track download
   *     description: Track a download event for analytics
   *     tags: [Download Items]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               ipAddress:
   *                 type: string
   *               userAgent:
   *                 type: string
   *     responses:
   *       200:
   *         description: Download tracked successfully
   *       404:
   *         description: Download item not found
   */
  public trackDownload = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return ResponseHelper.error(res, 'Invalid download item ID', 400);
      }

      const data = req.body as TrackDownloadDto;
      const userId = req.user?.id?.toString();
      const userRole = req.user?.role_name;
      const ipAddress = data.ipAddress || req.ip || req.socket.remoteAddress;
      const userAgent = data.userAgent || req.get('user-agent');

      const tracking = await this.downloadItemService.trackDownload(
        id,
        userId,
        userRole,
        ipAddress,
        userAgent
      );

      return ResponseHelper.success(res, tracking, 'Download tracked successfully');
    } catch (error) {
      next(error);
    }
  });

  /**
   * Map download item to response DTO
   */
  private mapItemToResponse(item: any): DownloadItemResponseDto {
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      api: {
        url: item.api.url,
        method: item.api.method,
        params: item.api.params
      },
      type: item.type,
      survey_type: item.survey_type,
      status: item.status,
      sortOrder: item.sortOrder,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt
    };
  }
}

