import { env } from '@/config/environment';

/**
 * Log levels enum
 */
enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
}

/**
 * Logger class for structured logging
 */
class Logger {
  private logLevel: LogLevel;

  constructor() {
    this.logLevel = this.getLogLevel(env.LOG_LEVEL);
  }

  /**
   * Get log level from environment variable
   */
  private getLogLevel(level: string): LogLevel {
    switch (level.toLowerCase()) {
      case 'error':
        return LogLevel.ERROR;
      case 'warn':
        return LogLevel.WARN;
      case 'info':
        return LogLevel.INFO;
      case 'debug':
        return LogLevel.DEBUG;
      default:
        return LogLevel.INFO;
    }
  }

  /**
   * Format log message with timestamp and level
   */
  private formatMessage(level: string, message: string, meta?: unknown): string {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...(meta && typeof meta === 'object' ? { meta } : {}),
    };

    return JSON.stringify(logEntry);
  }

  /**
   * Log error message
   */
  error(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.ERROR) {
      console.error(this.formatMessage('ERROR', message, meta));
    }
  }

  /**
   * Log warning message
   */
  warn(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.WARN) {
      console.warn(this.formatMessage('WARN', message, meta));
    }
  }

  /**
   * Log info message
   */
  info(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.INFO) {
      console.log(this.formatMessage('INFO', message, meta));
    }
  }

  /**
   * Log debug message
   */
  debug(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.DEBUG) {
      console.log(this.formatMessage('DEBUG', message, meta));
    }
  }

  /**
   * Log HTTP request
   */
  http(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.INFO) {
      console.log(this.formatMessage('HTTP', message, meta));
    }
  }

  /**
   * Log database query
   */
  query(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.DEBUG) {
      console.log(this.formatMessage('QUERY', message, meta));
    }
  }

  /**
   * Log performance metrics
   */
  performance(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.INFO) {
      console.log(this.formatMessage('PERFORMANCE', message, meta));
    }
  }

  /**
   * Log security events
   */
  security(message: string, meta?: unknown): void {
    if (this.logLevel >= LogLevel.WARN) {
      console.warn(this.formatMessage('SECURITY', message, meta));
    }
  }
}

/**
 * Export logger instance
 */
export const logger = new Logger();
