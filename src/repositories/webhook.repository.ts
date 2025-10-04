import { executeCatiQuery, executeCatiQueryOne, executeCatiInsert } from '@/database/cati';
import {
  ICallReportRecord,
  ICallReportFilters,
  ICallStatusSummary,
  IAgentPerformance,
  ICampaignAnalysis
} from '@/interfaces/webhook.interfaces';
import { logger } from '@/utils/logger';

export class WebhookRepository {
  private readonly TABLE_NAME = 'call_reports';

  /**
   * Create a new call report record
   */
  async create(data: Partial<ICallReportRecord>): Promise<ICallReportRecord> {
    try {
      logger.debug('Creating call report record', { callId: data.call_id });

      const query = `
        INSERT INTO ${this.TABLE_NAME} (
          call_id, call_status, call_type, did_number, campaign_id, user_id,
          customer_number, master_agent, master_agent_number, master_group_id, first_attended,
          ivr_start_time, ivr_end_time, ivr_duration, first_answer_time, last_hangup_time,
          last_first_duration, talk_duration, customer_answer_start_time, customer_answer_end_time,
          customer_answer_duration, agent_on_call_duration, total_hold_duration,
          ivr_execute_flow, hangup_by_source, forward, total_credits_used, ivr_ids,
          agent_history, agent_answered_history, agent_history_detail, number_history,
          number_history_detail, recordings, cli_array
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )
      `;

      const params = [
        data.call_id,
        data.call_status,
        data.call_type,
        data.did_number,
        data.campaign_id,
        data.user_id,
        data.customer_number,
        data.master_agent,
        data.master_agent_number,
        data.master_group_id,
        data.first_attended,
        data.ivr_start_time,
        data.ivr_end_time,
        data.ivr_duration,
        data.first_answer_time,
        data.last_hangup_time,
        data.last_first_duration,
        data.talk_duration,
        data.customer_answer_start_time,
        data.customer_answer_end_time,
        data.customer_answer_duration,
        data.agent_on_call_duration,
        data.total_hold_duration,
        data.ivr_execute_flow,
        data.hangup_by_source,
        data.forward,
        data.total_credits_used,
        data.ivr_ids,
        data.agent_history,
        data.agent_answered_history,
        data.agent_history_detail,
        data.number_history,
        data.number_history_detail,
        data.recordings,
        data.cli_array
      ];

      const result = await executeCatiInsert(query, params);
      const insertId = result.insertId;

      logger.info('Call report record created successfully', { 
        callId: data.call_id, 
        insertId 
      });

      return await this.findById(insertId) as ICallReportRecord;
    } catch (error) {
      logger.error('Error creating call report record', {
        error: error instanceof Error ? error.message : 'Unknown error',
        callId: data.call_id
      });
      throw error;
    }
  }

  /**
   * Find call report by ID
   */
  async findById(id: number): Promise<ICallReportRecord | null> {
    try {
      logger.debug('Finding call report by ID', { id });

      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE id = ?`;
      const result = await executeCatiQueryOne(query, [id]);

      return result as ICallReportRecord | null;
    } catch (error) {
      logger.error('Error finding call report by ID', {
        error: error instanceof Error ? error.message : 'Unknown error',
        id
      });
      throw error;
    }
  }

  /**
   * Find call report by call ID
   */
  async findByCallId(callId: string): Promise<ICallReportRecord | null> {
    try {
      logger.debug('Finding call report by call ID', { callId });

      const query = `SELECT * FROM ${this.TABLE_NAME} WHERE call_id = ?`;
      const result = await executeCatiQueryOne(query, [callId]);

      return result as ICallReportRecord | null;
    } catch (error) {
      logger.error('Error finding call report by call ID', {
        error: error instanceof Error ? error.message : 'Unknown error',
        callId
      });
      throw error;
    }
  }

  /**
   * Find multiple call reports with filters
   */
  async findMany(filters?: ICallReportFilters): Promise<ICallReportRecord[]> {
    try {
      logger.debug('Finding call reports with filters', { filters });

      const { whereClause, params } = this.buildWhereClause(filters);
      
      let query = `SELECT * FROM ${this.TABLE_NAME}`;
      
      if (whereClause) {
        query += ` WHERE ${whereClause}`;
      }

      // Add sorting
      query += ` ORDER BY created_at DESC`;

      // Add pagination
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query += ` LIMIT ${filters.limit} OFFSET ${offset}`;
      }

      const results = await executeCatiQuery(query, params);

      logger.info('Call reports found', { count: (results as any[]).length });
      return results as ICallReportRecord[];
    } catch (error) {
      logger.error('Error finding call reports', {
        error: error instanceof Error ? error.message : 'Unknown error',
        filters
      });
      throw error;
    }
  }

  /**
   * Get call status summary
   */
  async getCallStatusSummary(dateFrom?: Date, dateTo?: Date): Promise<ICallStatusSummary[]> {
    try {
      logger.debug('Getting call status summary', { dateFrom, dateTo });

      let query = `
        SELECT 
          call_status,
          COUNT(*) as count,
          AVG(ivr_duration) as avg_duration,
          AVG(talk_duration) as avg_talk_duration
        FROM ${this.TABLE_NAME}
      `;

      const params: any[] = [];
      const conditions: string[] = [];

      if (dateFrom) {
        conditions.push('created_at >= ?');
        params.push(dateFrom);
      }

      if (dateTo) {
        conditions.push('created_at <= ?');
        params.push(dateTo);
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }

      query += ` GROUP BY call_status ORDER BY call_status`;

      const results = await executeCatiQuery(query, params);

      logger.info('Call status summary retrieved', { count: (results as any[]).length });
      return results as ICallStatusSummary[];
    } catch (error) {
      logger.error('Error getting call status summary', {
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
      logger.debug('Getting agent performance data', { dateFrom, dateTo });

      let query = `
        SELECT 
          master_agent as agent_id,
          COUNT(*) as total_calls,
          SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) as answered_calls,
          AVG(talk_duration) as avg_talk_duration
        FROM ${this.TABLE_NAME}
        WHERE master_agent IS NOT NULL
      `;

      const params: any[] = [];

      if (dateFrom) {
        query += ` AND created_at >= ?`;
        params.push(dateFrom);
      }

      if (dateTo) {
        query += ` AND created_at <= ?`;
        params.push(dateTo);
      }

      query += ` GROUP BY master_agent ORDER BY total_calls DESC`;

      const results = await executeCatiQuery(query, params);

      // Calculate answer rate for each agent
      const performance = (results as any[]).map((row: any) => ({
        agent_id: row.agent_id,
        total_calls: row.total_calls,
        answered_calls: row.answered_calls,
        avg_talk_duration: Math.round(row.avg_talk_duration || 0),
        answer_rate: row.total_calls > 0 ? Math.round((row.answered_calls / row.total_calls) * 100) : 0
      }));

      logger.info('Agent performance data retrieved', { count: performance.length });
      return performance as IAgentPerformance[];
    } catch (error) {
      logger.error('Error getting agent performance data', {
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
      logger.debug('Getting campaign analysis data', { dateFrom, dateTo });

      let query = `
        SELECT 
          campaign_id,
          call_type,
          COUNT(*) as total_calls,
          AVG(ivr_duration) as avg_duration,
          SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) as successful_calls
        FROM ${this.TABLE_NAME}
      `;

      const params: any[] = [];
      const conditions: string[] = [];

      if (dateFrom) {
        conditions.push('created_at >= ?');
        params.push(dateFrom);
      }

      if (dateTo) {
        conditions.push('created_at <= ?');
        params.push(dateTo);
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }

      query += ` GROUP BY campaign_id, call_type ORDER BY total_calls DESC`;

      const results = await executeCatiQuery(query, params);

      // Calculate success rate for each campaign
      const analysis = (results as any[]).map((row: any) => ({
        campaign_id: row.campaign_id,
        call_type: row.call_type,
        total_calls: row.total_calls,
        avg_duration: Math.round(row.avg_duration || 0),
        successful_calls: row.successful_calls,
        success_rate: row.total_calls > 0 ? Math.round((row.successful_calls / row.total_calls) * 100) : 0
      }));

      logger.info('Campaign analysis data retrieved', { count: analysis.length });
      return analysis as ICampaignAnalysis[];
    } catch (error) {
      logger.error('Error getting campaign analysis data', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Count call reports with filters
   */
  async count(filters?: ICallReportFilters): Promise<number> {
    try {
      logger.debug('Counting call reports with filters', { filters });

      const { whereClause, params } = this.buildWhereClause(filters);
      
      let query = `SELECT COUNT(*) as count FROM ${this.TABLE_NAME}`;
      
      if (whereClause) {
        query += ` WHERE ${whereClause}`;
      }

      const result = await executeCatiQueryOne(query, params);

      return (result as any).count || 0;
    } catch (error) {
      logger.error('Error counting call reports', {
        error: error instanceof Error ? error.message : 'Unknown error',
        filters
      });
      throw error;
    }
  }

  /**
   * Build WHERE clause and parameters for filtering
   */
  private buildWhereClause(filters?: ICallReportFilters): { whereClause: string; params: any[] } {
    if (!filters) {
      return { whereClause: '', params: [] };
    }

    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.callId) {
      conditions.push('call_id = ?');
      params.push(filters.callId);
    }

    if (filters.callStatus !== undefined) {
      conditions.push('call_status = ?');
      params.push(filters.callStatus);
    }

    if (filters.cType) {
      conditions.push('call_type = ?');
      params.push(filters.cType);
    }

    if (filters.userId) {
      conditions.push('user_id = ?');
      params.push(filters.userId);
    }

    if (filters.campaignId !== undefined) {
      conditions.push('campaign_id = ?');
      params.push(filters.campaignId);
    }

    if (filters.masterAgent !== undefined) {
      conditions.push('master_agent = ?');
      params.push(filters.masterAgent);
    }

    if (filters.dateFrom) {
      conditions.push('created_at >= ?');
      params.push(filters.dateFrom);
    }

    if (filters.dateTo) {
      conditions.push('created_at <= ?');
      params.push(filters.dateTo);
    }

    const whereClause = conditions.length > 0 ? conditions.join(' AND ') : '';
    return { whereClause, params };
  }
}
