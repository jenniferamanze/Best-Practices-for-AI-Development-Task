import type { FormatDateOptions, FormatterCacheKey, CachedFormatter } from './types';

/**
 * Cache for Intl.DateTimeFormat instances to improve performance
 */
class IntlFormatterCache {
  private cache = new Map<FormatterCacheKey, CachedFormatter>();
  private maxSize = 100;
  private maxAge = 5 * 60 * 1000; // 5 minutes

  /**
   * Generate cache key from options
   */
  private generateKey(options: FormatDateOptions): FormatterCacheKey {
    const {
      locale = 'en-US',
      timeZone = 'UTC',
      calendar = 'gregory',
      numberingSystem = 'latn',
      hourCycle = 'h12',
      localeMatcher = 'best fit'
    } = options;

    const localeStr = Array.isArray(locale) ? locale.join(',') : locale;
    
    return [
      localeStr,
      timeZone,
      calendar,
      numberingSystem,
      hourCycle,
      localeMatcher
    ].join('|');
  }

  /**
   * Get cached formatter or create new one
   */
  getFormatter(options: FormatDateOptions): Intl.DateTimeFormat {
    const key = this.generateKey(options);
    const cached = this.cache.get(key);

    // Check if cached formatter is still valid
    if (cached && Date.now() - cached.lastUsed < this.maxAge) {
      cached.lastUsed = Date.now();
      return cached.formatter;
    }

    // Create new formatter
    const formatter = new Intl.DateTimeFormat(
      options.locale || 'en-US',
      {
        timeZone: options.timeZone || 'UTC',
        calendar: options.calendar || 'gregory',
        numberingSystem: options.numberingSystem || 'latn',
        hourCycle: options.hourCycle || 'h12',
        localeMatcher: options.localeMatcher || 'best fit',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: options.hourCycle?.startsWith('h1') || false
      }
    );

    // Cache the formatter
    this.cache.set(key, {
      formatter,
      lastUsed: Date.now()
    });

    // Clean up old entries if cache is too large
    this.cleanup();

    return formatter;
  }

  /**
   * Get formatter for specific parts (optimized for token extraction)
   */
  getPartsFormatter(options: FormatDateOptions): Intl.DateTimeFormat {
    const key = this.generateKey(options) + '|parts';
    const cached = this.cache.get(key);

    if (cached && Date.now() - cached.lastUsed < this.maxAge) {
      cached.lastUsed = Date.now();
      return cached.formatter;
    }

    const formatter = new Intl.DateTimeFormat(
      options.locale || 'en-US',
      {
        timeZone: options.timeZone || 'UTC',
        calendar: options.calendar || 'gregory',
        numberingSystem: options.numberingSystem || 'latn',
        hourCycle: options.hourCycle || 'h12',
        localeMatcher: options.localeMatcher || 'best fit',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        dayPeriod: 'long',
        timeZoneName: 'long',
        hour12: options.hourCycle?.startsWith('h1') || false
      }
    );

    this.cache.set(key, {
      formatter,
      lastUsed: Date.now()
    });

    this.cleanup();
    return formatter;
  }

  /**
   * Clean up old cache entries
   */
  private cleanup(): void {
    if (this.cache.size <= this.maxSize) return;

    const now = Date.now();
    const entries = Array.from(this.cache.entries());
    
    // Sort by last used time (oldest first)
    entries.sort((a, b) => a[1].lastUsed - b[1].lastUsed);

    // Remove oldest entries
    const toRemove = entries.slice(0, entries.length - this.maxSize);
    toRemove.forEach(([key]) => this.cache.delete(key));
  }

  /**
   * Clear all cached formatters
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; maxSize: number; maxAge: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      maxAge: this.maxAge
    };
  }
}

// Export singleton instance
export const intlCache = new IntlFormatterCache();
