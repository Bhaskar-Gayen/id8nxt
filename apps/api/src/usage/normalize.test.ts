import { describe, expect, it } from 'vitest';
import { loadSnapshot } from './test-data';
import { normalizeRows } from './normalize';

const fixture = {
  date: '2026-10-01',
  service: 'search',
  region: 'eu',
  requests: 10,
  errors: 1,
  p95_ms: 20,
  cost_usd: 2,
};

describe('normalizeRows', () => {
  it('audits exactly six issues in the supplied snapshot', () => {
    const raw = loadSnapshot();
    const { rows, issues } = normalizeRows(raw);
    expect(rows).toHaveLength(239);
    expect(
      rows.find((r) => r.service === 'payments-api' && r.date === '2026-10-19')
        ?.requests,
    ).toBe(95398);
    expect(
      issues.map((i) => [i.date, i.service, i.kind, i.field, i.action]).sort(),
    ).toEqual(
      [
        [
          '2026-10-05',
          'media-resize',
          'missing_value',
          'p95_ms',
          'kept, excluded from latency',
        ],
        [
          '2026-10-09',
          'search',
          'invalid_value',
          'cost_usd',
          'kept, excluded from spend',
        ],
        ['2026-10-12', 'payments-api', 'duplicate', 'row', 'excluded'],
        [
          '2026-10-15',
          'auth-api',
          'missing_value',
          'p95_ms',
          'kept, excluded from latency',
        ],
        [
          '2026-10-19',
          'Payments-API',
          'name_variant',
          'service',
          'quarantined',
        ],
        [
          '2026-10-19',
          'web-gateway',
          'missing_day',
          'date',
          'gap shown, not zero-filled',
        ],
      ].sort(),
    );
  });
  it.each([
    null,
    {},
    { ...fixture, date: '2026-02-30' },
    { ...fixture, errors: 11 },
    { ...fixture, requests: 0 },
  ])('rejects invalid input', (raw) => {
    const result = normalizeRows([raw]);
    expect(result.rows).toEqual([]);
    expect(result.issues[0].kind).toBe('invalid_row');
  });
  it('normalizes a lone variant and prioritizes canonical rows regardless of order', () => {
    const variant = { ...fixture, service: ' SEARCH ' };
    expect(normalizeRows([variant]).rows[0].service).toBe('search');
    expect(normalizeRows([variant, fixture]).issues[0].action).toBe(
      'quarantined',
    );
  });
});

it('keeps only the first of two conflicting service-day observations', () => {
  const result = normalizeRows([fixture, { ...fixture, requests: 100 }]);
  expect(result.rows.map((row) => row.requests)).toEqual([10]);
  expect(result.issues[0].kind).toBe('conflict');
});
