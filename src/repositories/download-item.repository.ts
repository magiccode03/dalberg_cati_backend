/**
 * Download Item Repository
 * Data access layer for download items management
 */

import { BaseRepository } from './base.repository';
import { logger } from '@/utils/logger';
import { executeQuery, executeQueryOne, executeInsert, executeUpdate, executeDelete } from '@/database/mysql';
import {
  IDownloadItemRepository,
  IDownloadItem,
  IDownloadItemFilters,
  IDownloadItemPagination,
  IPaginatedDownloadItems,
  IDownloadTracking
} from '@/interfaces/download-item.interfaces';

const DB_NAME = 'cv_fullstack_main';

export class DownloadItemRepository extends BaseRepository implements IDownloadItemRepository {
  /**
   * Find all download items with filters and pagination
   */
  async findAll(filters: IDownloadItemFilters, pagination: IDownloadItemPagination): Promise<IPaginatedDownloadItems> {
    try {
      const { page, limit } = pagination;
      const offset = (page - 1) * limit;

      // Build WHERE clause
      const whereConditions: string[] = [];
      const params: any[] = [];

      if (filters.search) {
        whereConditions.push('(title LIKE ? OR description LIKE ?)');
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm);
      }

      if (filters.type) {
        whereConditions.push('type = ?');
        params.push(filters.type);
      }

      if (filters.survey_type) {
        whereConditions.push('survey_type = ?');
        params.push(filters.survey_type);
      }

      if (filters.status !== undefined) {
        whereConditions.push('status = ?');
        params.push(filters.status);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total count
      const countQuery = `SELECT COUNT(*) as total FROM ${DB_NAME}.download_items ${whereClause}`;
      const countResult = await executeQueryOne<{ total: number }>(countQuery, params);
      const total = countResult?.total || 0;

      // Get items with pagination
      const itemsQuery = `
        SELECT 
          id,
          title,
          description,
          api_url,
          api_method,
          api_params,
          type,
          survey_type,
          status,
          sort_order,
          created_by,
          created_at,
          updated_at
        FROM ${DB_NAME}.download_items
        ${whereClause}
        ORDER BY sort_order ASC, created_at DESC
        LIMIT ? OFFSET ?
      `;

      const items = await executeQuery<any>(itemsQuery, [...params, limit, offset]);

      return {
        data: items.map(this.mapItemFromDB),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      this.handleDatabaseError(error, 'findAll');
    }
  }

  /**
   * Find download item by ID
   */
  async findById(id: number): Promise<IDownloadItem | null> {
    try {
      const query = `
        SELECT 
          id,
          title,
          description,
          api_url,
          api_method,
          api_params,
          type,
          survey_type,
          status,
          sort_order,
          created_by,
          created_at,
          updated_at
        FROM ${DB_NAME}.download_items
        WHERE id = ?
      `;

      const item = await executeQueryOne<any>(query, [id]);
      return item ? this.mapItemFromDB(item) : null;
    } catch (error) {
      this.handleDatabaseError(error, 'findById');
    }
  }

  /**
   * Create new download item
   */
  async create(data: Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<IDownloadItem> {
    try {
      const query = `
        INSERT INTO ${DB_NAME}.download_items (
          title,
          description,
          api_url,
          api_method,
          api_params,
          type,
          survey_type,
          status,
          sort_order,
          created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const apiParams = data.api.params ? JSON.stringify(data.api.params) : null;

      const result = await executeInsert(query, [
        data.title,
        data.description || null,
        data.api.url,
        data.api.method,
        apiParams,
        data.type,
        data.survey_type,
        data.status,
        data.sortOrder || 0,
        data.createdBy || null
      ]);

      const createdItem = await this.findById(result.insertId);
      if (!createdItem) {
        throw new Error('Failed to retrieve created download item');
      }

      return createdItem;
    } catch (error) {
      this.handleDatabaseError(error, 'create');
    }
  }

  /**
   * Update download item
   */
  async update(id: number, data: Partial<Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>>): Promise<IDownloadItem> {
    try {
      const updateFields: string[] = [];
      const updateParams: any[] = [];

      if (data.title !== undefined) {
        updateFields.push('title = ?');
        updateParams.push(data.title);
      }

      if (data.description !== undefined) {
        updateFields.push('description = ?');
        updateParams.push(data.description);
      }

      if (data.api) {
        updateFields.push('api_url = ?');
        updateParams.push(data.api.url);
        updateFields.push('api_method = ?');
        updateParams.push(data.api.method);
        updateFields.push('api_params = ?');
        updateParams.push(data.api.params ? JSON.stringify(data.api.params) : null);
      }

      if (data.type !== undefined) {
        updateFields.push('type = ?');
        updateParams.push(data.type);
      }

      if (data.survey_type !== undefined) {
        updateFields.push('survey_type = ?');
        updateParams.push(data.survey_type);
      }

      if (data.status !== undefined) {
        updateFields.push('status = ?');
        updateParams.push(data.status);
      }

      if (data.sortOrder !== undefined) {
        updateFields.push('sort_order = ?');
        updateParams.push(data.sortOrder);
      }

      if (updateFields.length === 0) {
        const existingItem = await this.findById(id);
        if (!existingItem) {
          throw new Error('Download item not found');
        }
        return existingItem;
      }

      const query = `
        UPDATE ${DB_NAME}.download_items
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      await executeUpdate(query, [...updateParams, id]);

      const updatedItem = await this.findById(id);
      if (!updatedItem) {
        throw new Error('Failed to retrieve updated download item');
      }

      return updatedItem;
    } catch (error) {
      this.handleDatabaseError(error, 'update');
    }
  }

  /**
   * Delete download item
   */
  async delete(id: number): Promise<void> {
    try {
      const query = `DELETE FROM ${DB_NAME}.download_items WHERE id = ?`;
      await executeDelete(query, [id]);
    } catch (error) {
      this.handleDatabaseError(error, 'delete');
    }
  }

  /**
   * Track download event
   */
  async trackDownload(trackingData: Omit<IDownloadTracking, 'id' | 'downloadedAt'>): Promise<IDownloadTracking> {
    try {
      const query = `
        INSERT INTO ${DB_NAME}.download_tracking (
          download_item_id,
          user_id,
          user_role,
          ip_address,
          user_agent
        ) VALUES (?, ?, ?, ?, ?)
      `;

      const result = await executeInsert(query, [
        trackingData.downloadItemId,
        trackingData.userId || null,
        trackingData.userRole || null,
        trackingData.ipAddress || null,
        trackingData.userAgent || null
      ]);

      const tracking = await executeQueryOne<any>(
        `SELECT * FROM ${DB_NAME}.download_tracking WHERE id = ?`,
        [result.insertId]
      );

      return {
        id: tracking.id,
        downloadItemId: tracking.download_item_id,
        userId: tracking.user_id,
        userRole: tracking.user_role,
        ipAddress: tracking.ip_address,
        userAgent: tracking.user_agent,
        downloadedAt: tracking.downloaded_at
      };
    } catch (error) {
      this.handleDatabaseError(error, 'trackDownload');
    }
  }

  /**
   * Map database result to IDownloadItem
   */
  private mapItemFromDB(item: any): IDownloadItem {
    let apiParams: Record<string, any> | string | null = null;
    if (item.api_params) {
      try {
        apiParams = typeof item.api_params === 'string' ? JSON.parse(item.api_params) : item.api_params;
      } catch (e) {
        // If parsing fails, treat as string
        apiParams = item.api_params;
      }
    }

    return {
      id: item.id,
      title: item.title,
      description: item.description,
      api: {
        url: item.api_url,
        method: item.api_method,
        params: apiParams
      },
      type: item.type,
      survey_type: item.survey_type,
      status: item.status,
      sortOrder: item.sort_order,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
      createdBy: item.created_by
    };
  }
}

