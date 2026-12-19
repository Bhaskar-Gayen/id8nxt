import {
  ERROR_RATE_MIN_DELTA_PP,
  ERROR_RATE_RATIO,
  MIN_VALID_DAYS,
  P95_RATIO,
} from './usage.constants';
import type {
  Comparison,
  ServiceSummary,
  Flag,
  WindowAssessment,
} from './usage.types';

export function assessWindow({
  current,
  baseline,
  changes,
}: Comparison): WindowAssessment {
  if (Math.min(current.observations, baseline.observations) < MIN_VALID_DAYS)
    return {
      status: 'insufficient_data',
      errors: false,
      latency: false,
    };
  const errors =
    (changes.errorRate.ratio ?? 0) >= ERROR_RATE_RATIO &&
    (changes.errorRate.delta ?? 0) * 100 >= ERROR_RATE_MIN_DELTA_PP;
  const latency =
    Math.min(current.p95Observations, baseline.p95Observations) >=
      MIN_VALID_DAYS && (changes.p95Ms.ratio ?? 0) >= P95_RATIO;
  return {
    status: errors || latency ? 'flagged' : 'normal',
    errors,
    latency,
  };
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
        `p95 ${baseline.p95Ms?.toLocaleString('en-US', { maximumFractionDigits: 0 })} → ${current.p95Ms?.toLocaleString('en-US', { maximumFractionDigits: 0 })} ms (${summary.changes.p95Ms.ratio?.toFixed(1)}×)`,
      );
    flags.push({
      service,
      severity: errors && latency ? 'critical' : 'warning',
      failedRequests: current.errors,
      details,
      sentence: service + ': ' + details.join(', ') + '.',
    });
  }
  return flags.sort(
    (a, b) =>
      b.failedRequests - a.failedRequests || a.service.localeCompare(b.service),
  );
}
