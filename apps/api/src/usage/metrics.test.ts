import { expect, it } from 'vitest';
import type { UsageRow } from './usage.types';
import { windowMetrics, compareWindows } from './metrics';

const row: UsageRow = {
  date: '2026-10-01',
  service: 'search',
  region: 'eu',
  requests: 100,
  errors: 10,
  p95Ms: 200,
  costUsd: 5,
};

const dates = { from: '2026-10-01', to: '2026-10-03' };

it('weights by requests and reports missing metric coverage independently', () => {
  const rows = [
    row,
    {
      ...row,
      date: '2026-10-02',
      requests: 900,
      errors: 0,
      p95Ms: 400,
      costUsd: 0,
    },
    { ...row, date: dates.to, p95Ms: null, costUsd: null },
  ];
  expect(windowMetrics(rows, dates)).toMatchObject({
    errorRate: 20 / 1100,
    p95Ms: 380,
    costUsd: 5,
    observations: 3,
    p95Observations: 2,
    costObservations: 2,
  });
  expect(windowMetrics([rows[2]], dates)).toMatchObject({
    p95Ms: null,
    costUsd: null,
  });
});

it('uses earlier observations for baseline and leaves unavailable changes null', () => {
  const result = compareWindows([row], {
    from: '2026-10-02',
    to: '2026-10-02',
  });
  expect(result.baseline.observations).toBe(1);
  expect(result.changes.errorRate).toEqual({ delta: null, ratio: null });
});
