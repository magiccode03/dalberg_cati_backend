import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { CatiQcAcListService } from '@/services/cati-qc-ac-list.service';
import { ICatiQcAcListItem } from '@/interfaces/cati-qc-ac-list.interfaces';

const catiQcAcListService = new CatiQcAcListService();

export const getCatiQcAcList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching CATI QC AC list', { userId: req.user?.id });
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
      ,
      teleform_user_id: req.query.teleform_user_id ? Number(req.query.teleform_user_id) : undefined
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

