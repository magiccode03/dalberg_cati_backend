/**
 * Download Item Interfaces
 * Type definitions for download items management
 */

export interface IDownloadItemApi {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: Record<string, any> | string | null;
}

export interface IDownloadItem {
  id: number;
  title: string;
  description: string | null;
  api: IDownloadItemApi;
  type: 'CSV' | 'EXCEL' | 'ZIP' | 'JSON' | 'PDF' | 'OTHER';
  survey_type: 'CAPI' | 'CATI' | 'CAVI' | 'CAPI_QC' | 'OTHER';
  status: number; // 1 = active, 0 = inactive
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string | null;
}

export interface IDownloadItemFilters {
  search?: string;
  type?: 'CSV' | 'EXCEL' | 'ZIP' | 'JSON' | 'PDF' | 'OTHER';
  survey_type: 'CAPI' | 'CATI' | 'CAVI' | 'CAPI_QC' | 'OTHER';
  status?: number; // 1 = active, 0 = inactive
}

export interface IDownloadItemPagination {
  page: number;
  limit: number;
}

export interface IPaginatedDownloadItems {
  data: IDownloadItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface IDownloadTracking {
  id: number;
  downloadItemId: number;
  userId?: string | null;
  userRole?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  downloadedAt: Date;
}

export interface IDownloadItemRepository {
  findAll(filters: IDownloadItemFilters, pagination: IDownloadItemPagination): Promise<IPaginatedDownloadItems>;
  findById(id: number): Promise<IDownloadItem | null>;
  create(data: Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<IDownloadItem>;
  update(id: number, data: Partial<Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>>): Promise<IDownloadItem>;
  delete(id: number): Promise<void>;
  trackDownload(trackingData: Omit<IDownloadTracking, 'id' | 'downloadedAt'>): Promise<IDownloadTracking>;
}

export interface IDownloadItemService {
  listItems(filters: IDownloadItemFilters, pagination: IDownloadItemPagination): Promise<IPaginatedDownloadItems>;
  getItemById(id: number): Promise<IDownloadItem>;
  createItem(data: Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>, userId: string): Promise<IDownloadItem>;
  updateItem(id: number, data: Partial<Omit<IDownloadItem, 'id' | 'createdAt' | 'updatedAt'>>, userId: string): Promise<IDownloadItem>;
  deleteItem(id: number, userId: string): Promise<void>;
  trackDownload(itemId: number, userId?: string, userRole?: string, ipAddress?: string, userAgent?: string): Promise<IDownloadTracking>;
}

