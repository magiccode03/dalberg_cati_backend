import { z } from 'zod';

/**
 * File upload schema
 */
export const fileUploadSchema = z.object({
  fieldname: z.string().min(1),
  originalname: z.string().min(1),
  encoding: z.string(),
  mimetype: z.string().min(1),
  size: z.number().int().min(1),
  destination: z.string().optional(),
  filename: z.string().min(1),
  path: z.string().optional(),
});

/**
 * Multiple file upload schema
 */
export const multipleFileUploadSchema = z.object({
  files: z.array(fileUploadSchema).min(1, 'At least one file is required'),
  category: z.string().min(1).max(50).optional(),
  description: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * File metadata schema
 */
export const fileMetadataSchema = z.object({
  filename: z.string().min(1),
  originalName: z.string().min(1),
  mimetype: z.string().min(1),
  size: z.number().int().min(1),
  category: z.string().min(1).max(50).optional(),
  description: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
  uploadedBy: z.string().uuid().optional(),
  uploadedAt: z.string().datetime().optional(),
});

/**
 * File search schema
 */
export const fileSearchSchema = z.object({
  query: z.string().optional(),
  category: z.string().optional(),
  mimetype: z.string().optional(),
  tags: z.array(z.string()).optional(),
  uploadedBy: z.string().uuid().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  sortBy: z.enum(['filename', 'uploadedAt', 'size', 'mimetype']).default('uploadedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

/**
 * File update schema
 */
export const fileUpdateSchema = z.object({
  filename: z.string().min(1).optional(),
  category: z.string().min(1).max(50).optional(),
  description: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * File deletion schema
 */
export const fileDeletionSchema = z.object({
  fileIds: z.array(z.string().uuid()).min(1, 'At least one file ID is required'),
  permanent: z.boolean().default(false),
});

/**
 * File download schema
 */
export const fileDownloadSchema = z.object({
  fileId: z.string().uuid(),
  asAttachment: z.boolean().default(true),
});

/**
 * File sharing schema
 */
export const fileSharingSchema = z.object({
  fileId: z.string().uuid(),
  shareWith: z.array(z.string().email()).min(1, 'At least one email is required'),
  permissions: z.enum(['read', 'write', 'admin']).default('read'),
  expiresAt: z.string().datetime().optional(),
});

/**
 * Type exports
 */
export type FileUploadInput = z.infer<typeof fileUploadSchema>;
export type MultipleFileUploadInput = z.infer<typeof multipleFileUploadSchema>;
export type FileMetadataInput = z.infer<typeof fileMetadataSchema>;
export type FileSearchInput = z.infer<typeof fileSearchSchema>;
export type FileUpdateInput = z.infer<typeof fileUpdateSchema>;
export type FileDeletionInput = z.infer<typeof fileDeletionSchema>;
export type FileDownloadInput = z.infer<typeof fileDownloadSchema>;
export type FileSharingInput = z.infer<typeof fileSharingSchema>;
