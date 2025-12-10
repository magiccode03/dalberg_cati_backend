/**
 * CATI File Download Interfaces
 * Type definitions for CATI interview file download management
 */

export interface ICatiFileResponse {
  success: boolean;
  message: string;
  filePath?: string;
}

