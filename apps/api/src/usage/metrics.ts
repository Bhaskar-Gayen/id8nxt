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
): WindowMetrics {
  const days = new Set<string>();
  const latencyDays = new Set<string>();
  const spendDays = new Set<string>();
  let requests = 0;
  let errors = 0;
  let weightedLatency = 0;
  let latencyRequests = 0;
  let spend = 0;
  for (const row of rows) {
    if (row.date < dates.from || row.date > dates.to) continue;
    days.add(row.date);
    requests += row.requests;
    errors += row.errors;
    if (row.p95Ms !== null) {
      latencyDays.add(row.date);
      weightedLatency += row.p95Ms * row.requests;
      latencyRequests += row.requests;
    }
    if (row.costUsd !== null) {
      spendDays.add(row.date);
      spend += row.costUsd;
    }
  }
  return {
    dates,
    requests,
    errors,
    errorRate: requests ? errors / requests : null,
    p95Ms: latencyRequests ? weightedLatency / latencyRequests : null,
    costUsd: spendDays.size ? spend : null,
    validDays: days.size,
    p95Days: latencyDays.size,
    costDays: spendDays.size,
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
): Comparison {
  const weekStart = shiftDate(range.to, 1 - WINDOW_DAYS);
  const from = range.from > weekStart ? range.from : weekStart;
  const current = windowMetrics(rows, { from, to: range.to });
  const baseline = windowMetrics(rows, {
    from: shiftDate(from, -WINDOW_DAYS),
    to: shiftDate(from, -1),
  });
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
