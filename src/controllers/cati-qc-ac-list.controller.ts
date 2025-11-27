import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { CatiQcAcListService } from '@/services/cati-qc-ac-list.service';
import { ICatiQcAcListItem } from '@/interfaces/cati-qc-ac-list.interfaces';

const catiQcAcListService = new CatiQcAcListService();

/**
 * @swagger
 * /api/cati/qc/ac-list:
 *   get:
 *     summary: Get CATI QC AC list with statistics
 *     description: |
 *       Retrieves a list of Assembly Constituencies (AC) with QC statistics from the CATI survey calling interview data.
 *       
 *       **Database Tables Used:**
 *       - `cati_survey_calling_interview`: Main table for CATI survey interview data
 *       - `call_reports`: Call records table (only surveys with call records are included)
 *       - `survey_master_ac`: Master table for AC information
 *       
 *       **Statistics Included:**
 *       - Total interviews per AC (only those with call records)
 *       - Total assigned interviews (qc_teleform_user_id > 0)
 *       - Total not assigned interviews (qc_teleform_user_id = 0 or NULL)
 *       - Total pass (qc_status = 1)
 *       - Total fail (qc_status = 2)
 *       - Total pending (qc_status = 3)
 *       
 *       **Filter Criteria:**
 *       - Only includes surveys where `callid` exists in `call_reports` table
 *       - Ensures all statistics are based on surveys with actual call records
 *       
 *       **Use Cases:**
 *       - View AC-wise QC assignment statistics
 *       - Monitor QC progress by AC
 *       - Track assignment coverage
 *       - Analyze QC pass/fail rates by AC
 *     tags: [CATI QC Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: zone_code_custom
 *         schema:
 *           type: integer
 *         description: Filter by custom zone code
 *       - in: query
 *         name: zone_name_custom
 *         schema:
 *           type: string
 *         description: Filter by custom zone name
 *       - in: query
 *         name: zone_code
 *         schema:
 *           type: integer
 *         description: Filter by zone code
 *       - in: query
 *         name: zone_name
 *         schema:
 *           type: string
 *         description: Filter by zone name
 *       - in: query
 *         name: district_code
 *         schema:
 *           type: integer
 *         description: Filter by district code
 *       - in: query
 *         name: district_name
 *         schema:
 *           type: string
 *         description: Filter by district name
 *       - in: query
 *         name: pc_code
 *         schema:
 *           type: integer
 *         description: Filter by PC code
 *       - in: query
 *         name: pc_name
 *         schema:
 *           type: string
 *         description: Filter by PC name
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by specific AC code
 *         schema:
 *           type: integer
 *         description: Filter by specific AC code
 *         example: 105
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [ac_code, ac_name, total_interviews, total_assigned, total_not_assigned, total_pass, total_fail, total_pending]
 *         description: Field to sort by
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *         description: Sort direction
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 20
 *         description: Number of items per page
 *         example: 20
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 20
 *         description: Number of items per page (alternative to limit)
 *         example: 20
 *     responses:
 *       200:
 *         description: AC list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: number
 *                         description: Assembly Constituency code
 *                         example: 105
 *                       ac_name:
 *                         type: string
 *                         description: AC name
 *                         example: "Sample AC"
 *                       total_interviews:
 *                         type: number
 *                         description: Total number of interviews
 *                         example: 500
 *                       total_assigned:
 *                         type: number
 *                         description: Number of assigned interviews (qc_teleform_user_id > 0)
 *                         example: 300
 *                       total_not_assigned:
 *                         type: number
 *                         description: Number of not assigned interviews (qc_teleform_user_id = 0 or NULL)
 *                         example: 200
 *                       total_pass:
 *                         type: number
 *                         description: Number of passed QC (qc_status = 1)
 *                         example: 150
 *                       total_fail:
 *                         type: number
 *                         description: Number of failed QC (qc_status = 2)
 *                         example: 50
 *                       total_pending:
 *                         type: number
 *                         description: Number of pending QC (qc_status = 3)
 *                         example: 100
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     current_page:
 *                       type: number
 *                       description: Current page number
 *                       example: 1
 *                     total_pages:
 *                       type: number
 *                       description: Total number of pages
 *                       example: 5
 *                     total_count:
 *                       type: number
 *                       description: Total number of records
 *                       example: 100
 *                     page_size:
 *                       type: number
 *                       description: Number of items per page
 *                       example: 20
 *                     has_next:
 *                       type: boolean
 *                       description: Whether there is a next page
 *                       example: true
 *                     has_previous:
 *                       type: boolean
 *                       description: Whether there is a previous page
 *                       example: false
 *                 message:
 *                   type: string
 *                   example: "AC list retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getCatiQcAcList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching CATI QC AC list', { userId: req.user?.id });

    // Extract query parameters as filters (mirrors AC details filters)
    const filters = {
      zone_code_custom: req.query.zone_code_custom ? Number(req.query.zone_code_custom) : undefined,
      zone_name_custom: req.query.zone_name_custom ? String(req.query.zone_name_custom) : undefined,
      zone_code: req.query.zone_code ? Number(req.query.zone_code) : undefined,
      zone_name: req.query.zone_name ? String(req.query.zone_name) : undefined,
      district_code: req.query.district_code ? Number(req.query.district_code) : undefined,
      district_name: req.query.district_name ? String(req.query.district_name) : undefined,
      pc_code: req.query.pc_code ? Number(req.query.pc_code) : undefined,
      pc_name: req.query.pc_name ? String(req.query.pc_name) : undefined,
      ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
      ac_name: req.query.ac_name ? String(req.query.ac_name) : undefined,
      mla_name: req.query.mla_name ? String(req.query.mla_name) : undefined,
      agency_id: req.query.agency_id ? Number(req.query.agency_id) : undefined,
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      sort_by: req.query.sort_by ? String(req.query.sort_by) : undefined,
      sort_order: (req.query.sort_order === 'DESC' ? 'DESC' : 'ASC') as 'ASC' | 'DESC'
    };

    const response = await catiQcAcListService.getAcList(filters);

    logger.info('CATI QC AC list retrieved successfully', { 
      userId: req.user?.id,
      totalACs: response.data.length,
      totalCount: response.pagination.total_count,
      page: response.pagination.current_page,
      filters 
    });

    // Convert our pagination format to the expected format
    const paginationOptions = {
      page: response.pagination.current_page,
      limit: response.pagination.page_size,
      total: response.pagination.total_count
    };

    return ResponseHelper.successWithPagination(res, response.data, paginationOptions, 'AC list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching CATI QC AC list:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/cati/qc/totalrecordsqc:
 *   get:
 *     summary: Get aggregated QC totals across all interviews
 *     description: Retrieve aggregate QC metrics across all interviews. Optionally filtered by AC code or QC user.
 *     tags: [CATI QC Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter aggregate metrics by AC code
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter aggregate metrics by QC teleform user ID (qc_teleform_user_id)
 *     responses:
 *       200:
 *         description: QC totals aggregated across interviews
 */
export const getTotalRecordsQc = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching total QC records (aggregate)', { userId: req.user?.id });

    const filters = {
      ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
      teleform_user_id: req.query.teleform_user_id ? Number(req.query.teleform_user_id) : undefined
    };

    const result = await catiQcAcListService.getTotalRecordsQc(filters);

    return ResponseHelper.success(res, result.data, 'Total QC records retrieved successfully');
  } catch (error) {
    logger.error('Error fetching total QC records:', { error, userId: req.user?.id });
    next(error);
  }
};

