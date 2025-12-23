/**
 * Timezone utility functions
 * Ensures consistent time handling across the application
 */

import { logger } from './logger';

/**
 * Get current server time in UTC
 * ALWAYS use this for backend timestamps
 */
export function getCurrentUTCTime(): Date {
  return new Date(); // JavaScript Date is always in UTC internally
}

/**
 * Get current server time as ISO string (UTC)
 */
export function getCurrentUTCTimeISO(): string {
  return new Date().toISOString();
}

/**
 * Get current server timezone
 */
export function getServerTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Format date to ISO string with timezone info
 */
export function formatDateWithTimezone(date: Date, timezone?: string): string {
  return date.toISOString();
}

/**
 * Validate that a date is in the future
 */
export function isDateInFuture(date: Date, referenceDate?: Date): boolean {
  const ref = referenceDate || getCurrentUTCTime();
  return date.getTime() > ref.getTime();
}

/**
 * Validate that a date is in the past
 */
export function isDateInPast(date: Date, referenceDate?: Date): boolean {
  const ref = referenceDate || getCurrentUTCTime();
  return date.getTime() < ref.getTime();
}

/**
 * Get time difference in milliseconds
 */
export function getTimeDifference(date1: Date, date2: Date): number {
  return date1.getTime() - date2.getTime();
}

/**
 * Log timezone information for debugging
 */
export function logTimezoneInfo(context: string, data?: Record<string, any>): void {
  const now = getCurrentUTCTime();
  logger.debug(`Timezone Info [${context}]`, {
    serverTimezone: getServerTimezone(),
    serverTimeUTC: now.toISOString(),
    serverTimeLocal: now.toString(),
    serverTimestamp: now.getTime(),
    ...data
  });
}

/**
 * Ensure date is in UTC (convert if needed)
 */
export function ensureUTC(date: Date | string): Date {
  if (typeof date === 'string') {
    return new Date(date);
  }
  return date;
}

/**
 * Compare two dates with tolerance (for database timestamp precision)
 */
export function compareDatesWithTolerance(date1: Date, date2: Date, toleranceMs: number = 1000): number {
  const diff = date1.getTime() - date2.getTime();
  if (Math.abs(diff) <= toleranceMs) {
    return 0; // Considered equal within tolerance
  }
  return diff > 0 ? 1 : -1;
}

