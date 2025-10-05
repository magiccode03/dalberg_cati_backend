import { Request, Response } from 'express';
import { WebhookService } from '@/services/webhook.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { DeepcallWebhookPayloadDto, CallReportQueryDto, WebhookVerificationDto } from '@/dto/webhook.dto';
import { ValidationError, NotFoundError } from '@/utils/errors';
import { 
  ICallReportFilters, 
  ICallStatusSummary, 
  IAgentPerformance, 
  ICampaignAnalysis 
} from '@/interfaces/webhook.interfaces';

/**
 * Webhook Controller
 * Handles webhook verification and call report processing
 */
export class WebhookController {
  private readonly service: WebhookService;

  constructor() {
    this.service = new WebhookService();
  }

  /**
   * Verify webhook endpoint
   * Responds with 'GODBLESSYOU' for Deepcall verification
   */
  verifyWebhook = async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('Webhook verification request received', {
        body: req.body,
        headers: req.headers,
        ip: req.ip
      });

      // Respond with GODBLESSYOU for verification
      const response = await this.service.verifyWebhook(req.body);

      res.status(200).send(response);
    } catch (error) {
      logger.error('Error in webhook verification', {
        error: error instanceof Error ? error.message : 'Unknown error',
        body: req.body,
        headers: req.headers
      });

      // Still respond with GODBLESSYOU even on error for verification
      res.status(200).send('GODBLESSYOU');
    }
  };

  /**
   * Verify webhook endpoint (GET method)
   * Simple GET endpoint that returns 'GODBLESSYOU' for verification
   */
  verifyWebhookGet = async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('Webhook verification GET request received', {
        query: req.query,
        headers: req.headers,
        ip: req.ip
      });

      // Always respond with GODBLESSYOU for verification
      res.status(200).send('GODBLESSYOU');
    } catch (error) {
      logger.error('Error in webhook verification GET', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.query,
        headers: req.headers
      });

      // Still respond with GODBLESSYOU even on error for verification
      res.status(200).send('GODBLESSYOU');
    }
  };

  /**
   * Process call report from Deepcall webhook
   * Responds with 'GODBLESSYOU' for Deepcall verification
   */
  processCallReport = async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('Call report webhook received', {
        callId: req.body?.callId,
        callStatus: req.body?.callStatus,
        cType: req.body?.cType,
        ip: req.ip
      });

      // Parse the nested payload structure (SarvCT format)
      let parsedPayload = req.body;
      
      // Check if data is nested in push_report field (SarvCT format)
      if (req.body?.push_report && typeof req.body.push_report === 'string') {
        try {
          parsedPayload = JSON.parse(req.body.push_report);
          logger.debug('Parsed nested SarvCT payload', {
            callId: parsedPayload?.callId,
            callStatus: parsedPayload?.callStatus,
            cType: parsedPayload?.cType
          });
        } catch (parseError) {
          logger.error('Error parsing SarvCT payload', {
            error: parseError instanceof Error ? parseError.message : 'Unknown error',
            pushReportLength: req.body.push_report?.length
          });
          // Continue with original payload if parsing fails
        }
      }

      // Process the call report
      try {
        await this.service.processCallReport(parsedPayload);
        logger.info('Call report processed successfully', {
          callId: parsedPayload?.callId,
          callStatus: parsedPayload?.callStatus,
          cType: parsedPayload?.cType
        });
      } catch (processingError) {
        logger.warn('Error processing call report data, but continuing with verification response', {
          error: processingError instanceof Error ? processingError.message : 'Unknown error',
          callId: parsedPayload?.callId
        });
      }

      // Always respond with GODBLESSYOU for verification
      res.status(200).send('GODBLESSYOU');
    } catch (error) {
      logger.error('Error in call report webhook processing', {
        error: error instanceof Error ? error.message : 'Unknown error',
        body: req.body,
        ip: req.ip
      });
      
      // Still respond with GODBLESSYOU even on error for verification
      res.status(200).send('GODBLESSYOU');
    }
  };

  /**
   * Get call reports with filters
   */
  getCallReports = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        call_id,
        call_status,
        call_type,
        user_id,
        campaign_id,
        date_from,
        date_to,
        master_agent,
        page = 1,
        limit = 10,
        sort_by = 'created_at',
        sort_order = 'DESC'
      } = req.query;

      logger.info('Getting call reports request', {
        query: req.query,
        ip: req.ip
      });

      // Build filters
      const filters: ICallReportFilters = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10
      };

      if (call_id) filters.callId = call_id as string;
      if (call_status) filters.callStatus = parseInt(call_status as string);
      if (call_type) filters.cType = call_type as 'IBD' | 'OBD' | 'CTC' | 'QC';
      if (user_id) filters.userId = user_id as string;
      if (campaign_id) filters.campaignId = parseInt(campaign_id as string);
      if (date_from) filters.dateFrom = new Date(date_from as string);
      if (date_to) filters.dateTo = new Date(date_to as string);
      if (master_agent) filters.masterAgent = parseInt(master_agent as string);

      // Get call reports
      const reports = await this.service.getCallReports(filters);

      ResponseHelper.successWithPagination(res, reports, {
        page: filters.page || 1,
        limit: filters.limit || 10,
        total: reports.length
      }, MessageHelper.getSuccess('WEBHOOK', 'CALL_REPORTS_RETRIEVED'));
    } catch (error) {
      logger.error('Error getting call reports', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.query,
        ip: req.ip
      });

      ResponseHelper.internalError(res, MessageHelper.getError('WEBHOOK', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get call report by ID
   */
  getCallReportById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { callId } = req.params;

      logger.info('Getting call report by ID request', {
        callId,
        ip: req.ip
      });

      if (!callId) {
        ResponseHelper.badRequest(res, 'Call ID is required');
        return;
      }

      const report = await this.service.getCallReportById(callId);

      if (!report) {
        ResponseHelper.notFound(res, MessageHelper.getError('WEBHOOK', 'CALL_REPORT_NOT_FOUND'));
        return;
      }

      ResponseHelper.success(res, report, MessageHelper.getSuccess('WEBHOOK', 'CALL_REPORT_RETRIEVED'), 200);
    } catch (error) {
      logger.error('Error getting call report by ID', {
        error: error instanceof Error ? error.message : 'Unknown error',
        callId: req.params.callId,
        ip: req.ip
      });

      ResponseHelper.internalError(res, MessageHelper.getError('WEBHOOK', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get call status summary
   */
  getCallStatusSummary = async (req: Request, res: Response): Promise<void> => {
    try {
      const { date_from, date_to } = req.query;

      logger.info('Getting call status summary request', {
        date_from,
        date_to,
        ip: req.ip
      });

      const dateFrom = date_from ? new Date(date_from as string) : undefined;
      const dateTo = date_to ? new Date(date_to as string) : undefined;

      const summary = await this.service.getCallStatusSummary(dateFrom, dateTo);

      ResponseHelper.success(res, summary, MessageHelper.getSuccess('WEBHOOK', 'CALL_STATUS_SUMMARY_RETRIEVED'), 200);
    } catch (error) {
      logger.error('Error getting call status summary', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.query,
        ip: req.ip
      });

      ResponseHelper.internalError(res, MessageHelper.getError('WEBHOOK', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get agent performance data
   */
  getAgentPerformance = async (req: Request, res: Response): Promise<void> => {
    try {
      const { date_from, date_to } = req.query;

      logger.info('Getting agent performance request', {
        date_from,
        date_to,
        ip: req.ip
      });

      const dateFrom = date_from ? new Date(date_from as string) : undefined;
      const dateTo = date_to ? new Date(date_to as string) : undefined;

      const performance = await this.service.getAgentPerformance(dateFrom, dateTo);

      ResponseHelper.success(res, performance, MessageHelper.getSuccess('WEBHOOK', 'AGENT_PERFORMANCE_RETRIEVED'), 200);
    } catch (error) {
      logger.error('Error getting agent performance', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.query,
        ip: req.ip
      });

      ResponseHelper.internalError(res, MessageHelper.getError('WEBHOOK', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get campaign analysis data
   */
  getCampaignAnalysis = async (req: Request, res: Response): Promise<void> => {
    try {
      const { date_from, date_to } = req.query;

      logger.info('Getting campaign analysis request', {
        date_from,
        date_to,
        ip: req.ip
      });

      const dateFrom = date_from ? new Date(date_from as string) : undefined;
      const dateTo = date_to ? new Date(date_to as string) : undefined;

      const analysis = await this.service.getCampaignAnalysis(dateFrom, dateTo);

      ResponseHelper.success(res, analysis, MessageHelper.getSuccess('WEBHOOK', 'CAMPAIGN_ANALYSIS_RETRIEVED'), 200);
    } catch (error) {
      logger.error('Error getting campaign analysis', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.query,
        ip: req.ip
      });

      ResponseHelper.internalError(res, MessageHelper.getError('WEBHOOK', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Health check endpoint for webhooks
   */
  healthCheck = async (req: Request, res: Response): Promise<void> => {
    try {
      const healthData = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: process.env.npm_package_version || '1.0.0'
      };

      ResponseHelper.success(res, healthData, 'Webhook service is healthy', 200);
    } catch (error) {
      logger.error('Error in health check', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      ResponseHelper.internalError(res, 'Health check failed');
    }
  };
}
