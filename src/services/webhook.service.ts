import { IWebhookService, IWebhookVerificationRequest, IDeepcallWebhookPayload, ICallReportFilters, ICallReportRecord, ICallStatusSummary, IAgentPerformance, ICampaignAnalysis } from '@/interfaces/webhook.interfaces';
import { WebhookRepository } from '@/repositories/webhook.repository';
import { logger } from '@/utils/logger';
import { MessageHelper } from '@/constants/messages';
import { ValidationError, NotFoundError } from '@/utils/errors';

export class WebhookService implements IWebhookService {
  private readonly repository: WebhookRepository;

  constructor() {
    this.repository = new WebhookRepository();
  }

  /**
   * Verify webhook endpoint
   * Must respond with 'GODBLESSYOU' for Deepcall verification
   */
  async verifyWebhook(request: IWebhookVerificationRequest): Promise<string> {
    logger.info('Webhook verification request received', { request });
    
    // Always respond with GODBLESSYOU for verification
    return 'GODBLESSYOU';
  }

  /**
   * Process incoming call report from Deepcall webhook
   */
  async processCallReport(payload: IDeepcallWebhookPayload): Promise<void> {
    try {
      logger.info('Processing call report from webhook', {
        callId: payload.callId,
        callStatus: payload.callStatus,
        cType: payload.cType,
        userId: payload.userId
      });

      // Validate payload
      await this.validateCallReport(payload);

      // Save to database
      await this.saveCallReport(payload);

      // Process additional business logic if needed
      await this.processBusinessLogic(payload);

      logger.info('Call report processed successfully', { callId: payload.callId });
    } catch (error) {
      logger.error('Error processing call report', {
        error: error instanceof Error ? error.message : 'Unknown error',
        callId: payload.callId,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }

  /**
   * Save call report to database
   */
  async saveCallReport(payload: IDeepcallWebhookPayload): Promise<void> {
    try {
      logger.debug('Saving call report to database', { callId: payload.callId });

      // Check if call report already exists (idempotency)
      const existingReport = await this.repository.findByCallId(payload.callId);
      if (existingReport) {
        logger.info('Call report already exists, skipping save', { callId: payload.callId });
        return;
      }

      // Transform payload to database format
      const dbRecord = this.transformPayloadToDbRecord(payload);

      // Save to database
      await this.repository.create(dbRecord);

      logger.info('Call report saved successfully', { callId: payload.callId });
    } catch (error) {
      logger.error('Error saving call report', {
        error: error instanceof Error ? error.message : 'Unknown error',
        callId: payload.callId
      });
      throw error;
    }
  }

  /**
   * Get call reports with filters
   */
  async getCallReports(filters?: ICallReportFilters): Promise<ICallReportRecord[]> {
    try {
      logger.debug('Fetching call reports', { filters });

      const reports = await this.repository.findMany(filters);

      logger.info('Call reports fetched successfully', { count: reports.length });
      return reports;
    } catch (error) {
      logger.error('Error fetching call reports', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Get call report by ID
   */
  async getCallReportById(callId: string): Promise<ICallReportRecord | null> {
    try {
      logger.debug('Fetching call report by ID', { callId });

      const report = await this.repository.findByCallId(callId);

      if (!report) {
        logger.warn('Call report not found', { callId });
        return null;
      }

      logger.info('Call report fetched successfully', { callId });
      return report;
    } catch (error) {
      logger.error('Error fetching call report by ID', {
        error: error instanceof Error ? error.message : 'Unknown error',
        callId
      });
      throw error;
    }
  }

  /**
   * Get call status summary
   */
  async getCallStatusSummary(dateFrom?: Date, dateTo?: Date): Promise<ICallStatusSummary[]> {
    try {
      logger.debug('Fetching call status summary', { dateFrom, dateTo });

      const summary = await this.repository.getCallStatusSummary(dateFrom, dateTo);

      logger.info('Call status summary fetched successfully', { count: summary.length });
      return summary;
    } catch (error) {
      logger.error('Error fetching call status summary', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Get agent performance data
   */
  async getAgentPerformance(dateFrom?: Date, dateTo?: Date): Promise<IAgentPerformance[]> {
    try {
      logger.debug('Fetching agent performance data', { dateFrom, dateTo });

      const performance = await this.repository.getAgentPerformance(dateFrom, dateTo);

      logger.info('Agent performance data fetched successfully', { count: performance.length });
      return performance;
    } catch (error) {
      logger.error('Error fetching agent performance data', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Get campaign analysis data
   */
  async getCampaignAnalysis(dateFrom?: Date, dateTo?: Date): Promise<ICampaignAnalysis[]> {
    try {
      logger.debug('Fetching campaign analysis data', { dateFrom, dateTo });

      const analysis = await this.repository.getCampaignAnalysis(dateFrom, dateTo);

      logger.info('Campaign analysis data fetched successfully', { count: analysis.length });
      return analysis;
    } catch (error) {
      logger.error('Error fetching campaign analysis data', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Validate call report payload
   */
  private async validateCallReport(payload: IDeepcallWebhookPayload): Promise<void> {
    // Basic validation
    if (!payload.callId || typeof payload.callId !== 'string') {
      throw new ValidationError('Invalid callId');
    }

    if (!payload.callStatus || payload.callStatus < 3 || payload.callStatus > 19) {
      throw new ValidationError('Invalid callStatus');
    }

    if (!payload.cType || !['IBD', 'OBD', 'CTC', 'QC'].includes(payload.cType)) {
      throw new ValidationError('Invalid cType');
    }

    if (!payload.userId || typeof payload.userId !== 'string') {
      throw new ValidationError('Invalid userId');
    }

    // Validate time fields (optional - only validate if present)
    if (payload.ivrSTime && !this.isValidDateTime(payload.ivrSTime)) {
      throw new ValidationError('Invalid ivrSTime');
    }

    if (payload.ivrETime && !this.isValidDateTime(payload.ivrETime)) {
      throw new ValidationError('Invalid ivrETime');
    }

    // Validate durations are non-negative (only if present)
    if (payload.ivrDuration !== undefined && payload.ivrDuration < 0) {
      throw new ValidationError('Invalid ivrDuration value');
    }

    if (payload.talkDuration !== undefined && payload.talkDuration < 0) {
      throw new ValidationError('Invalid talkDuration value');
    }

    logger.debug('Call report payload validation passed', { callId: payload.callId });
  }

  /**
   * Process additional business logic for call report
   */
  private async processBusinessLogic(payload: IDeepcallWebhookPayload): Promise<void> {
    try {
      // Example: Update user statistics
      // await this.updateUserStatistics(payload.userId, payload);

      // Example: Trigger notifications for specific call statuses
      // if (payload.callStatus === 3) { // Both Answered
      //   await this.triggerSuccessNotification(payload);
      // }

      // Example: Update campaign statistics
      // await this.updateCampaignStatistics(payload.campId, payload);

      logger.debug('Business logic processed successfully', { callId: payload.callId });
    } catch (error) {
      logger.error('Error processing business logic', {
        error: error instanceof Error ? error.message : 'Unknown error',
        callId: payload.callId
      });
      // Don't throw error here to avoid failing the webhook
    }
  }

  /**
   * Transform webhook payload to database record format
   */
  private transformPayloadToDbRecord(payload: IDeepcallWebhookPayload): Partial<ICallReportRecord> {
    return {
      call_id: payload.callId,
      call_status: this.parseIntegerField(payload.callStatus),
      call_type: payload.cType,
      did_number: payload.DID || null,
      campaign_id: this.parseIntegerField(payload.campId),
      user_id: payload.userId,
      customer_number: payload.cNumber || null,
      master_agent: this.parseIntegerField(payload.masterAgent),
      master_agent_number: payload.masterAgentNumber || null,
      master_group_id: this.parseIntegerField(payload.masterGroupId),
      first_attended: payload.firstAttended || null,
      
      // Time fields
      ivr_start_time: this.parseDateTime(payload.ivrSTime),
      ivr_end_time: this.parseDateTime(payload.ivrETime),
      ivr_duration: this.parseIntegerField(payload.ivrDuration),
      first_answer_time: this.parseDateTime(payload.firstAnswerTime),
      last_hangup_time: this.parseDateTime(payload.lastHangupTime),
      last_first_duration: this.parseIntegerField(payload.lastFirstDuration),
      talk_duration: this.parseIntegerField(payload.talkDuration),
      customer_answer_start_time: this.parseDateTime(payload.custAnswerSTime),
      customer_answer_end_time: this.parseDateTime(payload.custAnswerETime),
      customer_answer_duration: this.parseIntegerField(payload.custAnswerDuration),
      agent_on_call_duration: this.parseIntegerField(payload.agentOnCallDuration),
      total_hold_duration: this.parseIntegerField(payload.totalHoldDuration),
      
      // Call flow
      ivr_execute_flow: payload.ivrExecuteFlow || null,
      hangup_by_source: this.parseIntegerField(payload.HangupBySourceDetected),
      forward: payload.forward === 'true',
      
      // Credits and resources
      total_credits_used: JSON.stringify(payload.totalCreditsUsed),
      ivr_ids: JSON.stringify(payload.ivrIdArr),
      
      // Agent and number history
      agent_history: JSON.stringify(payload.aH),
      agent_answered_history: JSON.stringify(payload.aAnsH),
      agent_history_detail: JSON.stringify(payload.aHDetail),
      number_history: JSON.stringify(payload.nH),
      number_history_detail: JSON.stringify(payload.nHDetail),
      
      // Recordings and CLI
      recordings: JSON.stringify(payload.recordings),
      cli_array: JSON.stringify(payload.cliArr)
    };
  }

  /**
   * Parse datetime string to Date object
   */
  private parseDateTime(dateTimeString: string): Date | null {
    try {
      if (!dateTimeString) return null;
      return new Date(dateTimeString);
    } catch (error) {
      logger.warn('Error parsing datetime', { dateTimeString, error });
      return null;
    }
  }

  /**
   * Validate datetime string format
   */
  private isValidDateTime(dateTimeString: string): boolean {
    try {
      const date = new Date(dateTimeString);
      return !isNaN(date.getTime());
    } catch (error) {
      return false;
    }
  }

  /**
   * Parse integer field, handling empty strings and invalid values
   */
  private parseIntegerField(value: any): number | null {
    try {
      if (value === null || value === undefined) return null;
      if (value === '') return null;
      if (typeof value === 'string' && value.trim() === '') return null;
      
      const parsed = parseInt(value, 10);
      return isNaN(parsed) ? null : parsed;
    } catch (error) {
      logger.warn('Error parsing integer field', { value, error });
      return null;
    }
  }
}
