import type { FormatToken } from './types';

/**
 * Map of format tokens to their extraction functions
 */
export const FORMAT_TOKENS: Record<string, FormatToken> = {
  // Year tokens
  YYYY: {
    token: 'YYYY',
    getValue: (parts) => {
      const yearPart = parts.find(p => p.type === 'year');
      return yearPart?.value || '0000';
    },
    priority: 100
  },
  YY: {
    token: 'YY',
    getValue: (parts) => {
      const yearPart = parts.find(p => p.type === 'year');
      return yearPart?.value.slice(-2) || '00';
    },
    priority: 99
  },

  // Month tokens
  MMMM: {
    token: 'MMMM',
    getValue: (parts) => {
      const monthPart = parts.find(p => p.type === 'month');
      return monthPart?.value || 'January';
    },
    priority: 90
  },
  MMM: {
    token: 'MMM',
    getValue: (parts) => {
      const monthPart = parts.find(p => p.type === 'month');
      return monthPart?.value || 'Jan';
    },
    priority: 89
  },
  MM: {
    token: 'MM',
    getValue: (parts) => {
      const monthPart = parts.find(p => p.type === 'month');
      return monthPart?.value.padStart(2, '0') || '01';
    },
    priority: 88
  },
  M: {
    token: 'M',
    getValue: (parts) => {
      const monthPart = parts.find(p => p.type === 'month');
      return monthPart?.value || '1';
    },
    priority: 87
  },

  // Day tokens
  DDDD: {
    token: 'DDDD',
    getValue: (parts, date) => {
      const startOfYear = new Date(date.getFullYear(), 0, 1);
      const diffTime = date.getTime() - startOfYear.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays.toString().padStart(3, '0');
    },
    priority: 80
  },
  DDD: {
    token: 'DDD',
    getValue: (parts, date) => {
      const startOfYear = new Date(date.getFullYear(), 0, 1);
      const diffTime = date.getTime() - startOfYear.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays.toString();
    },
    priority: 79
  },
  DD: {
    token: 'DD',
    getValue: (parts) => {
      const dayPart = parts.find(p => p.type === 'day');
      return dayPart?.value.padStart(2, '0') || '01';
    },
    priority: 78
  },
  D: {
    token: 'D',
    getValue: (parts) => {
      const dayPart = parts.find(p => p.type === 'day');
      return dayPart?.value || '1';
    },
    priority: 77
  },

  // Ordinal day tokens (English ordinal)
  Do: {
    token: 'Do',
    getValue: (parts, _date, options) => {
      const dayPart = parts.find(p => p.type === 'day');
      const d = dayPart ? parseInt(dayPart.value, 10) : 1;
      return formatOrdinal(d, options?.locale);
    },
    priority: 76
  },

  // Weekday tokens
  dddd: {
    token: 'dddd',
    getValue: (parts) => {
      const weekdayPart = parts.find(p => p.type === 'weekday');
      return weekdayPart?.value || 'Monday';
    },
    priority: 70
  },
  ddd: {
    token: 'ddd',
    getValue: (parts) => {
      const weekdayPart = parts.find(p => p.type === 'weekday');
      return weekdayPart?.value || 'Mon';
    },
    priority: 69
  },

  // Quarter tokens
  Q: {
    token: 'Q',
    getValue: (parts, date) => {
      const q = Math.floor(date.getMonth() / 3) + 1;
      return String(q);
    },
    priority: 65
  },
  Qo: {
    token: 'Qo',
    getValue: (parts, date, options) => {
      const q = Math.floor(date.getMonth() / 3) + 1;
      return formatOrdinal(q, options?.locale);
    },
    priority: 64
  },

  // Hour tokens
  HH: {
    token: 'HH',
    getValue: (parts) => {
      const hourPart = parts.find(p => p.type === 'hour');
      return hourPart?.value.padStart(2, '0') || '00';
    },
    priority: 60
  },
  H: {
    token: 'H',
    getValue: (parts) => {
      const hourPart = parts.find(p => p.type === 'hour');
      return hourPart?.value || '0';
    },
    priority: 59
  },
  hh: {
    token: 'hh',
    getValue: (parts) => {
      const hourPart = parts.find(p => p.type === 'hour');
      return hourPart?.value.padStart(2, '0') || '01';
    },
    priority: 58
  },
  h: {
    token: 'h',
    getValue: (parts) => {
      const hourPart = parts.find(p => p.type === 'hour');
      return hourPart?.value || '1';
    },
    priority: 57
  },

  // Minute tokens
  mm: {
    token: 'mm',
    getValue: (parts) => {
      const minutePart = parts.find(p => p.type === 'minute');
      return minutePart?.value.padStart(2, '0') || '00';
    },
    priority: 50
  },
  m: {
    token: 'm',
    getValue: (parts) => {
      const minutePart = parts.find(p => p.type === 'minute');
      return minutePart?.value || '0';
    },
    priority: 49
  },

  // Second tokens
  ss: {
    token: 'ss',
    getValue: (parts) => {
      const secondPart = parts.find(p => p.type === 'second');
      return secondPart?.value.padStart(2, '0') || '00';
    },
    priority: 40
  },
  s: {
    token: 's',
    getValue: (parts) => {
      const secondPart = parts.find(p => p.type === 'second');
      return secondPart?.value || '0';
    },
    priority: 39
  },

  // Week of year (ISO) tokens
  ww: {
    token: 'ww',
    getValue: (parts, date) => {
      const w = getISOWeekOfYear(date);
      return String(w).padStart(2, '0');
    },
    priority: 35
  },
  w: {
    token: 'w',
    getValue: (parts, date) => {
      const w = getISOWeekOfYear(date);
      return String(w);
    },
    priority: 34
  },

  // Millisecond tokens
  SSS: {
    token: 'SSS',
    getValue: (parts, date) => {
      return date.getMilliseconds().toString().padStart(3, '0');
    },
    priority: 30
  },

  // Unix timestamps
  X: {
    token: 'X',
    getValue: (parts, date) => {
      return Math.floor(date.getTime() / 1000).toString();
    },
    priority: 29
  },
  x: {
    token: 'x',
    getValue: (parts, date) => {
      return date.getTime().toString();
    },
    priority: 28
  },

  // AM/PM token
  a: {
    token: 'a',
    getValue: (parts) => {
      const dayPeriodPart = parts.find(p => p.type === 'dayPeriod');
      return dayPeriodPart?.value || 'AM';
    },
    priority: 20
  },

  // Time zone tokens
  Z: {
    token: 'Z',
    getValue: (parts) => {
      const timeZonePart = parts.find(p => p.type === 'timeZoneName');
      return timeZonePart?.value || '+00:00';
    },
    priority: 10
  },
  ZZ: {
    token: 'ZZ',
    getValue: (parts) => {
      const timeZonePart = parts.find(p => p.type === 'timeZoneName');
      return timeZonePart?.value.replace(':', '') || '+0000';
    },
    priority: 9
  }
};

/**
 * Preset format mappings for common patterns
 */
export const PRESET_FORMATS: Record<string, string> = {
  P: 'M/d/yyyy',      // Short date (US)
  PP: 'MMM d, yyyy',  // Medium date
  PPP: 'MMMM d, yyyy', // Long date
  p: 'h:mm a',        // Short time
  pp: 'h:mm:ss a',    // Medium time
  ppp: 'h:mm:ss.SSS a' // Long time
};

/**
 * Get all available format tokens
 */
export function getAvailableTokens(): string[] {
  return Object.keys(FORMAT_TOKENS);
}

/**
 * Get token definition by token string
 */
export function getTokenDefinition(token: string): FormatToken | undefined {
  return FORMAT_TOKENS[token];
}

/**
 * Check if a string is a valid format token
 */
export function isValidToken(token: string): boolean {
  return token in FORMAT_TOKENS;
}

// Helpers
function getEnglishOrdinalSuffix(n: number): string {
  const remainderTen = n % 10;
  const remainderHundred = n % 100;
  if (remainderTen === 1 && remainderHundred !== 11) return 'st';
  if (remainderTen === 2 && remainderHundred !== 12) return 'nd';
  if (remainderTen === 3 && remainderHundred !== 13) return 'rd';
  return 'th';
}

function formatOrdinal(value: number, locale?: string | string[]): string {
  const locales = Array.isArray(locale) ? locale : [locale || 'en'];
  const lang = (locales[0] || 'en').toLowerCase();
  switch (true) {
    case /^fr/.test(lang):
      // French: 1er, otherwise e
      return value === 1 ? `${value}er` : `${value}e`;
    case /^en/.test(lang):
      return `${value}${getEnglishOrdinalSuffix(value)}`;
    default:
      // Generic fallback: English-style suffix
      return `${value}${getEnglishOrdinalSuffix(value)}`;
  }
}

function getISOWeekOfYear(date: Date): number {
  // Copy date and set to Thursday in current week to determine week number
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7; // Sunday is 7
  d.setUTCDate(d.getUTCDate() + 4 - day); // Thursday
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return weekNo;
}
