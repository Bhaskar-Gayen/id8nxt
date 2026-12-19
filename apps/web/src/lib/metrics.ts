import { formatPercent, formatMs, formatUsd } from './format';
export const metrics = [
  {
    key: 'errorRate',
    title: 'Error rate',
    format: formatPercent,
    coverage: 'observations',
  },
  {
    key: 'p95Ms',
    title: 'p95 latency',
    format: formatMs,
    coverage: 'p95Observations',
  },
  {
    key: 'costUsd',
    title: 'Spend',
    format: formatUsd,
    coverage: 'costObservations',
  },
] as const;
