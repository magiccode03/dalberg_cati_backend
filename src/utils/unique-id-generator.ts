/**
 * Utility for generating unique alphanumeric IDs
 */

/**
 * Generate a unique alphanumeric ID
 * @param length - Length of the ID (default: 8)
 * @param prefix - Optional prefix for the ID
 * @returns Unique alphanumeric ID
 */
export const generateUniqueId = (length: number = 8, prefix: string = ''): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = prefix;
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

/**
 * Generate a unique ID with timestamp for better uniqueness
 * @param prefix - Optional prefix for the ID
 * @returns Unique ID with timestamp
 */
export const generateUniqueIdWithTimestamp = (prefix: string = ''): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomPart = generateUniqueId(4);
  return `${prefix}${timestamp}${randomPart}`;
};

/**
 * Validate if a string is a valid unique ID format
 * @param id - ID to validate
 * @returns True if valid, false otherwise
 */
export const isValidUniqueId = (id: string): boolean => {
  const regex = /^[A-Za-z0-9]+$/;
  return regex.test(id) && id.length >= 3 && id.length <= 20;
};
