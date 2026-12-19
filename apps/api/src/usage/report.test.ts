import { expect, it } from 'vitest';
import { loadSnapshot } from './test-data';
import { normalizeRows } from './normalize';
import { buildUsageReport } from './report';

const { rows, issues } = normalizeRows(loadSnapshot());

const range = { from: '2026-10-01', to: '2026-10-30' };

it('ranks search first and includes all daily observations and issues', () => {
  const report = buildUsageReport(rows, issues, { ...range, service: null });
  expect(report.flags.map((f) => [f.service, f.severity])).toEqual([
    ['search', 'critical'],
  ]);
  expect(report.services[0].service).toBe('search');
  expect(report.daily).toHaveLength(239);
  expect(report.issues).toHaveLength(6);
});

it('scopes gaps and flags to web-gateway', () => {
  const report = buildUsageReport(rows, issues, {
    ...range,
    service: 'web-gateway',
  });
  expect(report.daily).toHaveLength(29);
  expect(report.issues.map((i) => [i.service, i.kind])).toEqual([
    ['web-gateway', 'missing_day'],
  ]);
  expect(report.flags).toEqual([]);
});

it('retains previous-week baseline for a selected week', () => {
  const report = buildUsageReport(rows, issues, {
    from: '2026-10-24',
    to: range.to,
    service: 'search',
  });
  expect(report.headline.current.errorRate).toBeCloseTo(0.02695, 5);
  expect(report.headline.baseline.observations).toBe(7);
});

it('reports partial all-service spend coverage', () => {
  const { current } = buildUsageReport(rows, issues, {
    service: null,
    from: '2026-10-03',
    to: '2026-10-09',
  }).headline;
  expect(current.expectedObservations).toBe(56);
  expect(current.costObservations).toBe(current.expectedObservations - 1);
});
