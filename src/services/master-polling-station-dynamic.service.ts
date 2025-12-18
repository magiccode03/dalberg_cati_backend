/**
 * Master Polling Station Dynamic Service
 * 
 * Business logic layer for Master Polling Station Dynamic operations
 */

import { logger } from '@/utils/logger';
import {
  IMasterPollingStationDynamic,
  IMasterPollingStationDynamicSearch,
  IMasterPollingStationDynamicList,
  IMasterPollingStationDynamicFilters,
  IMasterPollingStationDynamicService,
  IMasterPollingStationDynamicRepository,
  IMasterPollingStationDynamicLogsSearch,
  IMasterPollingStationDynamicListLogs,
  ICapiFileResponse
} from '@/interfaces/master-polling-station-dynamic.interfaces';
import { DownloadFileDto } from '@/dto/master-polling-station-dynamic.dto';
import { MasterPollingStationDynamicRepository } from '@/repositories/master-polling-station-dynamic.repository';
import * as fs from 'fs';
import * as path from 'path';

export class MasterPollingStationDynamicService implements IMasterPollingStationDynamicService {
  constructor(private masterPollingStationDynamicRepository: MasterPollingStationDynamicRepository) { }

  async getMasterPollingStationDynamicList(searchParams: IMasterPollingStationDynamicSearch): Promise<IMasterPollingStationDynamicList> {
    try {
      // Set default pagination values
      const params = {
        page: 1,
        limit: 20,
        ...searchParams
      };

      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicList(params);
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicList service:', { error, searchParams });
      throw error;
    }
  }


  async getMasterPollingStationDynamicListUploadLogs(searchParams: IMasterPollingStationDynamicLogsSearch): Promise<IMasterPollingStationDynamicListLogs> {
    try {
      // Set default pagination values
      const params = {
        page: 1,
        limit: 20,
        ...searchParams
      };

      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicListUploadLogs(params);
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicList service:', { error, searchParams });
      throw error;
    }
  }

  async getMasterPollingStationDynamicFilters(): Promise<IMasterPollingStationDynamicFilters> {
    try {
      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicFilters();
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicFilters service:', { error });
      throw error;
    }
  }

  async getMasterPollingStationDynamicSearch(searchParams: { polling_station_no?: string, polling_station_name?: string, ac_code?: number, page: number, limit: number }): Promise<IMasterPollingStationDynamicList> {
    try {
      // Set default pagination values
      const params = {
        page: 1,
        limit: 20,
        ...searchParams
      };

      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicSearch(params);
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicSearch service:', { error, searchParams });
      throw error;
    }
  }

  async getMasterPollingStationDynamicForUpdate(id: number): Promise<IMasterPollingStationDynamic & { id: number } | null> {
    try {
      return await this.masterPollingStationDynamicRepository.getMasterPollingStationDynamicForUpdate(id);
    } catch (error) {
      logger.error('Error in getMasterPollingStationDynamicForUpdate service:', { error, id });
      throw error;
    }
  }

  async updateMasterPollingStationDynamic(id: number, updateData: {
    polling_station_name?: string;
    polling_station_name_l2?: string;
    polling_station_location?: string;
    valid_interview_limit?: number;
  }): Promise<boolean> {
    try {
      return await this.masterPollingStationDynamicRepository.updateMasterPollingStationDynamic(id, updateData);
    } catch (error) {
      logger.error('Error in updateMasterPollingStationDynamic service:', { error, id, updateData });
      throw error;
    }
  }

  async getAllMasterPollingStationDynamicRecords(): Promise<IMasterPollingStationDynamic[]> {
    try {
      logger.info('Getting all master polling station dynamic records for download');
      const records = await this.masterPollingStationDynamicRepository.getAllMasterPollingStationDynamicRecords();
      logger.info('Retrieved all master polling station dynamic records', { count: records.length });
      return records;
    } catch (error) {
      logger.error('Error in getAllMasterPollingStationDynamicRecords service:', { error });
      throw error;
    }
  }

  async calculateValidInterview(): Promise<{ affectedRows: number; message: string }> {
    try {
      logger.info('Calculating valid interviews for all polling stations');
      const result = await this.masterPollingStationDynamicRepository.calculateValidInterview();
      logger.info('Valid interview calculation completed', { affectedRows: result.affectedRows });
      return {
        affectedRows: result.affectedRows,
        message: 'Polling Station wise Interview Calculated Successfully!'
      };
    } catch (error) {
      logger.error('Error in calculateValidInterview service:', { error });
      throw error;
    }
  }

  async uploadPSList(data: { file_path: string; uploaded_filename?: string; uploadDir?: string; original_filename?: string; uploaded_by?: number | null }): Promise<{ imported: number; skipped: number; errors: string[] }> {
    try {
      const executeStartAt = new Date();

      const filePath = data.file_path;
      if (!fs.existsSync(filePath)) {
        throw new Error('File not found');
      }

      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').filter(l => l.trim());
      if (lines.length < 2) {
        throw new Error('No valid records found in file');
      }

      // Parse CSV headers using proper CSV parsing (handle quoted fields)
      const csvHeaders = this.parseCSVLine(lines[0]);
      logger.info('CSV headers extracted', { csvHeaders, headerCount: csvHeaders.length });

      // Get database column names dynamically
      const dbColumns = await this.masterPollingStationDynamicRepository.getDatabaseColumnNames();
      logger.info('Database columns retrieved', { dbColumns, columnCount: dbColumns.length });

      // Validate and map headers
      const { validColumns, unmappedCsvColumns, missingDbColumns } =
        this.masterPollingStationDynamicRepository.validateAndMapHeaders(csvHeaders, dbColumns);

      logger.info('CSV header validation complete', {
        validColumns,
        unmappedCsvColumns,
        missingDbColumns,
        totalCsvColumns: csvHeaders.length,
        totalDbColumns: dbColumns.length
      });

      // Warn about unmapped columns
      if (unmappedCsvColumns.length > 0) {
        logger.warn('CSV columns not found in database (will be ignored)', { unmappedCsvColumns });
      }

      // Parse records with validated headers using proper CSV parsing
      const records: any[] = [];
      const skippedLines: string[] = [];
      for (let i = 1; i < lines.length; i++) {
        try {
          const values = this.parseCSVLine(lines[i]);

          if (values.length !== csvHeaders.length) {
            skippedLines.push(`Line ${i + 1}: expected ${csvHeaders.length} columns, got ${values.length}`);
            // Pad or trim to match header count
            while (values.length < csvHeaders.length) values.push('');
            values.length = csvHeaders.length;
          }

          const rec: any = {};
          csvHeaders.forEach((csvHeader, idx) => {
            // Only include valid columns (that exist in database)
            const csvHeaderLower = csvHeader.toLowerCase();
            const dbColumn = validColumns.find(col => col.toLowerCase() === csvHeaderLower);

            if (dbColumn) {
              const val = values[idx] ? values[idx].trim() : '';
              // Use actual DB column name (with correct casing) as key
              rec[dbColumn] = val === '' ? null : val;
            }
            // Skip unmapped CSV columns
          });

          records.push(rec);
        } catch (parseError) {
          logger.warn(`Failed to parse CSV line ${i + 1}`, { error: parseError });
          skippedLines.push(`Line ${i + 1}: parse error`);
        }
      }

      if (skippedLines.length > 0) {
        logger.warn('CSV parsing: Some lines had issues', {
          skippedCount: skippedLines.length,
          firstFewWarnings: skippedLines.slice(0, 5)
        });
      }

      if (records.length === 0) {
        throw new Error('No valid records found in file');
      }

      // Use original filename if provided, otherwise basename of file path
      const originalName = data.original_filename || path.basename(filePath);
      const stats = fs.statSync(filePath);
      const fileSize = stats.size;

      // Database filename (clean name without ID prefix)
      // const dbFileName = `polingstation_${originalName}`;
      const dbFileName = `polingstation_${Date.now()}-${originalName}`;


      // First insert with database filename to get file ID
      let fileId = await this.masterPollingStationDynamicRepository.insertUploadFile(
        dbFileName,
        'csv',
        data.uploaded_by || null,
        fileSize,
        records.length
      );

      // Physical filename (with ID prefix for easy file identification on disk)
      if (data.uploadDir && data.uploaded_filename) {
        const oldPath = filePath;
        const uploadedFileName = `${fileId}_polingstation_${Date.now()}-${originalName}`;
        const newPath = path.join(data.uploadDir, uploadedFileName);

        try {
          fs.renameSync(oldPath, newPath);
          logger.info('File renamed with ID prefix', {
            oldPath,
            newPath,
            fileId,
            dbFileName,
            uploadedFileName
          });
        } catch (renameError) {
          logger.error('Failed to rename file', { error: renameError, oldPath, newPath });
          throw new Error(`Failed to rename uploaded file: ${renameError instanceof Error ? renameError.message : String(renameError)}`);
        }
      }

      // Pass validated column mapping to processUploadRows
      const processResult = await this.masterPollingStationDynamicRepository.processUploadRows(fileId, records, { validColumns });

      // Capture upload end time
      const executeEndAt = new Date();

      const summary = {
        total_rows: records.length,
        inserted: processResult.inserted,
        updated: processResult.updated,
        skipped: processResult.skipped,
        errors: processResult.errors,
        rows: processResult.logs,
        header_mapping: {
          valid_columns: validColumns,
          unmapped_csv_columns: unmappedCsvColumns,
          db_columns_not_updated: missingDbColumns
        },
        execution_time_ms: executeEndAt.getTime() - executeStartAt.getTime()
      };

      // Pass both start and end timestamps to insertUploadFileLog
      await this.masterPollingStationDynamicRepository.insertUploadFileLog(
        fileId,
        summary,
        processResult.errors.length > 0 ? 3 : 2,
        executeStartAt,
        executeEndAt
      );

      // Set status based on whether there were ANY errors
      // status 2 = success (no errors), status 3 = failed (has errors)
      const status = processResult.errors.length > 0 ? 3 : 2;
      await this.masterPollingStationDynamicRepository.updateUploadFileStatus(fileId, status, records.length, fileSize);

      return { imported: processResult.inserted, skipped: processResult.skipped, errors: processResult.errors };
    } catch (error) {
      logger.error('Error in uploadPSList master service:', {
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
        data
      });
      throw error;
    }
  }

  /**
   * Parse a CSV line properly, handling quoted fields with commas inside
   * Handles both quoted and unquoted fields
   */
  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (insideQuotes && nextChar === '"') {
          // Double quote "" means escaped quote
          current += '"';
          i++; // Skip next quote
        } else {
          // Toggle quote mode
          insideQuotes = !insideQuotes;
        }
      } else if (char === ',' && !insideQuotes) {
        // End of field
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    // Add last field
    if (current || result.length > 0) {
      result.push(current.trim());
    }

    return result;
  }


  public async getFile(dto: DownloadFileDto): Promise<ICapiFileResponse> {

    const record = await this.masterPollingStationDynamicRepository
      .findById(dto.id);

    if (!record) {
      return {
        success: false,
        message: "Upload record not found"
      };
    }

    const fileInfo = this.masterPollingStationDynamicRepository.findUploadedFileByIdSync(dto.id);

    if (!fileInfo) {
      return {
        success: false,
        message: `File not found for upload ID: ${dto.id}`
      };
    }

    const downloadName = record.file_name || fileInfo.fileName
      .replace(/^\d+_/, '')          // remove "26_"
      .replace(/^\d+-/, '')          // remove "1765952170725-"
      .replace(/\s*\(\d+\)/g, '');   // remove "(1)"
    logger.info('Generated download filename', { downloadName });
    return {
      success: true,
      message: "File located successfully",
      filePath: fileInfo.filePath,
      downloadName
    };
  }



}
