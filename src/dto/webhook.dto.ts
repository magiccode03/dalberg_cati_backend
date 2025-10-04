import { IsString, IsNumber, IsEnum, IsOptional, IsArray, IsObject, IsBoolean, ValidateNested, IsDateString, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO for webhook verification request
 */
export class WebhookVerificationDto {
  @IsOptional()
  @IsBoolean()
  verification?: boolean;
}

/**
 * DTO for call status validation
 */
export class CallStatusDto {
  @IsNumber()
  @Min(3)
  @Max(19)
  callStatus!: number;
}

/**
 * DTO for call type validation
 */
export class CallTypeDto {
  @IsEnum(['IBD', 'OBD', 'CTC', 'QC'])
  cType!: 'IBD' | 'OBD' | 'CTC' | 'QC';
}

/**
 * DTO for credits used validation
 */
export class CreditsUsedDto {
  @IsNumber()
  freeHit!: number;

  @IsNumber()
  paidHit!: number;

  @IsNumber()
  amount!: number;
}

/**
 * DTO for agent history detail validation
 */
export class AgentHistoryDetailDto {
  @IsOptional()
  @IsString()
  CTC?: string | null;

  @IsNumber()
  agentId!: number;

  @IsNumber()
  groupId!: number;

  @IsEnum(['answered', 'failed'])
  status!: 'answered' | 'failed';

  @IsString()
  recording!: string;

  @IsEnum(['direct', 'forward'])
  ping!: 'direct' | 'forward';

  @IsString()
  agentNumber!: string;

  @IsString()
  visitId!: string;

  @IsString()
  nodeId!: string;

  @IsNumber()
  totalRingDuration!: number;

  @IsNumber()
  totalHoldDuration!: number;

  @IsNumber()
  talkDuration!: number;

  @IsString()
  talkSTime!: string;

  @IsString()
  talkETime!: string;

  @IsString()
  answerSTime!: string;

  @IsString()
  answerETime!: string;

  @IsNumber()
  answerDuration!: number;

  @IsString()
  cli!: string;

  @IsNumber()
  retry!: number;
}

/**
 * DTO for number history detail validation
 */
export class NumberHistoryDetailDto {
  @IsOptional()
  @IsString()
  CTC?: string | null;

  @IsEnum(['answered', 'failed'])
  status!: 'answered' | 'failed';

  @IsString()
  recording!: string;

  @IsEnum(['direct', 'forward'])
  ping!: 'direct' | 'forward';

  @IsString()
  number!: string;

  @IsString()
  visitId!: string;

  @IsOptional()
  @IsString()
  nodeId?: string | null;

  @IsNumber()
  totalRingDuration!: number;

  @IsNumber()
  totalHoldDuration!: number;

  @IsNumber()
  talkDuration!: number;

  @IsString()
  talkSTime!: string;

  @IsString()
  talkETime!: string;

  @IsString()
  answerSTime!: string;

  @IsString()
  answerETime!: string;

  @IsNumber()
  answerDuration!: number;

  @IsString()
  cli!: string;

  @IsNumber()
  retry!: number;
}

/**
 * DTO for recording validation
 */
export class RecordingDto {
  @IsString()
  nodeid!: string;

  @IsString()
  visitId!: string;

  @IsString()
  file!: string;

  @IsString()
  time!: string;
}

/**
 * DTO for CLI array validation
 */
export class CliArrayDto {
  @IsOptional()
  customer?: string[];

  // Dynamic keys for agent IDs
  [key: string]: string[] | undefined;
}

/**
 * DTO for complete Deepcall webhook payload validation
 */
export class DeepcallWebhookPayloadDto {
  @IsString()
  callId!: string;

  @IsNumber()
  @Min(3)
  @Max(19)
  callStatus!: number;

  @IsEnum(['IBD', 'OBD', 'CTC', 'QC'])
  cType!: 'IBD' | 'OBD' | 'CTC' | 'QC';

  @IsOptional()
  @IsString()
  DID?: string | null;

  @IsNumber()
  campId!: number;

  @IsString()
  userId!: string;

  // Time fields
  @IsOptional()
  @IsString()
  ivrSTime?: string;

  @IsOptional()
  @IsString()
  ivrETime?: string;

  @IsOptional()
  @IsNumber()
  ivrDuration?: number;

  @IsOptional()
  @IsString()
  firstAnswerTime?: string;

  @IsOptional()
  @IsString()
  lastHangupTime?: string;

  @IsOptional()
  @IsNumber()
  lastFirstDuration?: number;

  @IsOptional()
  @IsNumber()
  talkDuration?: number;

  @IsOptional()
  @IsString()
  custAnswerSTime?: string;

  @IsOptional()
  @IsString()
  custAnswerETime?: string;

  @IsOptional()
  @IsNumber()
  custAnswerDuration?: number;

  @IsOptional()
  @IsNumber()
  agentOnCallDuration?: number;

  @IsOptional()
  @IsNumber()
  totalHoldDuration?: number;

  // Call participants
  @IsOptional()
  @IsString()
  cNumber?: string | null;

  @IsOptional()
  @IsString()
  masterNumCTC?: string | null;

  @IsNumber()
  masterAgent!: number;

  @IsOptional()
  @IsString()
  masterAgentNumber?: string | null;

  @IsNumber()
  masterGroupId!: number;

  @IsOptional()
  @IsEnum(['customer', 'agent'])
  firstAttended?: 'customer' | 'agent' | null;

  // Call flow & control
  @IsString()
  ivrExecuteFlow!: string;

  @IsNumber()
  @Min(0)
  @Max(1)
  HangupBySourceDetected!: number;

  @IsString()
  @Transform(({ value }) => value === 'true' ? 'true' : 'false')
  forward!: string;

  // Credits & resources
  @ValidateNested()
  @Type(() => CreditsUsedDto)
  totalCreditsUsed!: CreditsUsedDto;

  @IsArray()
  @IsNumber({}, { each: true })
  ivrIdArr!: number[];

  // Agent and number history
  @IsArray()
  @IsNumber({}, { each: true })
  aH!: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  aAnsH!: number[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AgentHistoryDetailDto)
  aHDetail!: AgentHistoryDetailDto[];

  @IsArray()
  @IsString({ each: true })
  nH!: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NumberHistoryDetailDto)
  nHDetail!: NumberHistoryDetailDto[];

  // Recordings and CLI
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecordingDto)
  recordings!: RecordingDto[];

  @ValidateNested()
  @Type(() => CliArrayDto)
  cliArr!: CliArrayDto;
}

/**
 * DTO for webhook response
 */
export class WebhookResponseDto {
  @IsBoolean()
  success!: boolean;

  @IsString()
  message!: string;

  @IsOptional()
  @IsString()
  timestamp?: string;

  @IsOptional()
  data?: any;
}

/**
 * DTO for call report filters
 */
export class CallReportFiltersDto {
  @IsOptional()
  @IsString()
  callId?: string;

  @IsOptional()
  @IsNumber()
  @Min(3)
  @Max(19)
  callStatus?: number;

  @IsOptional()
  @IsEnum(['IBD', 'OBD', 'CTC', 'QC'])
  cType?: 'IBD' | 'OBD' | 'CTC' | 'QC';

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsNumber()
  campaignId?: number;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @IsOptional()
  @IsNumber()
  masterAgent?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

/**
 * DTO for call report query parameters
 */
export class CallReportQueryDto {
  @IsOptional()
  @IsString()
  call_id?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  call_status?: number;

  @IsOptional()
  @IsEnum(['IBD', 'OBD', 'CTC', 'QC'])
  call_type?: 'IBD' | 'OBD' | 'CTC' | 'QC';

  @IsOptional()
  @IsString()
  user_id?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  campaign_id?: number;

  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  master_agent?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sort_by?: string = 'created_at';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sort_order?: 'ASC' | 'DESC' = 'DESC';
}
