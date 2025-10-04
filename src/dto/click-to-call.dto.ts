import { IsString, IsNotEmpty, IsOptional, IsPhoneNumber, Matches, MinLength, MaxLength, IsNumber, IsIn } from 'class-validator';

/**
 * DTO for Click-to-Call request validation (phone numbers)
 */
export class ClickToCallDto {
  @IsString()
  @IsNotEmpty({ message: 'From phone number is required' })
  @MinLength(10, { message: 'From phone number must be at least 10 digits' })
  @MaxLength(15, { message: 'From phone number must not exceed 15 digits' })
  @Matches(/^[\+]?[1-9][\d]{0,14}$/, { message: 'Invalid from phone number format' })
  from!: string;

  @IsString()
  @IsNotEmpty({ message: 'To phone number is required' })
  @MinLength(10, { message: 'To phone number must be at least 10 digits' })
  @MaxLength(15, { message: 'To phone number must not exceed 15 digits' })
  @Matches(/^[\+]?[1-9][\d]{0,14}$/, { message: 'Invalid to phone number format' })
  to!: string;
}

/**
 * DTO for Click-to-Call request validation (with types)
 */
export class ClickToCallWithTypesDto {
  @IsNumber({}, { message: 'From must be a valid number' })
  @IsNotEmpty({ message: 'From is required' })
  from!: number;

  @IsNumber({}, { message: 'To must be a valid number' })
  @IsNotEmpty({ message: 'To is required' })
  to!: number;

  @IsOptional()
  @IsString()
  @IsIn(['phone', 'agent', 'group'], { message: 'fromType must be phone, agent, or group' })
  fromType?: 'phone' | 'agent' | 'group';

  @IsOptional()
  @IsString()
  @IsIn(['phone', 'agent', 'group'], { message: 'toType must be phone, agent, or group' })
  toType?: 'phone' | 'agent' | 'group';
}

/**
 * DTO for Click-to-Call query parameters
 */
export class ClickToCallQueryDto {
  @IsOptional()
  @IsString()
  from?: string;

  @IsOptional()
  @IsString()
  to?: string;

  @IsOptional()
  @IsString()
  status?: 'initiated' | 'success' | 'failed' | 'pending';

  @IsOptional()
  @IsString()
  date_from?: string;

  @IsOptional()
  @IsString()
  date_to?: string;

  @IsOptional()
  @IsString()
  user_id?: string;

  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;

  @IsOptional()
  @IsString()
  sort_by?: string = 'timestamp';

  @IsOptional()
  @IsString()
  sort_order?: 'ASC' | 'DESC' = 'DESC';
}

/**
 * DTO for Click-to-Call response
 */
export class ClickToCallResponseDto {
  success!: boolean;
  message!: string;
  data?: {
    callId?: string;
    status: string;
    from: string;
    to: string;
    timestamp: string;
  };
  error?: {
    code: number;
    message: string;
    details?: any;
  };
}

/**
 * DTO for Click-to-Call statistics
 */
export class ClickToCallStatsDto {
  totalCalls!: number;
  successfulCalls!: number;
  failedCalls!: number;
  successRate!: number;
  averageResponseTime!: number;
  lastCallTime?: string;
}

/**
 * DTO for Call history record
 */
export class CallHistoryRecordDto {
  id!: number;
  callId?: string;
  from!: string;
  to!: string;
  status!: 'initiated' | 'success' | 'failed' | 'pending';
  responseTime!: number;
  errorMessage?: string;
  errorCode?: number;
  timestamp!: Date;
  userId?: number;
  userAgent?: string;
  ipAddress?: string;
}

/**
 * DTO for Phone number validation
 */
export class PhoneValidationDto {
  @IsString()
  @IsNotEmpty({ message: 'Phone number is required' })
  @MinLength(10, { message: 'Phone number must be at least 10 digits' })
  @MaxLength(15, { message: 'Phone number must not exceed 15 digits' })
  @Matches(/^[\+]?[1-9][\d]{0,14}$/, { message: 'Invalid phone number format' })
  phone!: string;
}

/**
 * DTO for Phone validation response
 */
export class PhoneValidationResponseDto {
  isValid!: boolean;
  formatted!: string;
  error?: string;
}

/**
 * DTO for Bulk Click-to-Call request
 */
export class BulkClickToCallDto {
  @IsNotEmpty({ message: 'Calls array is required' })
  calls!: ClickToCallDto[];
}

/**
 * DTO for Bulk Click-to-Call response
 */
export class BulkClickToCallResponseDto {
  success!: boolean;
  message!: string;
  data?: {
    totalCalls: number;
    successfulCalls: number;
    failedCalls: number;
    results: ClickToCallResponseDto[];
  };
  error?: {
    code: number;
    message: string;
    details?: any;
  };
}
