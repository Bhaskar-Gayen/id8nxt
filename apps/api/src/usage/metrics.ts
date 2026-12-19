import { WINDOW_DAYS } from './usage.constants';
import { shiftDate } from './dates';
import type {
  DateRange,
  UsageRow,
  WindowMetrics,
  Comparison,
  Change,
} from './usage.types';

export function windowMetrics(
  rows: readonly UsageRow[],
  dates: DateRange,
  serviceCount = 1,
): WindowMetrics {
  let observations = 0;
  let p95Observations = 0;
  let costObservations = 0;
  let requests = 0;
  let errors = 0;
  let weightedLatency = 0;
  let latencyRequests = 0;
  let spend = 0;
  for (const row of rows) {
    if (row.date < dates.from || row.date > dates.to) continue;
    observations++;
    requests += row.requests;
    errors += row.errors;
    if (row.p95Ms !== null) {
      p95Observations++;
      weightedLatency += row.p95Ms * row.requests;
      latencyRequests += row.requests;
    }
    if (row.costUsd !== null) {
      costObservations++;
      spend += row.costUsd;
    }
  }
  return {
    dates,
    requests,
    errors,
    errorRate: requests ? errors / requests : null,
    p95Ms: latencyRequests ? weightedLatency / latencyRequests : null,
    costUsd: costObservations ? spend : null,
    observations,
    p95Observations,
    costObservations,
    expectedObservations:
      serviceCount *
      (1 + (Date.parse(dates.to) - Date.parse(dates.from)) / 86_400_000),
  };
}

function change(current: number | null, baseline: number | null): Change {
  if (current === null || baseline === null || baseline === 0)
    return { ratio: null, delta: null };
  return { ratio: current / baseline, delta: current - baseline };
}

export function compareWindows(
  rows: readonly UsageRow[],
  range: DateRange,
  serviceCount = 1,
): Comparison {
  const weekStart = shiftDate(range.to, 1 - WINDOW_DAYS);
  const from = range.from > weekStart ? range.from : weekStart;
  const current = windowMetrics(rows, { from, to: range.to }, serviceCount);
  const baseline = windowMetrics(
    rows,
    {
      from: shiftDate(from, -WINDOW_DAYS),
      to: shiftDate(from, -1),
    },
    serviceCount,
  );
  return {
    current,
    baseline,
    changes: {
      errorRate: change(current.errorRate, baseline.errorRate),
      p95Ms: change(current.p95Ms, baseline.p95Ms),
      costUsd: change(current.costUsd, baseline.costUsd),
    },
  };
}
