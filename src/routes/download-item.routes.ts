/**
 * Download Item Routes
 * API routes for download items management
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery, validateBody } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { DownloadItemController } from '@/controllers/download-item.controller';
import {
  CreateDownloadItemDto,
  UpdateDownloadItemDto,
  ListDownloadItemsQueryDto,
  TrackDownloadDto
} from '@/dto/download-item.dto';

const router = Router();
const downloadItemController = new DownloadItemController();

/**
 * @swagger
 * tags:
 *   name: Download Items
 *   description: Download items management APIs
 */

/**
 * GET /api/download-items
 * List download items with filters and pagination
 */
router.get(
  '/',
  requireAuthMiddleware,
  validateQuery(ListDownloadItemsQueryDto),
  downloadItemController.listItems
);

/**
 * GET /api/download-items/:id
 * Get download item by ID
 */
router.get(
  '/:id',
  requireAuthMiddleware,
  downloadItemController.getItemById
);

/**
 * POST /api/download-items
 * Create new download item (requires Portal Admin role)
 */
router.post(
  '/',
  requireAuthMiddleware,
  validateBody(CreateDownloadItemDto),
  downloadItemController.createItem
);

/**
 * PUT /api/download-items/:id
 * Update download item (requires Portal Admin role)
 */
router.put(
  '/:id',
  requireAuthMiddleware,
  validateBody(UpdateDownloadItemDto),
  downloadItemController.updateItem
);

/**
 * DELETE /api/download-items/:id
 * Delete download item (requires Portal Admin role)
 */
router.delete(
  '/:id',
  requireAuthMiddleware,
  downloadItemController.deleteItem
);

/**
 * POST /api/download-items/:id/track
 * Track download event
 */
router.post(
  '/:id/track',
  requireAuthMiddleware,
  validateBody(TrackDownloadDto),
  downloadItemController.trackDownload
);

export default router;

