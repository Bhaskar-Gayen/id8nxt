import {
  ERROR_RATE_MIN_DELTA_PP,
  ERROR_RATE_RATIO,
  MIN_VALID_DAYS,
  P95_RATIO,
} from './usage.constants';
import type { Comparison, ServiceSummary, Flag } from './usage.types';
export function assessWindow({ current, baseline, changes }: Comparison) {
  if (Math.min(current.validDays, baseline.validDays) < MIN_VALID_DAYS)
    return {
      status: 'insufficient_data',
      errors: false,
      latency: false,
    } as const;
  const errors =
    (changes.errorRate.ratio ?? 0) >= ERROR_RATE_RATIO &&
    (changes.errorRate.delta ?? 0) * 100 >= ERROR_RATE_MIN_DELTA_PP;
  const latency =
    Math.min(current.p95Days, baseline.p95Days) >= MIN_VALID_DAYS &&
    (changes.p95Ms.ratio ?? 0) >= P95_RATIO;
  return {
    status: errors || latency ? 'flagged' : 'normal',
    errors,
    latency,
  } as const;
}
function percent(value: number | null) {
  return value === null ? 'unavailable' : (value * 100).toFixed(2) + '%';
}
export function detectFlags(summaries: readonly ServiceSummary[]): Flag[] {
  const flags: Flag[] = [];
  for (const summary of summaries) {
    const { service, baseline, current } = summary;
    const { status, errors, latency } = assessWindow(summary);
    if (status !== 'flagged') continue;
    const details: string[] = [];
    if (errors)
      details.push(
        `error rate ${percent(baseline.errorRate)} → ${percent(current.errorRate)} (${summary.changes.errorRate.ratio?.toFixed(1)}×)`,
      );
    if (latency)
      details.push(
        `p95 ${baseline.p95Ms?.toFixed(0)} → ${current.p95Ms?.toFixed(0)} ms`,
      );
    flags.push({
      service,
      severity: errors && latency ? 'critical' : 'warning',
      failedRequests: current.errors,
      sentence: service + ': ' + details.join(', ') + '.',
    });
  }
  return flags.sort(
    (a, b) =>
      b.failedRequests - a.failedRequests || a.service.localeCompare(b.service),
  );
}
