/**
 * Options for formatting dates
 */
export type FormatDateOptions = {
  /** Locale(s) for formatting (e.g., 'en-US', ['en-GB', 'en']) */
  locale?: string | string[];
  
  /** IANA time zone (e.g., 'UTC', 'America/New_York') */
  timeZone?: string;
  
  /** Calendar system (e.g., 'gregory', 'japanese') */
  calendar?: string;
  
  /** Numbering system (e.g., 'latn', 'arab') */
  numberingSystem?: string;
  
  /** Hour cycle for 12/24 hour format */
  hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';
  
  /** Whether to throw on invalid dates (default: false) */
  throwOnInvalid?: boolean;
  
  /** Fallback string for invalid dates when not throwing */
  fallback?: string;
  
  /** Day of week that starts the week (0=Sunday, 1=Monday, etc.) */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  
  /** Locale matching strategy */
  localeMatcher?: 'best fit' | 'lookup';
};

/**
 * Options for parsing dates
 */
export type ParseDateOptions = {
  /** IANA time zone for parsing */
  timeZone?: string;
  
  /** Whether to use strict parsing */
  strict?: boolean;
};

/**
 * Token definition for format strings
 */
export type FormatToken = {
  /** The token string (e.g., 'YYYY', 'MM') */
  token: string;
  
  /** Function to extract value from date parts */
  getValue: (parts: Intl.DateTimeFormatPart[], date: Date, options?: FormatDateOptions) => string;
  
  /** Priority for token replacement (higher = first) */
  priority: number;
};

/**
 * Cache key for Intl formatters
 */
export type FormatterCacheKey = string;

/**
 * Cached formatter entry
 */
export type CachedFormatter = {
  formatter: Intl.DateTimeFormat;
  lastUsed: number;
};
