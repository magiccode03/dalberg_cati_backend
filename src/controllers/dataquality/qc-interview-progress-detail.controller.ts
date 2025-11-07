/**
 * QC Interview Progress Detail Controller
 * Based on comprehensive API documentation from qc_interview_progress_report.md
 */

import { Request, Response } from 'express';
import { QcInterviewProgressDetailService } from '@/services/dataquality/qc-interview-progress-detail.service';
import { QcInterviewProgressDetailFiltersDto } from '@/dto/dataquality/qc-interview-progress-detail.dto';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';

export class QcInterviewProgressDetailController {
  private service: QcInterviewProgressDetailService;

  constructor() {
    this.service = new QcInterviewProgressDetailService();
  }

  /**
   * Get QC Interview Progress Detail
   * GET /api/capi/dqm/qc/interview/progress/detail
   */
  async getProgressDetail(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      logger.info('QC Interview Progress Detail Controller - Getting progress detail', { 
        query: req.query,
        user: req.user?.id,
        agency: req.user?.agency
      });

      // Get agency ID from user or query parameters
      const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string, 10) : undefined;
      let userAgencyId = req.user?.agency || null;

      // Fallback to fetch agency from database if not in JWT
      if (!userAgencyId && req.user?.id) {
        try {
          const { executeQueryOne } = await import('@/database/mysql');
          const userData = await executeQueryOne(
            'SELECT agency FROM user WHERE id = ? AND is_active = 1',
            [req.user.id]
          );
          userAgencyId = userData?.agency || null;
        } catch (error) {
          logger.error('Error fetching user agency from database', { error, userId: req.user?.id });
        }
      }

      const selectedAgencyId = queryAgencyId || userAgencyId;

      // Agency ID is optional - if not provided, get all records

      // Parse and validate query parameters
      const filters: QcInterviewProgressDetailFiltersDto = {
        server_id: req.query.server_id ? parseInt(req.query.server_id as string, 10) : undefined,
        interview_date: req.query.interview_date as string,
        custom_date: req.query.custom_date as string | undefined,
        custom_date_end: req.query.custom_date_end as string | undefined,
        ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string, 10) : undefined,
        interviewer_id: req.query.interviewer_id as string,
        qc_date: req.query.qc_date ? (Array.isArray(req.query.qc_date) ? req.query.qc_date as string[] : [req.query.qc_date as string]) : undefined,
        qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string, 10) : undefined,
        audio_qc_status: req.query.audio_qc_status ? (Array.isArray(req.query.audio_qc_status) ? req.query.audio_qc_status.map(s => parseInt(s as string, 10)) : [parseInt(req.query.audio_qc_status as string, 10)]) : undefined,
        audio1_status: req.query.audio1_status ? (Array.isArray(req.query.audio1_status) ? req.query.audio1_status.map(s => parseInt(s as string, 10)) : [parseInt(req.query.audio1_status as string, 10)]) : undefined,
        qc_scenario_color: req.query.qc_scenario_color ? (Array.isArray(req.query.qc_scenario_color) ? req.query.qc_scenario_color as string[] : [req.query.qc_scenario_color as string]) : undefined,
        audio_fail_reason: req.query.audio_fail_reason as string | undefined,
        qc_outcome: req.query.qc_outcome as string | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : 50,
        sortBy: req.query.sortBy as string || 'server_id',
        sortOrder: (req.query.sortOrder as 'ASC' | 'DESC') || 'ASC'
      };

      // Call service
      const result = await this.service.getProgressDetail(filters, selectedAgencyId);

      // Send response
      res.status(result.success ? 200 : 400).json(result);

    } catch (error) {
      logger.error('QC Interview Progress Detail Controller - Error getting progress detail', { 
        error: error.message, 
        stack: error.stack,
        query: req.query,
        user: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get Filter Options
   * GET /api/capi/dqm/qc/interview/progress/detail/filter-options
   */
  async getFilterOptions(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      logger.info('QC Interview Progress Detail Controller - Getting filter options', { 
        query: req.query,
        user: req.user?.id,
        agency: req.user?.agency
      });

      // Get agency ID from user or query parameters
      const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string, 10) : undefined;
      let userAgencyId = req.user?.agency || null;

      // Fallback to fetch agency from database if not in JWT
      if (!userAgencyId && req.user?.id) {
        try {
          const { executeQueryOne } = await import('@/database/mysql');
          const userData = await executeQueryOne(
            'SELECT agency FROM user WHERE id = ? AND is_active = 1',
            [req.user.id]
          );
          userAgencyId = userData?.agency || null;
        } catch (error) {
          logger.error('Error fetching user agency from database', { error, userId: req.user?.id });
        }
      }

      const selectedAgencyId = queryAgencyId || userAgencyId;

      // Agency ID is optional - if not provided, get all records

      // Get AC code from query parameters
      const acCode = req.query.ac_code ? parseInt(req.query.ac_code as string, 10) : undefined;

      // Call service
      const result = await this.service.getFilterOptions(selectedAgencyId, acCode);

      // Send response
      res.status(result.success ? 200 : 400).json(result);

    } catch (error) {
      logger.error('QC Interview Progress Detail Controller - Error getting filter options', { 
        error: error.message, 
        stack: error.stack,
        query: req.query,
        user: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}
