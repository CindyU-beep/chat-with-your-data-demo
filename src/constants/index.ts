/**
 * Application Constants
 * Centralized configuration values and constants
 */

// Store configuration - S-Kaupat Finnish stores
export const STORES = {
  HELSINKI: 'Helsinki',
  TURKU: 'Turku',
  TAMPERE: 'Tampere',
  OULU: 'Oulu',
  JYVASKYLA: 'Jyväskylä',
} as const;

export const STORE_CODES = {
  'S-HEL': STORES.HELSINKI,
  'S-TKU': STORES.TURKU,
  'S-TRE': STORES.TAMPERE,
  'S-OUL': STORES.OULU,
  'S-JYV': STORES.JYVASKYLA,
} as const;

// Inverse mapping helper for code -> name and name -> code use cases
export const STORE_NAME_TO_CODE: Record<string, string> = Object.fromEntries(
  Object.entries(STORE_CODES).map(([code, name]) => [name, code])
);

// Demo products removed - now using live data from Fabric

// Timing constants - SIMPLIFIED: One interval controls everything
export const TIMING = {
  SALES_STREAM_INTERVAL: 3000, // ms - single polling interval for everything
  TREND_WINDOW_SIZE: 10,       // number of sales for trend calculation
  UI_UPDATE_DELAY: 150,        // ms delay for UI updates
  EMPTY_BACKOFF_MS: 10000,     // backoff when polling returns no data repeatedly
  RATE_LIMIT_BACKOFF_MS: 15000, // backoff when rate limited
} as const;

// UI constants
export const UI = {
  MAX_VISIBLE_SALES: 20,      // max sales shown in stream
  SALES_COUNTER_LIMIT: null,  // no limit on sales counter
} as const;


