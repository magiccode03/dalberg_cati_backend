/**
 * Master Polling Station Dynamic Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for polling station dynamic functionality
 */

import {
  IMasterPollingStationDynamicService,
  IMasterPollingStationDynamicResponse,
  IMasterPollingStationDynamicListResponse,
  IMasterPollingStationDynamicSearchFilters,
  ICreateMasterPollingStationDynamic,
  IUpdateMasterPollingStationDynamic,
  IBulkUpdateMasterPollingStationDynamic,
  IBulkDeleteMasterPollingStationDynamic,
  ICalculateValidInterview,
  IDownloadPSList,
  IUploadPSList,
  IMasterPollingStationDynamic,
  IPaginationInfo
} from '@/interfaces/polling-station-dynamic.interfaces';
import { MasterPollingStationDynamicRepository } from '@/repositories/polling-station-dynamic.repository';
import { BaseService } from './base.service';
import { MessageHelper } from '@/constants/messages';
import * as fs from 'fs';
import * as path from 'path';
// CSV functionality will be implemented using basic file operations

export class MasterPollingStationDynamicService extends BaseService implements IMasterPollingStationDynamicService {
  private pollingStationDynamicRepository: MasterPollingStationDynamicRepository;

  constructor() {
    super();
    this.pollingStationDynamicRepository = new MasterPollingStationDynamicRepository();
  }

  async findAll(filters: IMasterPollingStationDynamicSearchFilters): Promise<IMasterPollingStationDynamicListResponse> {
    try {
      this.logInfo('Getting polling station dynamic list', { filters });
      
      const { data, total } = await this.pollingStationDynamicRepository.findAll(filters);
      const { page = 1, limit = 20 } = filters;
      
      const totalPages = Math.ceil(total / limit);
      const pagination: IPaginationInfo = {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };

      // Enhance data with computed fields
      const enhancedData = data.map(record => this.enhanceRecord(record));

      this.logInfo('Polling station dynamic list retrieved successfully', {
        total,
        page,
        limit,
        totalPages
      });

      return {
        data: enhancedData,
        pagination,
        filters
      };
    } catch (error) {
      this.handleServiceError(error, 'findAll');
    }
  }

  async findById(id: number): Promise<IMasterPollingStationDynamicResponse | null> {
    try {
      this.logInfo('Getting polling station dynamic by ID', { id });
      
      const record = await this.pollingStationDynamicRepository.findById(id);
      
      if (!record) {
        this.logInfo('Polling station dynamic record not found', { id });
        return null;
      }

      const enhancedRecord = this.enhanceRecord(record);
      
      this.logInfo('Polling station dynamic record retrieved successfully', { id });
      
      return enhancedRecord;
    } catch (error) {
      this.handleServiceError(error, 'findById');
    }
  }

  async create(data: ICreateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamicResponse> {
    try {
      this.logInfo('Creating polling station dynamic record', { data });
      
      // Validate GPS if provided
      if (data.gps && !this.validateGPS(data.gps)) {
        throw new Error('Invalid GPS format. Expected format: "latitude,longitude"');
      }

      const record = await this.pollingStationDynamicRepository.create(data);
      const enhancedRecord = this.enhanceRecord(record);
      
      this.logInfo('Polling station dynamic record created successfully', { id: record.id });
      
      return enhancedRecord;
    } catch (error) {
      this.handleServiceError(error, 'create');
    }
  }

  async update(id: number, data: IUpdateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamicResponse> {
    try {
      this.logInfo('Updating polling station dynamic record', { id, data });
      
      // Check if record exists
      const exists = await this.pollingStationDynamicRepository.exists(id);
      if (!exists) {
        throw new Error('Polling station dynamic record not found');
      }

      // Validate GPS if provided
      if (data.gps && !this.validateGPS(data.gps)) {
        throw new Error('Invalid GPS format. Expected format: "latitude,longitude"');
      }

      const record = await this.pollingStationDynamicRepository.update(id, data);
      const enhancedRecord = this.enhanceRecord(record);
      
      this.logInfo('Polling station dynamic record updated successfully', { id });
      
      return enhancedRecord;
    } catch (error) {
      this.handleServiceError(error, 'update');
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      this.logInfo('Deleting polling station dynamic record', { id });
      
      const deleted = await this.pollingStationDynamicRepository.delete(id);
      
      if (!deleted) {
        throw new Error('Polling station dynamic record not found');
      }
      
      this.logInfo('Polling station dynamic record deleted successfully', { id });
      
      return true;
    } catch (error) {
      this.handleServiceError(error, 'delete');
    }
  }

  async bulkUpdate(data: IBulkUpdateMasterPollingStationDynamic): Promise<{ updated: number; failed: number }> {
    try {
      this.logInfo('Bulk updating polling station dynamic records', { 
        ids: data.ids, 
        updateData: data.updateData 
      });
      
      if (data.ids.length === 0) {
        return { updated: 0, failed: 0 };
      }

      // Validate GPS if provided
      if (data.updateData.gps && !this.validateGPS(data.updateData.gps)) {
        throw new Error('Invalid GPS format. Expected format: "latitude,longitude"');
      }

      const updated = await this.pollingStationDynamicRepository.bulkUpdate(data.ids, data.updateData);
      const failed = data.ids.length - updated;
      
      this.logInfo('Bulk update completed', { updated, failed });
      
      return { updated, failed };
    } catch (error) {
      this.handleServiceError(error, 'bulkUpdate');
    }
  }

  async bulkDelete(data: IBulkDeleteMasterPollingStationDynamic): Promise<{ deleted: number; failed: number }> {
    try {
      this.logInfo('Bulk deleting polling station dynamic records', { ids: data.ids });
      
      if (data.ids.length === 0) {
        return { deleted: 0, failed: 0 };
      }

      const deleted = await this.pollingStationDynamicRepository.bulkDelete(data.ids);
      const failed = data.ids.length - deleted;
      
      this.logInfo('Bulk delete completed', { deleted, failed });
      
      return { deleted, failed };
    } catch (error) {
      this.handleServiceError(error, 'bulkDelete');
    }
  }

  async calculateValidInterview(filters: ICalculateValidInterview): Promise<{ updated: number; message: string }> {
    try {
      this.logInfo('Calculating valid interview', { filters });
      
      const updated = await this.pollingStationDynamicRepository.calculateValidInterview(filters);
      
      const message = `Successfully updated ${updated} polling station records with valid interview data`;
      
      this.logInfo('Valid interview calculation completed', { updated });
      
      return { updated, message };
    } catch (error) {
      this.handleServiceError(error, 'calculateValidInterview');
    }
  }

  async downloadPSList(filters: IDownloadPSList): Promise<{ file_path: string; count: number }> {
    try {
      this.logInfo('Downloading PS list', { filters });
      
      const records = await this.pollingStationDynamicRepository.getPollingStationsForDownload(filters);
      
      if (records.length === 0) {
        throw new Error('No polling station records found for download');
      }

      const fileName = `polling_stations_${new Date().toISOString().split('T')[0]}.${filters.format || 'csv'}`;
      const filePath = path.join(process.cwd(), 'downloads', fileName);

      // Ensure downloads directory exists
      const downloadsDir = path.dirname(filePath);
      if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir, { recursive: true });
      }

      if (filters.format === 'excel') {
        // For Excel format, we would use a library like xlsx
        // For now, we'll create a CSV file
        await this.createCSVFile(records, filePath);
      } else {
        await this.createCSVFile(records, filePath);
      }
      
      this.logInfo('PS list downloaded successfully', { filePath, count: records.length });
      
      return { file_path: filePath, count: records.length };
    } catch (error) {
      this.handleServiceError(error, 'downloadPSList');
    }
  }

  async uploadPSList(data: IUploadPSList): Promise<{ imported: number; skipped: number; errors: string[] }> {
    try {
      this.logInfo('Uploading PS list', { filePath: data.file_path });
      
      if (!fs.existsSync(data.file_path)) {
        throw new Error('File not found');
      }

      // Parse CSV file
      const records = await this.parseCSVFile(data.file_path);
      
      if (records.length === 0) {
        throw new Error('No valid records found in file');
      }
      // Insert upload_file metadata (status=1 processing)
      const fileName = path.basename(data.file_path);
      const stats = fs.statSync(data.file_path);
      const fileSize = stats.size;
      const uploadedBy = data.uploaded_by || null;

      const fileId = await this.pollingStationDynamicRepository.insertUploadFile(fileName, 'csv', uploadedBy ? Number(uploadedBy) : null, fileSize, records.length);

      // Process rows (insert/update/skip) and generate per-row logs
      const processResult = await this.pollingStationDynamicRepository.processUploadRows(fileId, records);

      // Insert a summary log
      const summaryLog = {
        total_rows: records.length,
        inserted: processResult.inserted,
        updated: processResult.updated,
        skipped: processResult.skipped,
        errors: processResult.errors
      };

      await this.pollingStationDynamicRepository.insertUploadFileLog(fileId, summaryLog, processResult.errors.length > 0 ? 3 : 2);

      // Update upload_file status: 2=success if at least one success and no errors, 3=failed if none succeeded and errors exist, else 2 (partial)
      const succeeded = processResult.inserted + processResult.updated;
      let status = 2;
      if (processResult.errors.length > 0 && succeeded === 0) {
        status = 3; // failed
      }

      await this.pollingStationDynamicRepository.updateUploadFileStatus(fileId, status, records.length, fileSize);

      this.logInfo('PS list uploaded successfully', { 
        fileId, fileName,
        imported: processResult.inserted, 
        updated: processResult.updated,
        skipped: processResult.skipped, 
        errors: processResult.errors.length 
      });

      return { 
        imported: processResult.inserted, 
        skipped: processResult.skipped, 
        errors: processResult.errors 
      };
    } catch (error) {
      this.handleServiceError(error, 'uploadPSList');
    }
  }

  // Utility methods
  getPollingStationFullName(record: IMasterPollingStationDynamic): string {
    let name = record.polling_station_name || '';
    if (record.polling_station_name_l2) {
      name += ` (${record.polling_station_name_l2})`;
    }
    return name;
  }

  getPSNameAndCode(record: IMasterPollingStationDynamic): string {
    const name = record.polling_station_name || '';
    const code = record.polling_station_no || '';
    return `${name} (${code})`;
  }

  validateGPS(gps: string): boolean {
    if (!gps || gps === '0,0') {
      return false;
    }
    
    const coords = gps.split(',');
    if (coords.length !== 2) {
      return false;
    }
    
    const lat = parseFloat(coords[0]);
    const lng = parseFloat(coords[1]);
    
    return !isNaN(lat) && !isNaN(lng) && 
           lat >= -90 && lat <= 90 && 
           lng >= -180 && lng <= 180;
  }

  // Private helper methods
  private enhanceRecord(record: IMasterPollingStationDynamic): IMasterPollingStationDynamicResponse {
    return {
      ...record,
      polling_station_full_name: this.getPollingStationFullName(record),
      ps_name_and_code: this.getPSNameAndCode(record)
    };
  }

  private async createCSVFile(records: IMasterPollingStationDynamic[], filePath: string): Promise<void> {
    const headers = [
      'ID', 'PC Code', 'AC Lot', 'Week No', 'Lot No', 'AC Code',
      'Polling Station No', 'Polling Station Name', 'GPS Longitude', 'GPS Latitude', 'GPS',
      'Polling Station Name L2', 'Polling Station Name L3', 'Polling Station Location',
      'Booth No', 'PS No Location', 'Valid Interview', 'Valid Interview Limit',
      'GPS QC Required', 'Booster'
    ];

    const csvContent = [
      headers.join(','),
      ...records.map(record => [
        record.id || '',
        record.pc_code || '',
        record.ac_lot || '',
        record.week_no || '',
        record.lot_no || '',
        record.ac_code || '',
        record.polling_station_no || '',
        `"${(record.polling_station_name || '').replace(/"/g, '""')}"`,
        record.gps_lng || '',
        record.gps_lat || '',
        record.gps || '',
        `"${(record.polling_station_name_l2 || '').replace(/"/g, '""')}"`,
        `"${(record.polling_station_name_l3 || '').replace(/"/g, '""')}"`,
        `"${(record.polling_station_location || '').replace(/"/g, '""')}"`,
        record.booth_no || '',
        `"${(record.ps_no_location || '').replace(/"/g, '""')}"`,
        record.valid_interview || '',
        record.valid_interview_limit || '',
        record.gps_qc_required ? 'true' : 'false',
        record.booster ? 'true' : 'false'
      ].join(','))
    ].join('\n');

    fs.writeFileSync(filePath, csvContent, 'utf-8');
  }

  private async parseCSVFile(filePath: string): Promise<any[]> {
    // This is a simplified CSV parser - in production, you might want to use a more robust library
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      return [];
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const records = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      if (values.length === headers.length) {
        const record: any = {};
        headers.forEach((header, index) => {
          record[header] = values[index] || null;
        });
        records.push(record);
      }
    }

    return records;
  }

  private validateAndTransformRecord(record: any, rowNumber: number): ICreateMasterPollingStationDynamic | null {
    // Basic validation and transformation
    const transformed: ICreateMasterPollingStationDynamic = {};

    if (record.pc_code) transformed.pc_code = parseInt(record.pc_code);
    if (record.ac_lot) transformed.ac_lot = record.ac_lot;
    if (record.week_no) transformed.week_no = parseInt(record.week_no);
    if (record.lot_no) transformed.lot_no = parseInt(record.lot_no);
    if (record.ac_code) transformed.ac_code = parseInt(record.ac_code);
    if (record.polling_station_no) transformed.polling_station_no = record.polling_station_no;
    if (record.polling_station_name) transformed.polling_station_name = record.polling_station_name;
    if (record.gps_lng) transformed.gps_lng = parseFloat(record.gps_lng);
    if (record.gps_lat) transformed.gps_lat = parseFloat(record.gps_lat);
    if (record.gps) {
      if (this.validateGPS(record.gps)) {
        transformed.gps = record.gps;
      } else {
        throw new Error('Invalid GPS format');
      }
    }
    if (record.polling_station_name_l2) transformed.polling_station_name_l2 = record.polling_station_name_l2;
    if (record.polling_station_name_l3) transformed.polling_station_name_l3 = record.polling_station_name_l3;
    if (record.polling_station_location) transformed.polling_station_location = record.polling_station_location;
    if (record.booth_no) transformed.booth_no = parseInt(record.booth_no);
    if (record.ps_no_location) transformed.ps_no_location = record.ps_no_location;
    if (record.valid_interview) transformed.valid_interview = parseInt(record.valid_interview);
    if (record.valid_interview_limit) transformed.valid_interview_limit = parseInt(record.valid_interview_limit);
    if (record.gps_qc_required) transformed.gps_qc_required = record.gps_qc_required === 'true' || record.gps_qc_required === true;
    if (record.booster) transformed.booster = record.booster === 'true' || record.booster === true;

    // Check if at least some essential fields are present
    if (!transformed.ac_code && !transformed.polling_station_no) {
      throw new Error('Missing essential fields: ac_code or polling_station_no');
    }

    return transformed;
  }
}
