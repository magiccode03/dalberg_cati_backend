/**
 * Webhook Interfaces for Deepcall Report Webhook Integration
 * Based on the Deepcall webhook specification
 */

/**
 * Core Call Information Interface
 */
export interface ICallReport {
  callId: string;
  callStatus: number;
  cType: 'IBD' | 'OBD' | 'CTC' | 'QC';
  DID?: string | null;
  campId: number;
  userId: string;
}

/**
 * Time Information Interface
 */
export interface ICallTimeInfo {
  ivrSTime: string; // "YYYY-MM-DD HH:MM:SS"
  ivrETime: string; // "YYYY-MM-DD HH:MM:SS"
  ivrDuration: number; // seconds
  firstAnswerTime: string; // "YYYY-MM-DD HH:MM:SS"
  lastHangupTime: string; // "YYYY-MM-DD HH:MM:SS"
  lastFirstDuration: number; // seconds
  talkDuration: number; // seconds
  custAnswerSTime: string; // "YYYY-MM-DD HH:MM:SS"
  custAnswerETime: string; // "YYYY-MM-DD HH:MM:SS"
  custAnswerDuration: number; // seconds
  agentOnCallDuration: number; // seconds
  totalHoldDuration: number; // seconds
}

/**
 * Call Participants Interface
 */
export interface ICallParticipants {
  cNumber?: string | null; // Customer Number (E164 format)
  masterNumCTC?: string | null; // Master number for CTC calls
  masterAgent: number; // First attending agent ID
  masterAgentNumber?: string | null; // Master agent number (E164 format)
  masterGroupId: number; // Agent Group ID for masterAgent
  firstAttended: 'customer' | 'agent' | null; // First answerer
}

/**
 * Call Flow & Control Interface
 */
export interface ICallFlowControl {
  ivrExecuteFlow: string; // Node-by-node IVR execution
  HangupBySourceDetected: number; // 0: customer/caller, 1: system
  forward: string; // "true" or "false"
}

/**
 * Credits & Resources Interface
 */
export interface ICallCredits {
  totalCreditsUsed: {
    freeHit: number;
    paidHit: number;
    amount: number;
  };
  ivrIdArr: number[]; // IVR IDs used during call
}

/**
 * Agent History Detail Interface
 */
export interface IAgentHistoryDetail {
  CTC?: string | null; // "null", "to", or "from"
  agentId: number; // Agent ID
  groupId: number; // Group ID at calling time
  status: 'answered' | 'failed'; // Agent status
  recording: string; // Recording file path
  ping: 'direct' | 'forward'; // Call type
  agentNumber: string; // Agent number (E164 format)
  visitId: string; // Unique visit ID
  nodeId: string; // Node ID (e.g., "#7")
  totalRingDuration: number; // Ring duration (seconds)
  totalHoldDuration: number; // Hold duration (seconds)
  talkDuration: number; // Talk duration (seconds)
  talkSTime: string; // Talk start time
  talkETime: string; // Talk end time
  answerSTime: string; // Answer start time
  answerETime: string; // Answer end time
  answerDuration: number; // Answer duration (seconds)
  cli: string; // Caller ID (E164 format)
  retry: number; // Retry count
}

/**
 * Number History Detail Interface
 */
export interface INumberHistoryDetail {
  CTC?: string | null; // "null", "to", or "from"
  status: 'answered' | 'failed'; // Number status
  recording: string; // Recording file path
  ping: 'direct' | 'forward'; // Call type
  number: string; // Number passed in CTC API
  visitId: string; // Unique visit ID
  nodeId?: string | null; // Node ID (e.g., "#7")
  totalRingDuration: number; // Ring duration (seconds)
  totalHoldDuration: number; // Hold duration (seconds)
  talkDuration: number; // Talk duration (seconds)
  talkSTime: string; // Talk start time
  talkETime: string; // Talk end time
  answerSTime: string; // Answer start time
  answerETime: string; // Answer end time
  answerDuration: number; // Answer duration (seconds)
  cli: string; // Caller ID (E164 format)
  retry: number; // Retry count
}

/**
 * Recording Information Interface
 */
export interface ICallRecording {
  nodeid: string; // Node ID
  visitId: string; // Visit ID of agent/number
  file: string; // Recording file path
  time: string; // Recording time
}

/**
 * CLI Array Interface
 */
export interface ICliArray {
  [agentId: string]: string[];
  customer: string[];
}

/**
 * Complete Deepcall Webhook Payload Interface
 */
export interface IDeepcallWebhookPayload extends 
  ICallReport, 
  ICallTimeInfo, 
  ICallParticipants, 
  ICallFlowControl, 
  ICallCredits {
  // Agent and number history
  aH: number[]; // Agent History - IDs of all agents called
  aAnsH: number[]; // Agent Answered History - IDs of agents who answered
  aHDetail: IAgentHistoryDetail[]; // Agent History Detail
  nH: string[]; // Number History - All phone numbers called during CTC
  nHDetail: INumberHistoryDetail[]; // Number History Detail
  
  // Recordings and CLI
  recordings: ICallRecording[]; // Recording information
  cliArr: ICliArray; // Caller ID information
}

/**
 * Webhook Verification Request Interface
 */
export interface IWebhookVerificationRequest {
  verification?: boolean;
}

/**
 * Webhook Response Interface
 */
export interface IWebhookResponse {
  success: boolean;
  message: string;
  timestamp?: string;
  data?: any;
}

/**
 * Webhook Service Interface
 */
export interface IWebhookService {
  verifyWebhook(request: IWebhookVerificationRequest): Promise<string>;
  processCallReport(payload: IDeepcallWebhookPayload): Promise<void>;
  saveCallReport(payload: IDeepcallWebhookPayload): Promise<void>;
  getCallReports(filters?: ICallReportFilters): Promise<ICallReportRecord[]>;
  getCallReportById(callId: string): Promise<ICallReportRecord | null>;
}

/**
 * Call Report Filters Interface
 */
export interface ICallReportFilters {
  callId?: string;
  callStatus?: number;
  cType?: 'IBD' | 'OBD' | 'CTC' | 'QC';
  userId?: string;
  campaignId?: number;
  dateFrom?: Date;
  dateTo?: Date;
  masterAgent?: number;
  page?: number;
  limit?: number;
}

/**
 * Call Report Record Interface (Database Record)
 */
export interface ICallReportRecord {
  id: number;
  call_id: string;
  call_status: number;
  call_type: 'IBD' | 'OBD' | 'CTC' | 'QC';
  did_number?: string | null;
  campaign_id: number;
  user_id: string;
  customer_number?: string | null;
  master_agent: number;
  master_agent_number?: string | null;
  master_group_id: number;
  first_attended?: 'customer' | 'agent' | null;
  
  // Time fields
  ivr_start_time?: Date | null;
  ivr_end_time?: Date | null;
  ivr_duration: number;
  first_answer_time?: Date | null;
  last_hangup_time?: Date | null;
  last_first_duration: number;
  talk_duration: number;
  customer_answer_start_time?: Date | null;
  customer_answer_end_time?: Date | null;
  customer_answer_duration: number;
  agent_on_call_duration: number;
  total_hold_duration: number;
  
  // Call flow
  ivr_execute_flow?: string | null;
  hangup_by_source: number;
  forward: boolean;
  
  // Credits and resources
  total_credits_used: string; // JSON string
  ivr_ids: string; // JSON string
  
  // Agent and number history
  agent_history: string; // JSON string
  agent_answered_history: string; // JSON string
  agent_history_detail: string; // JSON string
  number_history: string; // JSON string
  number_history_detail: string; // JSON string
  
  // Recordings and CLI
  recordings: string; // JSON string
  cli_array: string; // JSON string
  
  // Metadata
  created_at: Date;
  updated_at: Date;
}

/**
 * Call Status Summary Interface
 */
export interface ICallStatusSummary {
  call_status: number;
  count: number;
  avg_duration: number;
  avg_talk_duration: number;
}

/**
 * Agent Performance Interface
 */
export interface IAgentPerformance {
  agent_id: number;
  total_calls: number;
  answered_calls: number;
  avg_talk_duration: number;
  answer_rate: number;
}

/**
 * Campaign Analysis Interface
 */
export interface ICampaignAnalysis {
  campaign_id: number;
  call_type: 'IBD' | 'OBD' | 'CTC' | 'QC';
  total_calls: number;
  avg_duration: number;
  successful_calls: number;
  success_rate: number;
}
