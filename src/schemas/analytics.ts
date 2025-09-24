import { z } from 'zod';

/**
 * Date range schema
 */
export const dateRangeSchema = z.object({
  startDate: z.string().datetime('Invalid start date format'),
  endDate: z.string().datetime('Invalid end date format'),
}).refine(
  (data) => new Date(data.startDate) < new Date(data.endDate),
  {
    message: 'Start date must be before end date',
    path: ['startDate'],
  }
);

/**
 * Analytics query schema
 */
export const analyticsQuerySchema = z.object({
  startDate: z.string().datetime('Invalid start date format'),
  endDate: z.string().datetime('Invalid end date format'),
  metrics: z.array(z.string()).min(1, 'At least one metric is required'),
  dimensions: z.array(z.string()).optional(),
  filters: z.record(z.unknown()).optional(),
  groupBy: z.array(z.string()).optional(),
  orderBy: z.string().optional(),
  limit: z.number().int().min(1).max(1000).default(100),
}).refine(
  (data) => new Date(data.startDate) < new Date(data.endDate),
  {
    message: 'Start date must be before end date',
    path: ['startDate'],
  }
);

/**
 * Real-time analytics subscription schema
 */
export const realtimeAnalyticsSchema = z.object({
  metrics: z.array(z.string()).min(1, 'At least one metric is required'),
  dimensions: z.array(z.string()).optional(),
  filters: z.record(z.unknown()).optional(),
  updateInterval: z.number().int().min(1000).max(60000).default(5000), // 1-60 seconds
});

/**
 * Data export schema
 */
export const dataExportSchema = z.object({
  query: analyticsQuerySchema,
  format: z.enum(['csv', 'json', 'xlsx']).default('csv'),
  filename: z.string().optional(),
});

/**
 * Dashboard configuration schema
 */
export const dashboardConfigSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  widgets: z.array(z.object({
    id: z.string(),
    type: z.enum(['chart', 'table', 'metric', 'gauge']),
    title: z.string(),
    query: analyticsQuerySchema,
    position: z.object({
      x: z.number().int().min(0),
      y: z.number().int().min(0),
      width: z.number().int().min(1).max(12),
      height: z.number().int().min(1).max(12),
    }),
    config: z.record(z.unknown()).optional(),
  })).min(1, 'At least one widget is required'),
  isPublic: z.boolean().default(false),
});

/**
 * Metric definition schema
 */
export const metricDefinitionSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  type: z.enum(['count', 'sum', 'avg', 'min', 'max', 'distinct']),
  field: z.string().min(1),
  table: z.string().min(1),
  filters: z.record(z.unknown()).optional(),
  aggregation: z.enum(['daily', 'hourly', 'weekly', 'monthly']).default('daily'),
});

/**
 * Dimension definition schema
 */
export const dimensionDefinitionSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  field: z.string().min(1),
  table: z.string().min(1),
  type: z.enum(['string', 'number', 'date', 'boolean']),
  filters: z.record(z.unknown()).optional(),
});

/**
 * Type exports
 */
export type DateRangeInput = z.infer<typeof dateRangeSchema>;
export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
export type RealtimeAnalyticsInput = z.infer<typeof realtimeAnalyticsSchema>;
export type DataExportInput = z.infer<typeof dataExportSchema>;
export type DashboardConfigInput = z.infer<typeof dashboardConfigSchema>;
export type MetricDefinitionInput = z.infer<typeof metricDefinitionSchema>;
export type DimensionDefinitionInput = z.infer<typeof dimensionDefinitionSchema>;
