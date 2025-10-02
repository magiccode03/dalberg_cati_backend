import { Request, Response } from 'express';
import { DemographicsCasteService } from '@/services/fd/demographics-caste.service';
import { asyncHandler } from '@/utils/error-handler';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { CasteQueryDto, CasteExportDto } from '@/dto/fd/demographics-caste.dto';
import { ResponseHelper } from '@/utils/response';

/**
 * Demographics Caste Controller
 * Handles HTTP requests for caste-wise demographic analysis
 */
export class DemographicsCasteController {
  private service: DemographicsCasteService;

  constructor() {
    this.service = new DemographicsCasteService();
  }

  /**
   * Helper function to validate query parameters
   */
  private async validateQueryParams<T extends object>(req: Request, dtoClass: any): Promise<T> {
    const dto = plainToClass(dtoClass, req.query);
    const errors = await validate(dto as object);
    
    if (errors.length > 0) {
      const validationErrors = errors.map(error => ({
        field: error.property,
        value: error.value,
        constraints: error.constraints
      }));
      throw new Error(`Validation failed: ${JSON.stringify(validationErrors)}`);
    }
    
    return dto as T;
  }

  /**
   * @swagger
   * /api/demographics/caste:
   *   get:
   *     summary: "Get caste-wise demographic analysis"
   *     description: "Provides detailed caste-wise demographic analysis across different administrative levels (AC, PC, District, Zone). This endpoint offers comprehensive caste coverage tracking with population percentages, achievement rates, and coverage differences."
   *     tags:
   *       - Demographics Caste
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: integer
   *           enum: [1, 2, 3, 4]
   *           default: 4
   *         description: "Administrative level - 1 (PC), 2 (District), 3 (Zone), 4 (AC)"
   *       - in: query
   *         name: psu_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Search by specific code (AC/PC/District/Zone code)"
   *       - in: query
   *         name: psu_name
   *         schema:
   *           type: string
   *           maxLength: 255
   *         description: "Search by name (AC/PC/District/Zone name)"
   *       - in: query
   *         name: psu_caste_met
   *         schema:
   *           type: integer
   *           enum: [1, 2, 3]
   *         description: "Caste coverage filter - 1 (First Caste Not Met), 2 (Second Caste Not Met), 3 (Third Caste Not Met)"
   *     responses:
   *       200:
   *         description: "Successful response with caste data"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   oneOf:
   *                     - type: object
   *                       description: "Navigation tiles (when no progress_type specified)"
   *                       properties:
   *                         navigation_tiles:
   *                           type: array
   *                           items:
   *                             type: object
   *                             properties:
   *                               type:
   *                                 type: string
   *                                 enum: [ac, pc, district, zone]
   *                               label:
   *                                 type: string
   *                               count:
   *                                 type: integer
   *                               progress_type:
   *                                 type: integer
   *                               active:
   *                                 type: boolean
   *                     - type: object
   *                       description: "Caste table data"
   *                       properties:
   *                         progress_type:
   *                           type: integer
   *                         progress_page:
   *                           type: string
   *                           enum: [ac, pc, district, zone]
   *                         total_records:
   *                           type: integer
   *                         search_filters:
   *                           type: object
   *                           properties:
   *                             psu_code:
   *                               type: integer
   *                             psu_name:
   *                               type: string
   *                             psu_caste_met:
   *                               type: integer
   *                         data_list:
   *                           type: array
   *                           items:
   *                             type: object
   *                             properties:
   *                               ac_code:
   *                                 type: integer
   *                               ac_name:
   *                                 type: string
   *                               sample_target:
   *                                 type: integer
   *                               valid_underqc_achived:
   *                                 type: integer
   *                               completion_rate:
   *                                 type: string
   *                               castes:
   *                                 type: array
   *                                 items:
   *                                   type: object
   *                                   properties:
   *                                     rank:
   *                                       type: integer
   *                                     caste_name:
   *                                       type: string
   *                                     castecode:
   *                                       type: string
   *                                     caste:
   *                                       type: number
   *                                       description: "Population percentage"
   *                                     minsample:
   *                                       type: integer
   *                                     achievement_count:
   *                                       type: integer
   *                                     achievement:
   *                                       type: number
   *                                       description: "Achievement percentage"
   *                                     difference:
   *                                       type: number
   *                                     status:
   *                                       type: string
   *                                       enum: [met, not_met]
   *                                     color_class:
   *                                       type: string
   *                                       enum: [bg-castesuccess, bg-castedanger]
   *                         export_url:
   *                           type: string
   *                 message:
   *                   type: string
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *             examples:
   *               navigation_tiles:
   *                 summary: "Navigation tiles response"
   *                 value:
   *                   success: true
   *                   data:
   *                     navigation_tiles:
   *                       - type: "ac"
   *                         label: "ACs"
   *                         count: 543
   *                         progress_type: 4
   *                         active: true
   *                       - type: "pc"
   *                         label: "PCs"
   *                         count: 70
   *                         progress_type: 1
   *                         active: false
   *                   message: "Navigation tiles retrieved successfully"
   *                   timestamp: "2024-01-01T12:00:00.000Z"
   *               ac_caste_table:
   *                 summary: "AC level caste table"
   *                 value:
   *                   success: true
   *                   data:
   *                     progress_type: 4
   *                     progress_page: "ac"
   *                     total_records: 543
   *                     search_filters:
   *                       psu_code: null
   *                       psu_name: null
   *                       psu_caste_met: null
   *                     data_list:
   *                       - ac_code: 1
   *                         ac_name: "Kashmere Gate"
   *                         sample_target: 400
   *                         valid_underqc_achived: 380
   *                         completion_rate: "95.0%"
   *                         castes:
   *                           - rank: 1
   *                             caste_name: "Brahmin"
   *                             castecode: "BR"
   *                             caste: 25.5
   *                             achievement: 23.2
   *                             difference: -2.3
   *                             status: "not_met"
   *                             color_class: "bg-castedanger"
   *                     export_url: "/api/demographics/caste/download?progress_type=4"
   *                   message: "AC caste data retrieved successfully"
   *                   timestamp: "2024-01-01T12:00:00.000Z"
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
   *                 message:
   *                   type: string
   *                   example: "Invalid progress_type. Must be 1 (PC), 2 (District), 3 (Zone), or 4 (AC)"
   *                 error_code:
   *                   type: string
   *                   example: "INVALID_PARAMETER"
   *       404:
   *         description: "Entity not found for drill-down"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "PC with code 999 not found"
   *                 error_code:
   *                   type: string
   *                   example: "ENTITY_NOT_FOUND"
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
   *                 message:
   *                   type: string
   *                   example: "Internal server error"
   *                 error_code:
   *                   type: string
   *                   example: "INTERNAL_ERROR"
   */
  getCasteAnalysis = asyncHandler(async (req: Request, res: Response) => {
    const validatedQuery = await this.validateQueryParams<CasteQueryDto>(req, CasteQueryDto);
    
    try {
      const result = await this.service.getCasteData(validatedQuery);
      
      let message = 'Caste data retrieved successfully';
      if ('navigation_tiles' in result) {
        message = 'Navigation tiles retrieved successfully';
      } else if ('filter_applied' in result) {
        message = (result as any).message || 'Filtered caste data retrieved successfully';
      } else if ('progress_page' in result) {
        const pageLabel = result.progress_page.toUpperCase();
        message = `${pageLabel} caste data retrieved successfully`;
      }

      return ResponseHelper.success(res, result, message);
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return ResponseHelper.notFound(res, error.message);
      }
      throw error;
    }
  });

  /**
   * @swagger
   * /api/demographics/caste/download:
   *   get:
   *     summary: "Export caste data to CSV/Excel"
   *     description: "Download caste-wise demographic data in CSV or Excel format with all applied filters"
   *     tags:
   *       - Demographics Caste
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: integer
   *           enum: [1, 2, 3, 4]
   *           default: 4
   *         description: "Administrative level - 1 (PC), 2 (District), 3 (Zone), 4 (AC)"
   *       - in: query
   *         name: psu_code
   *         schema:
   *           type: integer
   *         description: "Filter by specific code"
   *       - in: query
   *         name: psu_name
   *         schema:
   *           type: string
   *         description: "Filter by name"
   *       - in: query
   *         name: psu_caste_met
   *         schema:
   *           type: integer
   *           enum: [1, 2, 3]
   *         description: "Caste coverage filter"
   *       - in: query
   *         name: format
   *         schema:
   *           type: string
   *           enum: [csv, excel]
   *           default: csv
   *         description: "Export format"
   *     responses:
   *       200:
   *         description: "File download"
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
   *         description: "Bad request"
   *       500:
   *         description: "Export failed"
   */
  exportCasteData = asyncHandler(async (req: Request, res: Response) => {
    const validatedQuery = await this.validateQueryParams<CasteExportDto>(req, CasteExportDto);
    
    // TODO: Implement CSV/Excel export functionality
    // This would involve:
    // 1. Get caste data using the service
    // 2. Format data for export (CSV/Excel)
    // 3. Set appropriate headers
    // 4. Stream the file to response
    
    return ResponseHelper.badRequest(res, 'Export functionality not yet implemented');
  });
}

// Export controller instance
export const demographicsCasteController = new DemographicsCasteController();
