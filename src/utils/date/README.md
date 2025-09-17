# Date Formatting Utility

A robust, performant date formatting utility with TypeScript support, timezone handling, and localization.

## Features

- 🚀 **High Performance** - Cached Intl formatters and optimized token replacement
- 🌍 **Internationalization** - Full locale and timezone support
- 🛡️ **Type Safe** - Complete TypeScript definitions
- 🔧 **Flexible** - Custom tokens and preset formats
- ⚡ **Lightweight** - No external dependencies
- 🧪 **Well Tested** - Comprehensive test coverage

## Quick Start

```typescript
import { formatDate, parseDate } from './src/utils/date';

// Basic formatting
formatDate(new Date(), 'YYYY-MM-DD'); // "2025-01-17"
formatDate('2025-09-17', 'MMMM D, YYYY'); // "September 17, 2025"

// With options
formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss', {
  timeZone: 'America/New_York',
  locale: 'en-US'
});

// Preset formats
formatDate(new Date(), 'P'); // Short date
formatDate(new Date(), 'PP'); // Medium date
formatDate(new Date(), 'p'); // Short time
```

## API Reference

### `formatDate(date, format?, options?)`

Formats a date using custom tokens or preset formats.

**Parameters:**
- `date` - Date to format (Date, number, or string)
- `format` - Format string (default: 'YYYY-MM-DD')
- `options` - Formatting options

**Returns:** Formatted date string

### `parseDate(input, options?)`

Safely parses various date inputs.

**Parameters:**
- `input` - Date input (Date, number, or string)
- `options` - Parsing options

**Returns:** Parsed Date or null if invalid

### `formatRelativeTime(date, options?)`

Formats relative time (e.g., "2 hours ago").

## Format Tokens

### Date Tokens
- `YYYY` - Full year (2025)
- `YY` - Two-digit year (25)
- `MMMM` - Full month name (September)
- `MMM` - Abbreviated month (Sep)
- `MM` - Two-digit month (09)
- `M` - Month number (9)
- `DD` - Two-digit day (17)
- `D` - Day number (17)
- `dddd` - Full weekday (Wednesday)
- `ddd` - Abbreviated weekday (Wed)

### Time Tokens
- `HH` - 24-hour format (14)
- `H` - 24-hour format, no padding (14)
- `hh` - 12-hour format (02)
- `h` - 12-hour format, no padding (2)
- `mm` - Minutes (30)
- `m` - Minutes, no padding (30)
- `ss` - Seconds (45)
- `s` - Seconds, no padding (45)
- `SSS` - Milliseconds (123)
- `a` - AM/PM indicator

### Timezone Tokens
- `Z` - Timezone offset (+00:00)
- `ZZ` - Timezone offset without colon (+0000)

### Preset Formats
- `P` - Short date (M/d/yyyy)
- `PP` - Medium date (MMM d, yyyy)
- `PPP` - Long date (MMMM d, yyyy)
- `p` - Short time (h:mm a)
- `pp` - Medium time (h:mm:ss a)
- `ppp` - Long time (h:mm:ss.SSS a)

## Options

```typescript
interface FormatDateOptions {
  locale?: string | string[];       // Locale(s) for formatting
  timeZone?: string;                // IANA time zone
  calendar?: string;                // Calendar system
  numberingSystem?: string;         // Numbering system
  hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';
  throwOnInvalid?: boolean;         // Throw on invalid dates
  fallback?: string;                // Fallback for invalid dates
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  localeMatcher?: 'best fit' | 'lookup';
}
```

## Examples

### Basic Usage

```typescript
import { formatDate } from './src/utils/date';

// Current date
formatDate(new Date(), 'YYYY-MM-DD'); // "2025-01-17"

// Custom format
formatDate('2025-09-17', 'dddd, MMMM D, YYYY'); // "Wednesday, September 17, 2025"

// With time
formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss'); // "2025-01-17 14:30:45"
```

### Timezone Support

```typescript
// UTC
formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss', { timeZone: 'UTC' });

// Specific timezone
formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss', { 
  timeZone: 'America/New_York' 
});

// Multiple timezones
formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss', { 
  timeZone: 'Europe/London' 
});
```

### Localization

```typescript
// English (US)
formatDate(new Date(), 'MMMM D, YYYY', { locale: 'en-US' }); // "January 17, 2025"

// French
formatDate(new Date(), 'MMMM D, YYYY', { locale: 'fr-FR' }); // "janvier 17, 2025"

// German
formatDate(new Date(), 'MMMM D, YYYY', { locale: 'de-DE' }); // "Januar 17, 2025"

// Fallback chain
formatDate(new Date(), 'MMMM D, YYYY', { 
  locale: ['fr-FR', 'en-US'] 
});
```

### Error Handling

```typescript
// Graceful handling (default)
formatDate('invalid', 'YYYY-MM-DD'); // ""

// Custom fallback
formatDate('invalid', 'YYYY-MM-DD', { 
  fallback: 'Invalid Date' 
}); // "Invalid Date"

// Throw on invalid
formatDate('invalid', 'YYYY-MM-DD', { 
  throwOnInvalid: true 
}); // throws Error
```

### Relative Time

```typescript
import { formatRelativeTime } from './src/utils/date';

const now = new Date();
const past = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago

formatRelativeTime(past, { now }); // "2 hours ago"
formatRelativeTime(past, { now, locale: 'fr-FR' }); // "il y a 2 heures"
```

## Performance Considerations

- **Caching**: Formatters are cached by options for repeated use
- **Token Optimization**: Tokens are processed in priority order
- **Memory Management**: Cache automatically cleans up old entries
- **Native APIs**: Uses `Intl.DateTimeFormat` for optimal performance

## Security Considerations

- **Input Validation**: All inputs are validated and sanitized
- **Token Safety**: Only known tokens are processed
- **Memory Limits**: Cache size is limited to prevent memory leaks
- **No Eval**: No dynamic code execution

## Browser Support

- Modern browsers with `Intl.DateTimeFormat` support
- Node.js 12+ with full ICU support
- Polyfills available for older environments

## Testing

```bash
npm test
```

Run the test suite to verify functionality across different scenarios.

## Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation
4. Ensure all tests pass

## License

MIT License - see LICENSE file for details.
