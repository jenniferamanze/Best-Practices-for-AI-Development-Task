import type { ParseDateOptions } from './types';

/**
 * Safely parse various date inputs into a Date object
 * @param input - Date input (Date, number, or string)
 * @param options - Parsing options
 * @returns Parsed Date or null if invalid
 */
export function parseDate(
  input: Date | number | string,
  options: ParseDateOptions = {}
): Date | null {
  // Handle null/undefined
  if (input == null) {
    return null;
  }

  // Handle Date objects
  if (input instanceof Date) {
    return isValidDate(input) ? input : null;
  }

  // Handle numbers (timestamps)
  if (typeof input === 'number') {
    // Check if it's a reasonable timestamp
    if (!isFinite(input) || input < -8640000000000000 || input > 8640000000000000) {
      return null;
    }
    
    const date = new Date(input);
    return isValidDate(date) ? date : null;
  }

  // Handle strings
  if (typeof input === 'string') {
    const trimmed = input.trim();
    
    // Empty string
    if (trimmed === '') {
      return null;
    }

    // Try ISO 8601 format first (most reliable)
    if (isISO8601(trimmed)) {
      const date = new Date(trimmed);
      return isValidDate(date) ? date : null;
    }

    // Try timestamp string
    const timestamp = Number(trimmed);
    if (!isNaN(timestamp) && isFinite(timestamp)) {
      return parseDate(timestamp, options);
    }

    // Try common formats
    const date = tryCommonFormats(trimmed, options);
    if (date && isValidDate(date)) {
      return date;
    }

    return null;
  }

  return null;
}

/**
 * Check if a Date object is valid
 */
function isValidDate(date: Date): boolean {
  return date instanceof Date && !isNaN(date.getTime());
}

/**
 * Check if string looks like ISO 8601
 */
function isISO8601(str: string): boolean {
  // Basic ISO 8601 pattern check
  const isoPattern = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/;
  return isoPattern.test(str);
}

/**
 * Try to parse common date formats
 */
function tryCommonFormats(str: string, options: ParseDateOptions): Date | null {
  const formats = [
    // MM/DD/YYYY or MM-DD-YYYY
    /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,
    // YYYY-MM-DD
    /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
    // DD/MM/YYYY or DD-MM-YYYY
    /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,
    // MM/DD/YY or MM-DD-YY
    /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2})$/,
  ];

  for (const pattern of formats) {
    const match = str.match(pattern);
    if (!match) continue;

    const [, part1, part2, part3] = match;
    const num1 = parseInt(part1, 10);
    const num2 = parseInt(part2, 10);
    const num3 = parseInt(part3, 10);

    let year: number;
    let month: number;
    let day: number;

    // Determine format based on values
    if (num3 > 31) {
      // YYYY-MM-DD format
      year = num1;
      month = num2 - 1; // JavaScript months are 0-indexed
      day = num3;
    } else if (num1 > 12) {
      // DD/MM/YYYY format
      year = num3 > 50 ? 1900 + num3 : 2000 + num3;
      month = num2 - 1;
      day = num1;
    } else if (num2 > 12) {
      // MM/DD/YYYY format
      year = num3 > 50 ? 1900 + num3 : 2000 + num3;
      month = num1 - 1;
      day = num2;
    } else {
      // Ambiguous - assume MM/DD/YYYY for US format
      year = num3 > 50 ? 1900 + num3 : 2000 + num3;
      month = num1 - 1;
      day = num2;
    }

    // Validate date components
    if (year < 1000 || year > 9999) continue;
    if (month < 0 || month > 11) continue;
    if (day < 1 || day > 31) continue;

    const date = new Date(year, month, day);
    
    // Check if the date is valid (handles leap years, etc.)
    if (date.getFullYear() === year && 
        date.getMonth() === month && 
        date.getDate() === day) {
      return date;
    }
  }

  return null;
}

/**
 * Parse date with timezone consideration
 */
export function parseDateWithTimezone(
  input: string,
  timeZone: string = 'UTC'
): Date | null {
  // For now, we'll use the basic parsing
  // In a full implementation, you might want to use a library like date-fns-tz
  // or implement timezone conversion logic
  return parseDate(input);
}
