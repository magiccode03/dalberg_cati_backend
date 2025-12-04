import type { Request, Response } from 'express';

export interface User {
  id: number;
  unique_id: string;
  email: string;
  first_name: string;
  last_name: string;
  portal_slug?: string;
  role_id?: number;
  is_active: boolean;
  last_login_at?: Date;
  password_changed_at?: Date;
  created_by?: number;
  created_at: Date;
  updated_at: Date;
  password?: string;
  mobile?: string | null;
  agency?: number | null;
  group?: number | null;
  role?: {
    id: number;
    name: string;
    display_name: string;
    level: number;
  };
  phone?: string;
  avatar_url?: string;
  timezone?: string;
  language?: string;
  preferences?: any;
  role_name?: string;
  role_display_name?: string;
  role_level?: number;
}

/**
 * Extended Express Request interface with user and context
 */
export interface AuthenticatedRequest extends Request {
  user?: User;
  requestId?: string;
}

/**
 * GraphQL context interface
 */
export interface GraphQLContext {
  req: AuthenticatedRequest;
  res: Response;
  user?: User;
  requestId: string;
}

/**
 * JWT payload interface
 */
export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

/**
 * API response interface
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  requestId?: string;
}

/**
 * Pagination interface
 */
export interface PaginationInput {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response interface
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * File upload interface
 */
export interface FileUpload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
}

/**
 * Analytics query interface
 */
export interface AnalyticsQuery {
  startDate: string;
  endDate: string;
  metrics: string[];
  dimensions?: string[];
  filters?: Record<string, unknown>;
  groupBy?: string[];
  orderBy?: string;
  limit?: number;
}

/**
 * Real-time event interface
 */
export interface RealtimeEvent {
  type: string;
  payload: Record<string, unknown>;
  timestamp: string;
  userId?: string;
}

/**
 * Cache key interface
 */
export interface CacheKey {
  prefix: string;
  identifier: string;
  version?: string;
}

/**
 * Database transaction interface
 */
export interface DatabaseTransaction {
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

/**
 * Service response interface
 */
export interface ServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Validation error interface
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

/**
 * External API response interface
 */
export interface ExternalApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode: number;
  headers?: Record<string, string>;
}
