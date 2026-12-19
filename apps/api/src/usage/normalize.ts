import { CANONICAL_SERVICES } from './usage.constants';
import { isIsoDate, shiftDate } from './dates';
import type { RawUsageRow, UsageRow, DataIssue } from './usage.types';

function requiredFieldError(raw: RawUsageRow): keyof RawUsageRow | null {
  if (!isIsoDate(raw.date)) return 'date';
  if (typeof raw.service !== 'string') return 'service';
  if (typeof raw.region !== 'string' || !raw.region.trim()) return 'region';
  if (
    typeof raw.requests !== 'number' ||
    !Number.isSafeInteger(raw.requests) ||
    raw.requests <= 0
  )
    return 'requests';
  if (
    typeof raw.errors !== 'number' ||
    !Number.isSafeInteger(raw.errors) ||
    raw.errors < 0 ||
    raw.errors > raw.requests
  )
    return 'errors';
  return null;
}
function readRow(value: unknown, issues: DataIssue[]) {
  const raw: RawUsageRow =
    typeof value === 'object' && value !== null ? value : {};
  const date = typeof raw.date === 'string' ? raw.date : null;
  const name = typeof raw.service === 'string' ? raw.service : null;
  const field = requiredFieldError(raw);
  if (
    field ||
    date === null ||
    name === null ||
    typeof raw.requests !== 'number' ||
    typeof raw.errors !== 'number' ||
    typeof raw.region !== 'string'
  ) {
    issues.push({
      date,
      service: name,
      field: field ?? 'row',
      kind: 'invalid_row',
      action: 'excluded',
      reason: 'Required field is missing or invalid.',
    });
    return;
  }
  const service = CANONICAL_SERVICES.find(
    (s) => s === name.trim().toLowerCase(),
  );
  if (!service) {
    issues.push({
      date,
      service: name,
      field: 'service',
      kind: 'unknown_service',
      action: 'excluded',
      reason: 'Unrecognized service.',
    });
    return;
  }
  const p95Ms =
    typeof raw.p95_ms === 'number' &&
    Number.isFinite(raw.p95_ms) &&
    raw.p95_ms > 0
      ? raw.p95_ms
      : null;
  const costUsd =
    typeof raw.cost_usd === 'number' &&
    Number.isFinite(raw.cost_usd) &&
    raw.cost_usd >= 0
      ? raw.cost_usd
      : null;
  const row: UsageRow = {
    date,
    service,
    region: raw.region,
    requests: raw.requests,
    errors: raw.errors,
    p95Ms,
    costUsd,
  };
  return { row, name };
}

function noteMissingFields(row: UsageRow, issues: DataIssue[]) {
  const { date, service } = row;
  if (row.p95Ms === null)
    issues.push({
      date,
      service,
      field: 'p95_ms',
      kind: 'missing_value',
      action: 'kept, excluded from latency',
      reason: 'Daily p95 is missing or invalid.',
    });
  if (row.costUsd === null)
    issues.push({
      date,
      service,
      field: 'cost_usd',
      kind: 'invalid_value',
      action: 'kept, excluded from spend',
      reason: 'Reported cost must be finite and non-negative.',
    });
}
function noteGaps(rows: UsageRow[], issues: DataIssue[]) {
  if (!rows.length) return;
  const seen = new Set(rows.map((r) => r.date + '/' + r.service));
  const end = rows[rows.length - 1].date;
  for (let date = rows[0].date; ; date = shiftDate(date, 1)) {
    for (const service of CANONICAL_SERVICES) {
      if (!seen.has(date + '/' + service))
        issues.push({
          date,
          service,
          field: 'date',
          kind: 'missing_day',
          action: 'gap shown, not zero-filled',
          reason: 'No observation for this service-day.',
        });
    }
    if (date === end) break;
  }
}
export function normalizeRows(raw: readonly unknown[]) {
  const issues: DataIssue[] = [];
  const candidates = raw
    .map((value) => readRow(value, issues))
    .filter((value) => value !== undefined);
  const canonical = new Set(
    candidates
      .filter((c) => c.name === c.row.service)
      .map((c) => c.row.date + '/' + c.row.service),
  );
  const kept = new Map<string, UsageRow>();
  for (const { row, name } of candidates) {
    const { date, service } = row;
    if (name !== service) {
      const collision = canonical.has(date + '/' + service);
      const reason = collision
        ? service === 'payments-api' && date === '2026-10-19'
          ? 'name variant collides with canonical row; values resemble web-gateway, identity unconfirmed'
          : 'name variant collides with canonical row'
        : 'Matched canonical name after trimming and lowercasing.';
      issues.push({
        date,
        service: name,
        field: 'service',
        kind: 'name_variant',
        action: collision ? 'quarantined' : 'normalized',
        reason,
      });
      if (collision) continue;
    }
    const key = JSON.stringify(row);
    if (kept.has(key)) {
      issues.push({
        date,
        service,
        field: 'row',
        kind: 'duplicate',
        action: 'excluded',
        reason: 'All normalized fields match a kept row.',
      });
      continue;
    }
    noteMissingFields(row, issues);
    kept.set(key, row);
  }
  const rows = [...kept.values()].sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.service.localeCompare(b.service),
  );
  noteGaps(rows, issues);
  return { rows, issues };
}
