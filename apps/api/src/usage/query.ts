import { isIsoDate } from './dates';
import { CANONICAL_SERVICES } from './usage.constants';
import type { DateRange, Result, UsageQuery } from './usage.types';

export function parseUsageQuery(
  query: Record<string, unknown>,
  available: DateRange,
): Result<UsageQuery, string> {
  const service =
    CANONICAL_SERVICES.find((name) => name === query.service) ?? null;
  if (query.service !== undefined && !service)
    return {
      ok: false,
      error: 'service must be a single canonical service name.',
    };
  const from = query.from === undefined ? available.from : query.from;
  const to = query.to === undefined ? available.to : query.to;
  if (!isIsoDate(from) || !isIsoDate(to))
    return {
      ok: false,
      error: 'from and to must each be a single valid YYYY-MM-DD date.',
    };
  if (from > to) return { ok: false, error: 'from must be on or before to.' };
  if (from < available.from || to > available.to)
    return {
      ok: false,
      error: `Date range must be within ${available.from} through ${available.to}.`,
    };
  return { ok: true, value: { service, from, to } };
}
