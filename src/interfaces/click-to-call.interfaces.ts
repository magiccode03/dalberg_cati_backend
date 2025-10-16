/**
 * Click-to-Call Interfaces for Sarv API Integration
 * Based on the Sarv Click-to-Call API specification
 */

/**
 * Click-to-Call Request Interface
 */
export interface IClickToCallRequest {
  from: number; // Source phone number, agent id, or group id
  to: number;   // Destination phone number, agent id, or group id
  fromType?: 'phone' | 'agent' | 'group'; // Type of from parameter
  toType?: 'phone' | 'agent' | 'group';   // Type of to parameter
}

/**
 * Click-to-Call Request Interface (with phone numbers as strings for validation)
 */
export interface IClickToCallPhoneRequest {
  from: string; // Source phone number
  to: string;   // Destination phone number
}

/**
 * Sarv Click-to-Call API Response Interface
 */
export interface ISarvClickToCallResponse {
  callId?: string;
  status: 'success' | 'error';
  message?: string;
  code?: number;
  data?: any;
}

/**
 * Click-to-Call Service Interface
 */
export interface IClickToCallService {
  initiateCall(request: IClickToCallPhoneRequest): Promise<ISarvClickToCallResponse>;
  initiateCallWithTypes(request: IClickToCallRequest): Promise<ISarvClickToCallResponse>;
  validatePhoneNumber(phoneNumber: string): boolean;
  formatPhoneNumber(phoneNumber: string): string;
  convertPhoneToNumber(phoneNumber: string): number;
}

/**
 * Click-to-Call Configuration Interface
 */
export interface IClickToCallConfig {
  baseUrl: string;
  userId: string;
  token: string;
  timeout?: number;
  retries?: number;
}

/**
 * Click-to-Call Error Interface
 */
export interface IClickToCallError {
  status: 'error';
  message: string;
  code: number;
  details?: any;
}

/**
 * Phone Number Validation Result Interface
 */
export interface IPhoneValidationResult {
  isValid: boolean;
  formatted: string;
  error?: string;
}

/**
 * Click-to-Call Response Interface (Our API Response)
 */
export interface IClickToCallApiResponse {
  success: boolean;
  message: string;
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
 * Click-to-Call Statistics Interface
 */
export interface IClickToCallStats {
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  successRate: number;
  averageResponseTime: number;
  lastCallTime?: string;
}

/**
 * Call History Record Interface
 */
export interface ICallHistoryRecord {
  id: number;
  callId?: string;
  from: string;
  to: string;
  status: 'initiated' | 'success' | 'failed' | 'pending';
  responseTime: number;
  errorMessage?: string;
  errorCode?: number;
  timestamp: Date;
  userId?: number;
  userAgent?: string;
  ipAddress?: string;
}
