import { formatDate, parseDate, formatRelativeTime, validateFormat } from '../index';

describe('formatDate', () => {
  const testDate = new Date('2025-09-17T14:30:45.123Z');

  describe('basic formatting', () => {
    test('formats with YYYY-MM-DD', () => {
      expect(formatDate(testDate, 'YYYY-MM-DD')).toBe('2025-09-17');
    });

    test('formats with custom tokens', () => {
      expect(formatDate(testDate, 'DD/MM/YYYY HH:mm:ss')).toBe('17/09/2025 14:30:45');
    });

    test('formats with AM/PM', () => {
      expect(formatDate(testDate, 'h:mm a')).toBe('2:30 PM');
    });

    test('formats with timezone', () => {
      expect(formatDate(testDate, 'YYYY-MM-DD HH:mm:ss', { timeZone: 'America/New_York' })).toBe('2025-09-17 10:30:45');
    });
  });

  describe('preset formats', () => {
    test('formats with P preset', () => {
      expect(formatDate(testDate, 'P')).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/);
    });

    test('formats with PP preset', () => {
      expect(formatDate(testDate, 'PP')).toMatch(/Sep \d{1,2}, \d{4}/);
    });

    test('formats with p preset', () => {
      expect(formatDate(testDate, 'p')).toMatch(/\d{1,2}:\d{2} [AP]M/);
    });
  });

  describe('edge cases', () => {
    test('handles invalid dates gracefully', () => {
      expect(formatDate('invalid', 'YYYY-MM-DD')).toBe('');
      expect(formatDate('invalid', 'YYYY-MM-DD', { fallback: 'Invalid' })).toBe('Invalid');
    });

    test('throws on invalid dates when configured', () => {
      expect(() => formatDate('invalid', 'YYYY-MM-DD', { throwOnInvalid: true })).toThrow();
    });

    test('handles null/undefined', () => {
      expect(formatDate(null, 'YYYY-MM-DD')).toBe('');
      expect(formatDate(undefined, 'YYYY-MM-DD')).toBe('');
    });

    test('handles empty string', () => {
      expect(formatDate('', 'YYYY-MM-DD')).toBe('');
    });
  });

  describe('different input types', () => {
    test('handles Date objects', () => {
      expect(formatDate(testDate, 'YYYY-MM-DD')).toBe('2025-09-17');
    });

    test('handles timestamps', () => {
      expect(formatDate(testDate.getTime(), 'YYYY-MM-DD')).toBe('2025-09-17');
    });

    test('handles ISO strings', () => {
      expect(formatDate('2025-09-17T14:30:45.123Z', 'YYYY-MM-DD')).toBe('2025-09-17');
    });
  });

  describe('localization', () => {
    test('formats with different locales', () => {
      const result = formatDate(testDate, 'MMMM D, YYYY', { locale: 'fr-FR' });
      expect(result).toMatch(/septembre \d{1,2}, \d{4}/);
    });

    test('formats with multiple locale fallback', () => {
      const result = formatDate(testDate, 'MMMM D, YYYY', { locale: ['fr-FR', 'en-US'] });
      expect(result).toMatch(/\w+ \d{1,2}, \d{4}/);
    });
  });
});

describe('parseDate', () => {
  describe('valid inputs', () => {
    test('parses Date objects', () => {
      const date = new Date('2025-09-17');
      expect(parseDate(date)).toEqual(date);
    });

    test('parses timestamps', () => {
      const timestamp = 1726574400000;
      const expected = new Date(timestamp);
      expect(parseDate(timestamp)).toEqual(expected);
    });

    test('parses ISO strings', () => {
      const result = parseDate('2025-09-17T14:30:45.123Z');
      expect(result).toEqual(new Date('2025-09-17T14:30:45.123Z'));
    });

    test('parses common date formats', () => {
      expect(parseDate('09/17/2025')).toEqual(new Date(2025, 8, 17));
      expect(parseDate('2025-09-17')).toEqual(new Date(2025, 8, 17));
    });
  });

  describe('invalid inputs', () => {
    test('returns null for invalid dates', () => {
      expect(parseDate('invalid')).toBeNull();
      expect(parseDate('')).toBeNull();
      expect(parseDate(null)).toBeNull();
      expect(parseDate(undefined)).toBeNull();
    });

    test('returns null for out-of-range timestamps', () => {
      expect(parseDate(Number.MAX_SAFE_INTEGER)).toBeNull();
      expect(parseDate(Number.MIN_SAFE_INTEGER)).toBeNull();
    });
  });
});

describe('formatRelativeTime', () => {
  const now = new Date('2025-09-17T12:00:00Z');

  test('formats past times', () => {
    const past = new Date('2025-09-17T10:00:00Z');
    expect(formatRelativeTime(past, { now })).toMatch(/2 hours ago/);
  });

  test('formats future times', () => {
    const future = new Date('2025-09-17T14:00:00Z');
    expect(formatRelativeTime(future, { now })).toMatch(/in 2 hours/);
  });

  test('handles invalid dates', () => {
    expect(formatRelativeTime('invalid', { now })).toBe('Invalid date');
  });
});

describe('validateFormat', () => {
  test('validates correct formats', () => {
    const result = validateFormat('YYYY-MM-DD HH:mm:ss');
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('detects unknown tokens', () => {
    const result = validateFormat('YYYY-XX-DD');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Unknown format token: XX');
  });

  test('validates preset formats', () => {
    const result = validateFormat('P');
    expect(result.valid).toBe(true);
  });
});

describe('performance', () => {
  test('caches formatters for repeated use', () => {
    const options = { locale: 'en-US', timeZone: 'UTC' };
    
    // First call should create formatter
    const start1 = performance.now();
    formatDate(testDate, 'YYYY-MM-DD', options);
    const time1 = performance.now() - start1;

    // Second call should use cached formatter
    const start2 = performance.now();
    formatDate(testDate, 'YYYY-MM-DD', options);
    const time2 = performance.now() - start2;

    // Cached call should be faster (allowing some variance)
    expect(time2).toBeLessThan(time1 * 2);
  });
});

describe('extended tokens and literals', () => {
  const testDate = new Date('2025-09-17T14:30:45.123Z');

  test('ordinal day token Do', () => {
    expect(formatDate(new Date('2025-09-01T00:00:00Z'), 'Do')).toBe('1st');
    expect(formatDate(new Date('2025-09-02T00:00:00Z'), 'Do')).toBe('2nd');
    expect(formatDate(new Date('2025-09-03T00:00:00Z'), 'Do')).toBe('3rd');
    expect(formatDate(new Date('2025-09-04T00:00:00Z'), 'Do')).toBe('4th');
    expect(formatDate(new Date('2025-09-11T00:00:00Z'), 'Do')).toBe('11th');
  });

  test('quarter tokens Q and Qo', () => {
    expect(formatDate(new Date('2025-01-15T00:00:00Z'), 'Q')).toBe('1');
    expect(formatDate(new Date('2025-04-15T00:00:00Z'), 'Qo')).toBe('2nd');
    expect(formatDate(new Date('2025-07-15T00:00:00Z'), 'Q')).toBe('3');
    expect(formatDate(new Date('2025-10-15T00:00:00Z'), 'Qo')).toBe('4th');
  });

  test('ISO week tokens w and ww', () => {
    const d = new Date('2025-01-01T00:00:00Z');
    const w = Number(formatDate(d, 'w'));
    expect(w).toBeGreaterThanOrEqual(1);
    expect(w).toBeLessThanOrEqual(53);
    expect(formatDate(d, 'ww').length).toBe(2);
  });

  test('unix timestamp tokens X and x', () => {
    expect(formatDate(testDate, 'X')).toBe(String(Math.floor(testDate.getTime() / 1000)));
    expect(formatDate(testDate, 'x')).toBe(String(testDate.getTime()));
  });

  test('dialect: strftime tokens', () => {
    expect(formatDate(testDate, '%Y-%m-%d %H:%M:%S')).toBe('2025-09-17 14:30:45');
    expect(formatDate(testDate, '%b %e, %Y')).toMatch(/Sep \d{1,2}, 2025/);
  });

  test('dialect: date-fns-like tokens', () => {
    expect(formatDate(testDate, 'yyyy-MM-dd')).toBe('2025-09-17');
    expect(formatDate(testDate, "MMM d, yyyy 'at' HH:mm")).toMatch(/Sep \d{1,2}, 2025 at 14:30/);
  });

  test('special keywords (ISO/RFC)', () => {
    expect(formatDate(testDate, 'ISO_DATE')).toBe('2025-09-17');
    expect(formatDate(testDate, 'ISO_TIME')).toBe('14:30:45');
    expect(formatDate(testDate, 'ISO').endsWith('Z')).toBe(true);
    expect(formatDate(testDate, 'RFC')).toMatch(/GMT$/);
  });

  test('literals: single quotes', () => {
    expect(formatDate(testDate, "YYYY-MM-DD 'at' HH:mm")).toBe('2025-09-17 at 14:30');
  });

  test('literals: square brackets', () => {
    expect(formatDate(testDate, 'YYYY[ year]-MM[ month]-DD')).toBe('2025 year-09 month-17');
  });
});

describe('locale-aware ordinals', () => {
  test('French ordinals for Do', () => {
    expect(formatDate(new Date('2025-09-01T00:00:00Z'), 'Do', { locale: 'fr-FR' })).toBe('1er');
    expect(formatDate(new Date('2025-09-02T00:00:00Z'), 'Do', { locale: 'fr-FR' })).toBe('2e');
    expect(formatDate(new Date('2025-09-03T00:00:00Z'), 'Do', { locale: 'fr-FR' })).toBe('3e');
  });
});
