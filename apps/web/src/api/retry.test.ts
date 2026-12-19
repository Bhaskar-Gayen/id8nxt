import { describe, expect, it } from 'vitest';
import { HttpError, MAX_RETRIES, retryDelay, shouldRetry } from './retry';

describe('shouldRetry', () => {
  it('retries a refused connection (API still starting) up to the limit', () => {
    const refused = new TypeError('Failed to fetch');
    expect(shouldRetry(0, refused)).toBe(true);
    expect(shouldRetry(MAX_RETRIES - 1, refused)).toBe(true);
    expect(shouldRetry(MAX_RETRIES, refused)).toBe(false);
  });

  it('retries server errors, including the proxy 502/504 when the API is down', () => {
    expect(shouldRetry(0, new HttpError('Bad gateway', 502))).toBe(true);
    expect(shouldRetry(0, new HttpError('Unavailable', 503))).toBe(true);
  });

  it('never retries a client error, so invalid filters show at once', () => {
    expect(
      shouldRetry(0, new HttpError('from must be on or before to.', 400)),
    ).toBe(false);
    expect(shouldRetry(0, new HttpError('Not found', 404))).toBe(false);
  });
});

describe('retryDelay', () => {
  it('backs off exponentially and is capped', () => {
    expect([0, 1, 2, 3, 10].map(retryDelay)).toEqual([
      500, 1000, 2000, 4000, 4000,
    ]);
  });
});
