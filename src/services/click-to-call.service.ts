import axios, { AxiosResponse } from 'axios';
import { 
  IClickToCallService, 
  IClickToCallRequest, 
  IClickToCallPhoneRequest,
  ISarvClickToCallResponse, 
  IClickToCallApiResponse,
  IPhoneValidationResult,
  IClickToCallStats,
  ICallHistoryRecord
} from '@/interfaces/click-to-call.interfaces';
import { externalApiConfig } from '@/config/environment';
import { logger } from '@/utils/logger';
import { ValidationError, ExternalServiceError } from '@/utils/errors';
import { MessageHelper } from '@/constants/messages';

export class ClickToCallService implements IClickToCallService {
  private readonly config = externalApiConfig.sarvCtc;
  private readonly timeout = 30000; // 30 seconds
  private readonly maxRetries = 3;

  /**
   * Initiate a click-to-call request to Sarv API (with phone numbers)
   */
  async initiateCall(request: IClickToCallPhoneRequest): Promise<ISarvClickToCallResponse> {
    try {
      logger.info('Initiating click-to-call request', {
        from: request.from,
        to: request.to
      });

      // Validate phone numbers
      if (!this.validatePhoneNumber(request.from)) {
        throw new ValidationError('Invalid from phone number format');
      }

      if (!this.validatePhoneNumber(request.to)) {
        throw new ValidationError('Invalid to phone number format');
      }

      // Format phone numbers and convert to integers
      const formattedFrom = this.formatPhoneNumber(request.from);
      const formattedTo = this.formatPhoneNumber(request.to);
      
      // Convert to numbers (remove + and country code for Sarv API)
      const fromNumber = this.convertPhoneToNumber(formattedFrom);
      const toNumber = this.convertPhoneToNumber(formattedTo);

      // Build API URL
      const apiUrl = this.buildApiUrl(fromNumber, toNumber);

      logger.debug('Making request to Sarv API', { url: apiUrl });

      // Make request to Sarv API with retry logic
      const response = await this.makeApiRequest(apiUrl);

      logger.info('Click-to-call request completed', {
        from: fromNumber,
        to: toNumber,
        formattedFrom,
        formattedTo,
        status: response.status,
        message: response.message
      });

      return response;

    } catch (error) {
      logger.error('Error initiating click-to-call request', {
        error: error instanceof Error ? error.message : 'Unknown error',
        from: request.from,
        to: request.to
      });

      if (error instanceof ValidationError) {
        throw error;
      }

      // Handle external service errors
      if (axios.isAxiosError(error)) {
        const errorResponse = error.response?.data as ISarvClickToCallResponse;
        throw new ExternalServiceError(
          errorResponse?.message || 'External service error',
          error.response?.status || 500,
          errorResponse
        );
      }

      throw new ExternalServiceError('Failed to initiate click-to-call request', 500);
    }
  }

  /**
   * Initiate a click-to-call request to Sarv API (with types)
   */
  async initiateCallWithTypes(request: IClickToCallRequest): Promise<ISarvClickToCallResponse> {
    try {
      logger.info('Initiating click-to-call request with types', {
        from: request.from,
        to: request.to,
        fromType: request.fromType,
        toType: request.toType
      });

      // Build API URL with types
      const apiUrl = this.buildApiUrlWithTypes(request);

      logger.debug('Making request to Sarv API with types', { url: apiUrl });

      // Make request to Sarv API with retry logic
      const response = await this.makeApiRequest(apiUrl);

      logger.info('Click-to-call request with types completed', {
        from: request.from,
        to: request.to,
        fromType: request.fromType,
        toType: request.toType,
        status: response.status,
        message: response.message
      });

      return response;

    } catch (error) {
      logger.error('Error initiating click-to-call request with types', {
        error: error instanceof Error ? error.message : 'Unknown error',
        from: request.from,
        to: request.to,
        fromType: request.fromType,
        toType: request.toType
      });

      if (error instanceof ValidationError) {
        throw error;
      }

      // Handle external service errors
      if (axios.isAxiosError(error)) {
        const errorResponse = error.response?.data as ISarvClickToCallResponse;
        throw new ExternalServiceError(
          errorResponse?.message || 'External service error',
          error.response?.status || 500,
          errorResponse
        );
      }

      throw new ExternalServiceError('Failed to initiate click-to-call request', 500);
    }
  }

  /**
   * Convert phone number string to integer for Sarv API
   */
  convertPhoneToNumber(phoneNumber: string): number {
    if (!phoneNumber) {
      throw new ValidationError('Phone number is required');
    }

    // Remove all non-digit characters
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // Remove country code if present (91 for India)
    let number = cleaned;
    if (number.startsWith('91') && number.length > 10) {
      number = number.substring(2);
    }
    
    // Convert to integer
    const result = parseInt(number, 10);
    
    if (isNaN(result) || result <= 0) {
      throw new ValidationError('Invalid phone number format');
    }
    
    return result;
  }

  /**
   * Validate phone number format
   */
  validatePhoneNumber(phoneNumber: string): boolean {
    if (!phoneNumber || typeof phoneNumber !== 'string') {
      return false;
    }

    // Remove all non-digit characters except +
    const cleaned = phoneNumber.replace(/[^\d+]/g, '');
    
    // Check if it starts with + (international format)
    if (cleaned.startsWith('+')) {
      // International format: + followed by 10-15 digits
      return /^\+[1-9]\d{9,14}$/.test(cleaned);
    } else {
      // National format: 10-15 digits, not starting with 0
      return /^[1-9]\d{9,14}$/.test(cleaned);
    }
  }

  /**
   * Format phone number for API
   */
  formatPhoneNumber(phoneNumber: string): string {
    if (!phoneNumber) {
      throw new ValidationError('Phone number is required');
    }

    // Remove all non-digit characters except +
    let cleaned = phoneNumber.replace(/[^\d+]/g, '');
    
    // If it doesn't start with +, assume it's a national number and add +91 for India
    if (!cleaned.startsWith('+')) {
      // If it starts with 0, remove it
      if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
      }
      // Add +91 for Indian numbers
      cleaned = '+91' + cleaned;
    }

    return cleaned;
  }

  /**
   * Build Sarv API URL
   */
  private buildApiUrl(from: number, to: number): string {
    const params = new URLSearchParams({
      user_id: this.config.userId,
      token: this.config.token,
      from: from.toString(),
      to: to.toString()
    });

    return `${this.config.baseUrl}/clickToCall/para?${params.toString()}`;
  }

  /**
   * Build Sarv API URL with types
   */
  private buildApiUrlWithTypes(request: IClickToCallRequest): string {
    const params = new URLSearchParams({
      user_id: this.config.userId,
      token: this.config.token,
      from: request.from.toString(),
      to: request.to.toString()
    });

    // Add type parameters if provided
    if (request.fromType) {
      params.append('fromType', request.fromType);
    }
    if (request.toType) {
      params.append('toType', request.toType);
    }

    return `${this.config.baseUrl}/clickToCall/para?${params.toString()}`;
  }

  /**
   * Make API request with retry logic
   */
  private async makeApiRequest(url: string, retryCount = 0): Promise<ISarvClickToCallResponse> {
    try {
      const response: AxiosResponse<ISarvClickToCallResponse> = await axios.get(url, {
        timeout: this.timeout,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'ConvergentView-Portal/1.0'
        }
      });

      return response.data;

    } catch (error) {
      logger.error(`API request failed (attempt ${retryCount + 1})`, {
        url,
        error: error instanceof Error ? error.message : 'Unknown error',
        retryCount
      });

      // Retry logic for network errors
      if (retryCount < this.maxRetries && this.shouldRetry(error)) {
        const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
        logger.info(`Retrying API request in ${delay}ms`, { retryCount: retryCount + 1 });
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.makeApiRequest(url, retryCount + 1);
      }

      // If it's an axios error with response, return the error response
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data as ISarvClickToCallResponse;
      }

      // For network errors or other issues, throw
      throw error;
    }
  }

  /**
   * Determine if we should retry the request
   */
  private shouldRetry(error: any): boolean {
    if (axios.isAxiosError(error)) {
      // Retry on network errors, timeouts, and 5xx errors
      return !error.response || (error.response.status >= 500 && error.response.status < 600);
    }
    return false;
  }

  /**
   * Get click-to-call statistics
   */
  async getStats(dateFrom?: Date, dateTo?: Date): Promise<IClickToCallStats> {
    try {
      logger.debug('Getting click-to-call statistics', { dateFrom, dateTo });

      // This would typically query a database for call history
      // For now, returning mock data
      const stats: IClickToCallStats = {
        totalCalls: 0,
        successfulCalls: 0,
        failedCalls: 0,
        successRate: 0,
        averageResponseTime: 0
      };

      logger.info('Click-to-call statistics retrieved', stats);
      return stats;

    } catch (error) {
      logger.error('Error getting click-to-call statistics', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Get call history
   */
  async getCallHistory(filters?: any): Promise<ICallHistoryRecord[]> {
    try {
      logger.debug('Getting call history', { filters });

      // This would typically query a database for call history
      // For now, returning empty array
      const history: ICallHistoryRecord[] = [];

      logger.info('Call history retrieved', { count: history.length });
      return history;

    } catch (error) {
      logger.error('Error getting call history', {
        error: error instanceof Error ? error.message : 'Unknown error',
        filters
      });
      throw error;
    }
  }

  /**
   * Validate phone number and return formatted result
   */
  async validatePhone(phoneNumber: string): Promise<IPhoneValidationResult> {
    try {
      logger.debug('Validating phone number', { phoneNumber });

      const isValid = this.validatePhoneNumber(phoneNumber);
      let formatted = '';
      let error = '';

      if (isValid) {
        try {
          formatted = this.formatPhoneNumber(phoneNumber);
        } catch (formatError) {
          error = formatError instanceof Error ? formatError.message : 'Formatting error';
        }
      } else {
        error = 'Invalid phone number format';
      }

      const result: IPhoneValidationResult = {
        isValid,
        formatted,
        error: error || undefined
      };

      logger.info('Phone validation completed', result);
      return result;

    } catch (error) {
      logger.error('Error validating phone number', {
        error: error instanceof Error ? error.message : 'Unknown error',
        phoneNumber
      });
      throw error;
    }
  }
}
