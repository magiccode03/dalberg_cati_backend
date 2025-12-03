/**
 * Download Item Service
 * Business logic layer for download items management
 */

import { BaseService } from './base.service';
import { DownloadItemRepository } from '@/repositories/download-item.repository';
import {
  IDownloadItemService,
  IDownloadItem,
  IDownloadItemFilters,
  IDownloadItemPagination,
  IPaginatedDownloadItems,
  IDownloadTracking
} from '@/interfaces/download-item.interfaces';
import { AppError } from '@/utils/errors';

export class DownloadItemService extends BaseService implements IDownloadItemService {
  private downloadItemRepository: DownloadItemRepository;

  constructor(downloadItemRepository?: DownloadItemRepository) {
    super();
    this.downloadItemRepository = downloadItemRepository || new DownloadItemRepository();
  }

  /**
   * List download items with filters and pagination
   */
  async listItems(filters: IDownloadItemFilters, pagination: IDownloadItemPagination): Promise<IPaginatedDownloadItems> {
    try {
      this.logInfo('Listing download items', { filters, pagination });
      return await this.downloadItemRepository.findAll(filters, pagination);
    } catch (error) {
      this.handleServiceError(error, 'Error listing download items', { filters, pagination });
    }
  }

  /**
   * Get download item by ID
   */
  async getItemById(id: number): Promise<IDownloadItem> {
    try {
      this.logInfo('Getting download item by ID', { id });
      const item = await this.downloadItemRepository.findById(id);
      
      if (!item) {
        throw new AppError('Download item not found', 404);
      }

      return item;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      this.handleServiceError(error, 'Error getting download item', { id });
    }
  }

  /**
   * Create new download item
   */
  async createItem(data: Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>, userId: string): Promise<IDownloadItem> {
    try {
      this.logInfo('Creating download item', { title: data.title, userId });

      // Validate API URL
      this.validateApiUrl(data.api.url);

      // Create item
      const item = await this.downloadItemRepository.create({
        ...data,
        createdBy: userId
      });

      this.logInfo('Download item created successfully', { itemId: item.id });
      return item;
    } catch (error) {
      this.handleServiceError(error, 'Error creating download item', { data, userId });
    }
  }

  /**
   * Update download item
   */
  async updateItem(id: number, data: Partial<Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>>, userId: string): Promise<IDownloadItem> {
    try {
      this.logInfo('Updating download item', { id, userId });

      // Check if item exists
      const existingItem = await this.downloadItemRepository.findById(id);
      if (!existingItem) {
        throw new AppError('Download item not found', 404);
      }

      // Validate API URL if provided
      if (data.api?.url) {
        this.validateApiUrl(data.api.url);
      }

      // Update item
      const updatedItem = await this.downloadItemRepository.update(id, data);

      this.logInfo('Download item updated successfully', { itemId: id });
      return updatedItem;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      this.handleServiceError(error, 'Error updating download item', { id, data, userId });
    }
  }

  /**
   * Delete download item
   */
  async deleteItem(id: number, userId: string): Promise<void> {
    try {
      this.logInfo('Deleting download item', { id, userId });

      // Check if item exists
      const existingItem = await this.downloadItemRepository.findById(id);
      if (!existingItem) {
        throw new AppError('Download item not found', 404);
      }

      // Delete item
      await this.downloadItemRepository.delete(id);

      this.logInfo('Download item deleted successfully', { itemId: id });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      this.handleServiceError(error, 'Error deleting download item', { id, userId });
    }
  }

  /**
   * Track download event
   */
  async trackDownload(
    itemId: number,
    userId?: string,
    userRole?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<IDownloadTracking> {
    try {
      this.logInfo('Tracking download', { itemId, userId });

      // Verify item exists
      const item = await this.downloadItemRepository.findById(itemId);
      if (!item) {
        throw new AppError('Download item not found', 404);
      }

      // Track download
      const tracking = await this.downloadItemRepository.trackDownload({
        downloadItemId: itemId,
        userId: userId || null,
        userRole: userRole || null,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null
      });

      this.logInfo('Download tracked successfully', { trackingId: tracking.id });
      return tracking;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      this.handleServiceError(error, 'Error tracking download', { itemId, userId });
    }
  }

  /**
   * Validate API URL
   */
  private validateApiUrl(url: string): void {
    if (!url) {
      throw new AppError('API URL is required', 400);
    }

    // Allow relative URLs (recommended)
    if (url.startsWith('/')) {
      return;
    }

    // Allow absolute URLs but validate format
    try {
      const urlObj = new URL(url);
      // Only allow http and https protocols
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        throw new AppError('Invalid API URL protocol. Only http and https are allowed', 400);
      }
    } catch (e) {
      throw new AppError('Invalid API URL format', 400);
    }
  }
}

