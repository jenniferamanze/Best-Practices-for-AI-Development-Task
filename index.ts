import { formatDate, parseDate } from './src/utils/date';

// Basic usage
formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss');
formatDate('2025-09-17', 'MMMM D, YYYY', { locale: 'en-US' });

// With timezone
formatDate(new Date(), 'YYYY-MM-DD', { timeZone: 'America/New_York' });

// Error handling
formatDate('invalid', 'YYYY-MM-DD', { fallback: 'Invalid Date' });

//TODO: Improve error handling
