import { compareWindows } from './metrics';
import { detectFlags } from './flags';
import { summarizeServices } from './summary';
import { CANONICAL_SERVICES } from './usage.constants';
import type {
  UsageRow,
  UsageQuery,
  UsageReport,
  DataIssue,
  DateRange,
  ServiceSummary,
} from './usage.types';

export function availableRange(rows: readonly UsageRow[]): DateRange | null {
  if (!rows.length) return null;
  // Normalization orders rows by date, then service.
  return { from: rows[0].date, to: rows[rows.length - 1].date };
}

function orderServices(a: ServiceSummary, b: ServiceSummary): number {
  if (a.status === 'flagged' && b.status === 'flagged')
    return (
      b.current.errors - a.current.errors || a.service.localeCompare(b.service)
    );
  if (a.status === 'flagged') return -1;
  if (b.status === 'flagged') return 1;
  return a.service.localeCompare(b.service);
}

export function buildUsageReport(
  rows: readonly UsageRow[],
  issues: readonly DataIssue[],
  query: UsageQuery,
): UsageReport {
  const available = availableRange(rows);
  if (!available)
    throw new Error('No observations available for a usage report.');
  const scope = query.service
    ? rows.filter((r) => r.service === query.service)
    : rows;
  const services = summarizeServices(
    scope,
    query,
    query.service ? [query.service] : CANONICAL_SERVICES,
  ).sort(orderServices);
  const inRange = (date: string | null) =>
    date !== null && date >= query.from && date <= query.to;
  return {
    query,
    available: { ...available, services: [...CANONICAL_SERVICES] },
    headline: compareWindows(
      scope,
      query,
      query.service ? 1 : CANONICAL_SERVICES.length,
    ),
    services,
    flags: detectFlags(services),
    daily: scope
      .filter((r) => inRange(r.date))
      .map(({ date, service, requests, errors, p95Ms, costUsd }) => ({
        date,
        service,
        requests,
        errors,
        p95Ms,
        costUsd,
        errorRate: errors / requests,
      })),
    issues: issues.filter(
      (i) =>
        inRange(i.date) &&
        (!query.service || i.service?.trim().toLowerCase() === query.service),
    ),
  };
}
