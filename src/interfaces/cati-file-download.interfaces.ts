/**
 * CATI File Download Interfaces
 * Type definitions for CATI interview file download management
 */

export interface ICatiFileInfo {
  filename: string;
  filepath: string;
  size: number;
  sizeInMB: number;
  createdAt: Date;
  modifiedAt: Date;
  isDirectory: boolean;
}

export interface ICatiFileListResponse {
  success: boolean;
  data: ICatiFileInfo[];
  count: number;
  directory: string;
  timestamp: Date;
}

export interface ICatiFileDownloadResponse {
  success: boolean;
  message: string;
  filename: string;
  filepath: string;
  size: number;
  sizeInMB: number;
  downloadedAt: Date;
}

export interface ICatiDownloadStats {
  totalFiles: number;
  totalSize: number;
  totalSizeInMB: number;
  latestFile?: ICatiFileInfo;
  oldestFile?: ICatiFileInfo;
}

export interface IDownloadDirectory {
  path: string;
  exists: boolean;
}
