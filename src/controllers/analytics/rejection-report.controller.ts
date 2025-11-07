import { Request, Response } from 'express';
import { RejectionReportService } from '@/services/rejection-report.service';
import { asyncHandler } from '@/utils/error-handler';
import { ResponseHelper } from '@/utils/response';
import { RejectionReportQueryDto, RejectionReportExportDto } from '@/dto/rejection-report.dto';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { logger } from '@/utils/logger';
import { AgencyFilterService } from '@/services/agency-filter.service';

/**
 * Rejection Report Controller
 * Handles HTTP requests for rejection report data
 * PRIMARY USED IN PMT DASHBOARD - Rejection report monitoring and analysis
 * Based on rejection_report_api.md specifications
 */
export class RejectionReportController {
  private service: RejectionReportService;
  private agencyFilterService: AgencyFilterService;

  constructor() {
    this.service = new RejectionReportService();
    this.agencyFilterService = new AgencyFilterService();
  }

  /**
   * Validate query parameters using class-validator
   */
  private async validateQueryParams<T extends object>(req: Request, DtoClass: new () => T): Promise<T> {
    const dto = plainToClass(DtoClass, req.query);
    const errors = await validate(dto as any);
    
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      ).join('; ');
      throw new Error(`Validation failed: ${errorMessages}`);
    }
    
    return dto;
  }

  /**
   * @swagger
   * /api/progress/rejectreport:
   *   get:
   *     summary: "Get rejection report with comprehensive filtering"
   *     description: "Retrieve rejected interview records with advanced filtering, search, and quality analysis capabilities. Shows all data across all agencies. Supports all parameters from rejection_report_api.md specifications."
   *     tags:
   *       - Rejection Report
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: report_days
   *         schema:
   *           type: string
   *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
   *         description: "Report period for data filtering"
   *         example: "all"
   *       - in: query
   *         name: custom_date
   *         schema:
   *           type: string
   *           format: date
   *         description: "Start date for custom range (YYYY-MM-DD format, required if report_days=custom)"
   *         example: "2024-10-01"
   *       - in: query
   *         name: custom_date_end
   *         schema:
   *           type: string
   *           format: date
   *         description: "End date for custom range (YYYY-MM-DD format, required if report_days=custom)"
   *         example: "2024-10-07"
   *       - in: query
   *         name: report_level
   *         schema:
   *           type: string
   *           enum: [0, ac, interviewer, polingstation]
   *         description: "Report level filtering - 0=All, ac=Ac Level, interviewer=Interviewer Level, polingstation=Poling Station Level"
   *         example: "0"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Assembly Constituency code (required for ac/polingstation levels)"
   *         example: 101
   *       - in: query
   *         name: interviewer_id
   *         schema:
   *           type: string
   *           maxLength: 50
   *         description: "Interviewer ID (required for interviewer level)"
   *         example: "INT001"
   *       - in: query
   *         name: qualityreportstatus
   *         schema:
   *           type: string
   *           enum: [autorejectstatus, shortinterviewstatus, duplicatemobilenumberstatus, noaudionomobilestatus, gpsrejectedstatus, autorejectedstatus, rtastatus, reautorejectedstatus, qcrejectstatus]
   *         description: "Quality report status filter for specific failure types"
   *         example: "autorejectedstatus"
   *       - in: query
   *         name: server_id
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Server ID for specific interview search"
   *         example: 12345
   *       - in: query
   *         name: mobile_no
   *         schema:
   *           type: string
   *           minLength: 10
   *           maxLength: 15
   *         description: "Mobile number search"
   *         example: "9876543210"
   *       - in: query
   *         name: status
   *         schema:
   *           type: integer
   *           enum: [10, 20]
   *         description: "Interview status filter - 10=Completed, 20=Rejected (default: 20)"
   *         example: 20
   *       - in: query
   *         name: audio_fail_reason
   *         schema:
   *           type: string
   *           enum: [survey_conversation_gender, survey_conversation_upcoming, survey_conversation_2021_ae, survey_conversation_2024_election, no_conversation, irrelevant_conversation, interviewer_more_than_respondent_gender, interviewer_more_than_respondent_upcoming, interviewer_more_than_respondent_2021_ae, interviewer_more_than_respondent_2024_election, cannot_hear_response_clearly_gender, cannot_hear_response_clearly_upcoming, cannot_hear_response_clearly_2021_ae, cannot_hear_response_clearly_2024_election, duplicate_audio, interviewer_acting_as_respondent, same_respondent_as_before]
   *         description: "Audio fail reason filter based on audio_qc_rejection_level and qc_audio_status combinations"
   *         example: "survey_conversation_gender"
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *         description: "Page number for pagination (1-based)"
   *         example: 1
   *       - in: query
   *         name: per_page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 1000
   *           default: 25
 *         description: "Number of records per page (max 1000)"
 *         example: 25
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: "Agency ID to filter data (optional, overrides selected agency)"
 *         example: 1
 *     responses:
   *       200:
   *         description: "Rejection report retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: object
   *                   properties:
   *                     pagination:
   *                       type: object
   *                       properties:
   *                         current_page:
   *                           type: integer
   *                           example: 1
   *                         per_page:
   *                           type: integer
   *                           example: 25
   *                         total_count:
   *                           type: integer
   *                           example: 55747
   *                         total_pages:
   *                           type: integer
   *                           example: 2230
   *                     filters_applied:
   *                       type: object
   *                       example:
   *                         report_days: "all"
   *                         report_level: "0"
   *                         agency_id: 5
   *                     sorting:
   *                       type: object
   *                       properties:
   *                         field:
   *                           type: string
   *                           example: "interview_date"
   *                         direction:
   *                           type: string
   *                           example: "DESC"
   *                     interviews:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           server_id:
   *                             type: integer
   *                             example: 12345
   *                           interview_date:
   *                             type: string
   *                             example: "2024-10-01"
   *                           ac_code:
   *                             type: integer
   *                             example: 101
   *                           ac_name:
   *                             type: string
   *                             example: "New Delhi"
   *                           ps_code:
   *                             type: integer
   *                             example: 1
   *                           ps_name:
   *                             type: string
   *                             example: "Government School No. 1"
   *                           interviewer_id:
   *                             type: string
   *                             example: "INT001"
   *                           respondent_name:
   *                             type: string
   *                             example: "John Doe"
   *                           mobile_no:
   *                             type: string
   *                             example: "9876543210"
   *                           status:
   *                             type: integer
   *                             example: 20
   *                           status_reason_reject:
   *                             type: integer
   *                             example: 21
   *                           fail_reason:
   *                             type: string
   *                             example: "System Fail : Short Interview"
   *                           total_duration:
   *                             type: integer
   *                             example: 180
   *                           audio_duration:
   *                             type: integer
   *                             example: 150
   *                           audio_qc_id:
   *                             type: string
   *                             nullable: true
   *                           audio_fail_reason:
   *                             type: string
   *                             nullable: true
   *                           audio_qc_rejection_level:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_id:
   *                             type: string
   *                             nullable: true
   *                             example: "QC123456"
   *                           audio_qc_complete_date:
   *                             type: string
   *                             format: date-time
   *                             nullable: true
   *                             example: "2024-10-01T10:30:00Z"
   *                           audio_qc_status:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_audio_status:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q2:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q3:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q4:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q5:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q6:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q7:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q8:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           qc_q9:
   *                             type: integer
   *                             nullable: true
   *                             example: 1
   *                           audio1:
   *                             type: string
   *                             example: "consent_1759985014456.mp3"
   *                           outcome_color:
   *                             type: string
   *                             example: "red"
   *                           qc_scenario_color:
   *                             type: string
   *                             example: "red"
   *                 message:
   *                   type: string
   *                   example: "Rejection report retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       400:
   *         description: "Bad request - Invalid parameters"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 error:
   *                   type: string
   *                   example: "Invalid parameter value"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       401:
   *         description: "Unauthorized - Invalid or missing token"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 error:
   *                   type: string
   *                   example: "Authentication required"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       500:
   *         description: "Internal server error"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 error:
   *                   type: string
   *                   example: "Internal server error"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   */
  getRejectionReport = asyncHandler(async (req: Request, res: Response) => {
    const validatedQuery = await this.validateQueryParams<RejectionReportQueryDto>(req, RejectionReportQueryDto);
    
    // Get agency_id from query parameter or user's agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const userAgencyId = (req as any).user?.agency || null;
    const selectedAgencyId = queryAgencyId || userAgencyId;

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = (req as any).user?.role_id === 3 && (req as any).user?.role_name === 'ppm';
    
    try {
      const result = await this.service.getRejectionReport(validatedQuery, selectedAgencyId, isPpmUser);
      
      return ResponseHelper.success(res, result, 'Rejection report retrieved successfully');
    } catch (error: any) {
      if (error.message.includes('Validation failed') || error.message.includes('required')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      throw error;
    }
  });

  /**
   * @swagger
   * /api/progress/rejectreport/export:
   *   get:
   *     summary: "Export rejection report data"
   *     description: "Export rejected interview records to CSV or Excel format with all applied filters"
   *     tags:
   *       - Rejection Report
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: format
   *         schema:
   *           type: string
   *           enum: [csv, excel]
   *           default: csv
   *         description: "Export format"
   *         example: "csv"
   *       - in: query
   *         name: report_days
   *         schema:
   *           type: string
   *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
   *         description: "Report period for data filtering"
   *       - in: query
   *         name: custom_date
   *         schema:
   *           type: string
   *           format: date
   *         description: "Start date for custom range (YYYY-MM-DD format)"
   *       - in: query
   *         name: custom_date_end
   *         schema:
   *           type: string
   *           format: date
   *         description: "End date for custom range (YYYY-MM-DD format)"
   *       - in: query
   *         name: qualityreportstatus
   *         schema:
   *           type: string
   *           enum: [autorejectstatus, shortinterviewstatus, duplicatemobilenumberstatus, noaudionomobilestatus, gpsrejectedstatus, autorejectedstatus, rtastatus, reautorejectedstatus, qcrejectstatus]
   *         description: "Quality report status filter"
   *       - in: query
   *         name: report_level
   *         schema:
   *           type: string
   *           enum: [0, ac, interviewer, polingstation]
   *         description: "Report level filtering - 0=All, ac=Ac Level, interviewer=Interviewer Level, polingstation=Poling Station Level"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Assembly Constituency code"
   *       - in: query
   *         name: interviewer_id
   *         schema:
   *           type: string
   *           maxLength: 50
   *         description: "Interviewer ID"
   *       - in: query
   *         name: status
   *         schema:
   *           type: integer
   *           enum: [10, 20]
   *         description: "Interview status filter - 10=Completed, 20=Rejected (default: 20)"
   *     responses:
   *       200:
   *         description: "File download initiated"
   *         content:
   *           text/csv:
   *             schema:
   *               type: string
   *               format: binary
   *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
   *             schema:
   *               type: string
   *               format: binary
   *       400:
   *         description: "Bad request - Invalid parameters"
   *       401:
   *         description: "Unauthorized - Invalid or missing token"
   *       500:
   *         description: "Internal server error"
   */
  exportRejectionReport = asyncHandler(async (req: Request, res: Response) => {
    const validatedQuery = await this.validateQueryParams<RejectionReportExportDto>(req, RejectionReportExportDto);
    
    // Get agency_id from query parameter or user's agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const userAgencyId = (req as any).user?.agency || null;
    const selectedAgencyId = queryAgencyId || userAgencyId;

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = (req as any).user?.role_id === 3 && (req as any).user?.role_name === 'ppm';
    
    const format = (validatedQuery.format || 'csv') as 'csv' | 'excel';
    
    try {
      const exportResult = await this.service.exportRejectionReport(validatedQuery, selectedAgencyId, isPpmUser, format);
      
      // Set headers for file download
      res.setHeader('Content-Type', exportResult.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Cache-Control', 'no-cache');
      
      if (format === 'csv') {
        // Convert to CSV format
        const csvContent = this.convertToCSV(exportResult.data);
        res.send(csvContent);
      } else {
        // For Excel format, you would use a library like xlsx
        // For now, return CSV format
        const csvContent = this.convertToCSV(exportResult.data);
        res.send(csvContent);
      }
    } catch (error: any) {
      if (error.message.includes('Validation failed') || error.message.includes('required')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      throw error;
    }
  });

  /**
   * @swagger
   * /api/progress/rejectreport/filter-options:
   *   get:
   *     summary: "Get filter options for rejection report"
   *     description: "Retrieve available filter options for the rejection report interface"
   *     tags:
   *       - Rejection Report
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: "Filter options retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: object
   *                   properties:
   *                     report_days:
   *                       type: object
   *                       additionalProperties:
   *                         type: string
   *                       example:
   *                         all: "All"
   *                         today: "Today"
   *                         yesterday: "Yesterday"
   *                         l7: "Last 7 Days"
   *                     report_levels:
   *                       type: object
   *                       additionalProperties:
   *                         type: string
   *                       example:
   *                         "0": "All"
   *                         ac: "Ac Level"
   *                         interviewer: "Interviewer Level"
   *                         polingstation: "Poling Station Level"
   *                     quality_statuses:
   *                       type: object
   *                       additionalProperties:
   *                         type: string
   *                       example:
   *                         autorejectstatus: "System Fail"
   *                         audiorejectedstatus: "Audio QC Fail"
   *                 message:
   *                   type: string
   *                   example: "Filter options retrieved successfully"
   *       401:
   *         description: "Unauthorized - Invalid or missing token"
   *       500:
   *         description: "Internal server error"
   */
  getFilterOptions = asyncHandler(async (req: Request, res: Response) => {
    try {
      const filterOptions = await this.service.getFilterOptions();
      
      return ResponseHelper.success(res, filterOptions, 'Filter options retrieved successfully');
    } catch (error: any) {
      throw error;
    }
  });

  /**
   * @swagger
   * /api/progress/rejectreport/download:
   *   get:
   *     summary: "Download all rejection report records without pagination"
   *     description: "Download all rejected interview records as CSV file with no pagination limits. Returns complete dataset matching the frontend table headers."
   *     tags:
   *       - Rejection Report
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: report_days
   *         schema:
   *           type: string
   *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
   *         description: "Report period for data filtering"
   *         example: "all"
   *       - in: query
   *         name: custom_date
   *         schema:
   *           type: string
   *           format: date
   *         description: "Start date for custom range (YYYY-MM-DD format)"
   *         example: "2024-10-01"
   *       - in: query
   *         name: custom_date_end
   *         schema:
   *           type: string
   *           format: date
   *         description: "End date for custom range (YYYY-MM-DD format)"
   *         example: "2024-10-07"
   *       - in: query
   *         name: qualityreportstatus
   *         schema:
   *           type: string
   *           enum: [autorejectstatus, shortinterviewstatus, duplicatemobilenumberstatus, noaudionomobilestatus, gpsrejectedstatus, autorejectedstatus, rtastatus, reautorejectedstatus, qcrejectstatus]
   *         description: "Quality report status filter"
   *       - in: query
   *         name: report_level
   *         schema:
   *           type: string
   *           enum: [0, ac, interviewer, polingstation]
   *         description: "Report level filtering"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Assembly Constituency code"
   *       - in: query
   *         name: interviewer_id
   *         schema:
   *           type: string
   *           maxLength: 50
   *         description: "Interviewer ID"
   *       - in: query
   *         name: status
   *         schema:
   *           type: integer
   *           enum: [10, 20]
   *         description: "Interview status filter - 10=Completed, 20=Rejected (default: 20)"
   *       - in: query
   *         name: agency_id
   *         schema:
   *           type: integer
   *         description: "Agency ID to filter data (optional, overrides selected agency)"
   *     responses:
   *       200:
   *         description: "CSV file download initiated"
   *         content:
   *           text/csv:
   *             schema:
   *               type: string
   *               format: binary
   *             example: |
   *               Sr. No,Server ID,AC Name,PS Code,Interview Date,Interviewer ID,Interview Duration,Respondent Name,Fail Reason,Audio QC ID,Audio Fail Reason,QC Remark
   *               "1","323051","Kumargram(10)","90","2025-10-22","513","00:05:35","Kalyan Biswa sharma","Rejected (Short Interview - 0 sec)","","",""
   *               "2","321968","Harischandrapur(46)","138","2025-10-21","103","02:40:11","Anjali bhuiya","Rejected (Audio reject)","130","Survey Conversation can be heard | Gender Rejection","Some remark text"
   *       400:
   *         description: "Bad request - Invalid parameters"
   *       401:
   *         description: "Unauthorized - Invalid or missing token"
   *       500:
   *         description: "Internal server error"
   */
  downloadRejectionReportRecords = asyncHandler(async (req: Request, res: Response) => {
    const validatedQuery = await this.validateQueryParams<RejectionReportQueryDto>(req, RejectionReportQueryDto);
    
    // Get agency_id from query parameter or user's agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const userAgencyId = (req as any).user?.agency || null;
    const selectedAgencyId = queryAgencyId || userAgencyId;

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = (req as any).user?.role_id === 3 && (req as any).user?.role_name === 'ppm';
    
    try {
      // Get all records without pagination
      const records = await this.service.getAllRejectionReportRecords(validatedQuery, selectedAgencyId, isPpmUser);
      
      // Convert to CSV format
      const csvContent = this.convertToCSV(records);
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
      const filename = `rejection-report-${timestamp}.csv`;
      
      // Set headers for file download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Cache-Control', 'no-cache');
      
      // Send CSV content
      res.send(csvContent);
      
    } catch (error: any) {
      if (error.message.includes('Validation failed') || error.message.includes('required')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      throw error;
    }
  });

  /**
   * Convert data array to CSV format
   */
  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add headers
    csvRows.push(headers.map(header => `"${header}"`).join(','));
    
    // Add data rows
    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        // Escape quotes and wrap in quotes
        return `"${String(value || '').replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  }
}

// Export controller instance
export const rejectionReportController = new RejectionReportController();
