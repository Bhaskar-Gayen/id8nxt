import { expect, it } from 'vitest';
import { parseUsageQuery } from './query';

const available = { from: '2026-10-01', to: '2026-10-30' };

it.each([{}, { service: 'search' }])(
  'applies dataset date defaults',
  (query) => {
    expect(parseUsageQuery(query, available)).toEqual({
      ok: true,
      value: { ...available, service: query.service ?? null },
    });
  },
);

it.each([
  { service: 'nope' },
  { from: '2026-02-30' },
  { from: '2026-10-20', to: '2026-10-10' },
  { to: '2026-11-01' },
  { from: ['2026-10-01', '2026-10-02'] },
  { service: ['search'] },
])('rejects invalid query %j', (query) => {
  expect(parseUsageQuery(query, available).ok).toBe(false);
});
