/**
 * Utilities to format dates coming from DB.
 * If the original DB value is date-only (YYYY-MM-DD) we return YYYY-MM-DD.
 * If it contains time (YYYY-MM-DD HH:mm:ss or ISO) we return YYYY-MM-DD HH:mm:ss (space separated).
 */
export function formatDbDateCapi(value: any): string {
  if (value === null || value === undefined || value === '') return '';


  if (value instanceof Date) {
    const isDateOnly =
      value.getUTCHours() === 0 &&
      value.getUTCMinutes() === 0 &&
      value.getUTCSeconds() === 0 &&
      value.getUTCMilliseconds() === 0;

    if (isDateOnly) {
      return `${value.getUTCFullYear().toString().padStart(4, '0')}-${(value.getUTCMonth() + 1).toString().padStart(2, '0')}-${value.getUTCDate().toString().padStart(2, '0')}`;
    }

    // Return datetime in UTC
    const yyyy = value.getUTCFullYear();
    const mm = String(value.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(value.getUTCDate()).padStart(2, '0');
    const hh = String(value.getUTCHours()).padStart(2, '0');
    const mi = String(value.getUTCMinutes()).padStart(2, '0');
    const ss = String(value.getUTCSeconds()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  }

  // If value is a string, try to detect formats
  // if (typeof value === 'string') {
  if (typeof value === 'string' && (
    /^\d{4}-\d{2}-\d{2}/.test(value) ||      // starts with YYYY-MM-DD
    /^\d{4}\/\d{2}\/\d{2}/.test(value)       // or YYYY/MM/DD
  )) {
    const trimmed = value.trim();

    // yyyy-mm-dd
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

    // yyyy-mm-dd hh:mm:ss
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed;

    // ISO-like: 2025-12-01T09:30:15(.123)?Z?
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?$/.test(trimmed)) {
      // Convert to space-separated without fractional seconds / trailing Z
      return trimmed.replace('T', ' ').split('.')[0].replace(/Z$/, '');
    }

    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      return formatDbDateCapi(parsed);
    }
  }

  return String(value);
}

export default formatDbDateCapi;
