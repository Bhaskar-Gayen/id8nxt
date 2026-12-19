export const CANONICAL_SERVICES = [
  'auth-api',
  'payments-api',
  'search',
  'notifications',
  'reports',
  'media-resize',
  'web-gateway',
  'ledger',
] as const;

export const WINDOW_DAYS = 7;

export const MIN_VALID_DAYS = 5;

export const ERROR_RATE_RATIO = 1.5;

export const ERROR_RATE_MIN_DELTA_PP = 0.3;

export const P95_RATIO = 1.5;
