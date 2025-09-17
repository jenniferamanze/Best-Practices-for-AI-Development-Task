import { intlCache } from './intlCache';
import { FORMAT_TOKENS, PRESET_FORMATS } from './tokens';
import { parseDate } from './parseDate';
import type { FormatDateOptions } from './types';

/**
 * Format a date using a custom format string
 * @param date - Date to format (Date, number, or string)
 * @param format - Format string with tokens (e.g., 'YYYY-MM-DD HH:mm:ss')
 * @param options - Formatting options
 * @returns Formatted date string
 */
export function formatDate(
  date: Date | number | string,
  format: string = 'YYYY-MM-DD',
  options: FormatDateOptions = {}
): string {
  const parsedDate = parseDate(date, { timeZone: options.timeZone });

  if (!parsedDate) {
    if (options.throwOnInvalid) throw new Error(`Invalid date: ${date}`);
    return options.fallback || '';
  }

  // Built-in presets
  if (isPresetFormat(format)) {
    return formatWithPreset(parsedDate, format, options);
  }

  // Special keywords (ISO/RFC etc.)
  const special = formatSpecialKeywords(parsedDate, format);
  if (special != null) return special;

  // Normalize external dialects (strftime, date-fns-like) to internal tokens
  const normalizedFormat = normalizeFormatDialect(format);

  // Token-driven formatting
  return formatWithTokens(parsedDate, normalizedFormat, options);
}

/**
 * Format date using preset formats
 */
function formatWithPreset(
  date: Date,
  preset: string,
  options: FormatDateOptions
): string {
  const formatString = PRESET_FORMATS[preset];
  if (!formatString) {
    throw new Error(`Unknown preset format: ${preset}`);
  }

  // Use Intl.DateTimeFormat for preset formats
  const formatter = intlCache.getFormatter(options);
  return formatter.format(date);
}

/**
 * Format date using custom token format
 */
function formatWithTokens(
  date: Date,
  format: string,
  options: FormatDateOptions
): string {
  // Get formatter for extracting parts
  const parts = getIntlParts(date, options);

  // Sort tokens by priority (highest first)
  const sortedTokens = getSortedTokens();

  // Extract literals to avoid replacing inside quoted text (date-fns style 'literal')
  const { template, literals } = extractLiterals(format);

  let result = template;

  // Replace tokens in order of priority
  for (const tokenDef of sortedTokens) {
    const regex = new RegExp(tokenDef.token, 'g');
    if (regex.test(result)) {
      const value = tokenDef.getValue(parts, date, options);
      result = result.replace(regex, value);
    }
  }

  // Restore literals
  result = restoreLiterals(result, literals);

  return result;
}

/**
 * Format date with timezone conversion
 */
export function formatDateInTimezone(
  date: Date | number | string,
  format: string,
  timeZone: string,
  options: Omit<FormatDateOptions, 'timeZone'> = {}
): string {
  return formatDate(date, format, { ...options, timeZone });
}

/**
 * Format date for a specific locale
 */
export function formatDateForLocale(
  date: Date | number | string,
  format: string,
  locale: string | string[],
  options: Omit<FormatDateOptions, 'locale'> = {}
): string {
  return formatDate(date, format, { ...options, locale });
}

/**
 * Get relative time string (e.g., "2 hours ago", "in 3 days")
 */
export function formatRelativeTime(
  date: Date | number | string,
  options: FormatDateOptions & {
    now?: Date;
    units?: Intl.RelativeTimeFormatUnit[];
  } = {}
): string {
  const parsedDate = parseDate(date);
  if (!parsedDate) {
    return options.fallback || 'Invalid date';
  }

  const now = options.now || new Date();
  const diffMs = parsedDate.getTime() - now.getTime();
  const diffSeconds = Math.round(diffMs / 1000);
  const diffMinutes = Math.round(diffSeconds / 60);
  const diffHours = Math.round(diffMinutes / 60);
  const diffDays = Math.round(diffHours / 24);

  const rtf = new Intl.RelativeTimeFormat(options.locale || 'en-US', {
    numeric: 'auto',
    style: 'long'
  });

  if (Math.abs(diffDays) >= 1) {
    return rtf.format(diffDays, 'day');
  } else if (Math.abs(diffHours) >= 1) {
    return rtf.format(diffHours, 'hour');
  } else if (Math.abs(diffMinutes) >= 1) {
    return rtf.format(diffMinutes, 'minute');
  } else {
    return rtf.format(diffSeconds, 'second');
  }
}

/**
 * Validate format string
 */
export function validateFormat(format: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Check for unknown tokens
  const tokenRegex = /[A-Za-z]+/g;
  const matches = format.match(tokenRegex) || [];
  
  for (const match of matches) {
    const normalized = normalizeFormatDialect(match);
    const tokenOnly = normalized === match ? match : normalized;
    if (!isKnownTokenOrPreset(tokenOnly)) {
      errors.push(`Unknown format token: ${match}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Get available format tokens
 */
export function getAvailableTokens(): string[] {
  return Object.keys(FORMAT_TOKENS);
}

/**
 * Get available preset formats
 */
export function getAvailablePresets(): string[] {
  return Object.keys(PRESET_FORMATS);
}

/**
 * Normalize a variety of external format dialects into our internal token set.
 * Supports a subset of strftime (%-tokens) and date-fns-like tokens (lowercase).
 */
function normalizeFormatDialect(format: string): string {
  // 1) Handle strftime-style tokens first
  // Order matters to avoid partial replacements
  const strftimeMap: Array<[RegExp, string]> = [
    [/%%/g, '%'],
    [/%Y/g, 'YYYY'],    // year
    [/%y/g, 'YY'],      // year short
    [/%m/g, 'MM'],      // month 01-12
    [/%-m/g, 'M'],      // month 1-12
    [/%B/g, 'MMMM'],    // month full
    [/%b/g, 'MMM'],     // month short
    [/%d/g, 'DD'],      // day 01-31
    [/%-d/g, 'D'],      // day 1-31
    [/%e/g, 'D'],       // day blank-padded -> unpadded
    [/%H/g, 'HH'],      // hour 00-23
    [/%-H/g, 'H'],
    [/%I/g, 'hh'],      // hour 01-12
    [/%-I/g, 'h'],
    [/%M/g, 'mm'],      // minute
    [/%S/g, 'ss'],      // second
    [/%L/g, 'SSS'],     // millisecond (non-standard but used)
    [/%p/g, 'a'],       // AM/PM
    [/%z/g, 'ZZ'],      // +hhmm
    [/%:z/g, 'Z'],      // +hh:mm
    [/%Z/g, 'Z']        // TZ name (approximate)
  ];

  let normalized = format;
  for (const [pattern, replacement] of strftimeMap) {
    normalized = normalized.replace(pattern, replacement);
  }

  // 2) Handle date-fns-like lowercase tokens
  // Replace the longest tokens first to avoid overlaps
  const fnsMap: Array<[RegExp, string]> = [
    [/yyyy/g, 'YYYY'],
    [/yy/g, 'YY'],
    [/MMMM/g, 'MMMM'],
    [/MMM/g, 'MMM'],
    [/MM/g, 'MM'],
    [/M(?!M)/g, 'M'],
    [/dd/g, 'DD'],
    [/d(?!d)/g, 'D'],
    [/EEEE/g, 'dddd'],
    [/EEE/g, 'ddd'],
    [/HH/g, 'HH'],
    [/H(?!H)/g, 'H'],
    [/hh/g, 'hh'],
    [/h(?!h)/g, 'h'],
    [/mm/g, 'mm'],
    [/m(?!m)/g, 'm'],
    [/ss/g, 'ss'],
    [/s(?!s)/g, 's'],
    [/SSS/g, 'SSS'],
    [/a/g, 'a']
  ];

  for (const [pattern, replacement] of fnsMap) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized;
}

/**
 * Extract single-quoted literals from the format string, replacing them with
 * placeholders to protect them during token replacement.
 */
function extractLiterals(format: string): { template: string; literals: string[] } {
  const literals: string[] = [];
  let template = '';
  let i = 0;
  while (i < format.length) {
    const char = format[i];
    if (char === "'") {
      // Read until next unescaped quote
      let j = i + 1;
      let literal = '';
      while (j < format.length) {
        const next = format[j];
        if (next === "'") {
          // Escaped quote '' -> single quote in output
          if (j + 1 < format.length && format[j + 1] === "'") {
            literal += "'";
            j += 2;
            continue;
          }
          // End of literal
          j += 1;
          break;
        }
        literal += next;
        j += 1;
      }
      const placeholder = `__LITERAL_${literals.length}__`;
      literals.push(literal);
      template += placeholder;
      i = j;
      continue;
    } else if (char === '[') {
      // Square-bracket literals (like dayjs/date-fns)
      let j = i + 1;
      let literal = '';
      while (j < format.length && format[j] !== ']') {
        literal += format[j];
        j += 1;
      }
      // Skip closing bracket if present
      if (j < format.length && format[j] === ']') {
        j += 1;
      }
      const placeholder = `__LITERAL_${literals.length}__`;
      literals.push(literal);
      template += placeholder;
      i = j;
      continue;
    }
    template += char;
    i += 1;
  }
  return { template, literals };
}

/**
 * Restore previously extracted literals by replacing placeholders.
 */
function restoreLiterals(template: string, literals: string[]): string {
  let result = template;
  literals.forEach((literal, index) => {
    const placeholder = new RegExp(`__LITERAL_${index}__`, 'g');
    result = result.replace(placeholder, literal);
  });
  return result;
}

/**
 * Return Intl date parts for formatting based on options
 */
function getIntlParts(date: Date, options: FormatDateOptions): Intl.DateTimeFormatPart[] {
  const partsFormatter = intlCache.getPartsFormatter(options);
  return partsFormatter.formatToParts(date);
}

/**
 * Return tokens sorted by priority (highest first)
 */
function getSortedTokens() {
  return Object.values(FORMAT_TOKENS).sort((a, b) => b.priority - a.priority);
}

/**
 * Recognize common special keywords (ISO/RFC) and format accordingly
 */
function formatSpecialKeywords(date: Date, format: string): string | null {
  switch (format) {
    case 'ISO':
    case 'ISO_DATETIME':
    case 'ISO8601':
      return new Date(date.getTime()).toISOString();
    case 'ISO_DATE':
      return new Date(date.getTime()).toISOString().slice(0, 10);
    case 'ISO_TIME':
      return new Date(date.getTime()).toISOString().slice(11, 19);
    case 'RFC2822':
    case 'RFC_2822':
    case 'RFC':
      return new Date(date.getTime()).toUTCString();
    default:
      return null;
  }
}

/**
 * Helper to check if a format is a known preset
 */
function isPresetFormat(format: string): boolean {
  return format in PRESET_FORMATS;
}

/**
 * Helper to check if a normalized token or preset is known
 */
function isKnownTokenOrPreset(tokenOrPreset: string): boolean {
  return tokenOrPreset in FORMAT_TOKENS || tokenOrPreset in PRESET_FORMATS;
}
