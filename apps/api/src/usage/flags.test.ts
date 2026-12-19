import { expect, it } from 'vitest';
import { loadSnapshot } from './test-data';
import { detectFlags } from './flags';
import { summarizeServices } from './summary';
import { normalizeRows } from './normalize';

const raw = loadSnapshot();

const { rows } = normalizeRows(raw);

const range = { from: '2026-10-01', to: '2026-10-30' };

it('flags only search and retains six baseline days for web-gateway', () => {
  const summaries = summarizeServices(rows, range);
  const flags = detectFlags(summaries);
  expect(flags).toHaveLength(1);
  expect(flags[0].details).toEqual([
    'error rate 0.84% → 2.70% (3.2×)',
    'p95 336 → 1,105 ms (3.3×)',
  ]);
  expect(flags[0]).toMatchObject({ service: 'search', severity: 'critical' });
  const search = summaries.find((s) => s.service === 'search');
  expect(search?.baseline.dates).toEqual({
    from: '2026-10-17',
    to: '2026-10-23',
  });
  expect(search?.current.dates).toEqual({
    from: '2026-10-24',
    to: '2026-10-30',
  });
  expect(search?.baseline.errorRate).toBeCloseTo(0.008405, 6);
  expect(search?.current.errorRate).toBeCloseTo(0.02695, 5);
  expect(search?.baseline.p95Ms).toBeCloseTo(336, 0);
  expect(search?.current.p95Ms).toBeCloseTo(1105, 0);
  expect(
    summaries.find((s) => s.service === 'web-gateway')?.baseline.observations,
  ).toBe(6);
});

it('reports insufficient data for a four-day window', () => {
  const summaries = summarizeServices(rows, { ...range, from: '2026-10-27' }, [
    'search',
  ]);
  expect(summaries[0].current.observations).toBe(4);
  expect(summaries[0].status).toBe('insufficient_data');
  expect(detectFlags(summaries)).toEqual([]);
});
