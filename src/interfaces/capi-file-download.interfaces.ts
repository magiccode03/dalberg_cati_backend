/**
 * CAPI File Download Interfaces
 * Type definitions for CAPI interview file download management
 */

export interface ICapiFileResponse {
  success: boolean;
  message: string;
  filePath?: string;
}

