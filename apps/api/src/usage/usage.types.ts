import type { CANONICAL_SERVICES } from './usage.constants';

export type Service = (typeof CANONICAL_SERVICES)[number];

export type RawUsageRow = Partial<
  Record<
    | 'date'
    | 'service'
    | 'region'
    | 'requests'
    | 'errors'
    | 'p95_ms'
    | 'cost_usd',
    unknown
  >
>;

export interface UsageRow {
  date: string;
  service: Service;
  region: string;
  requests: number;
  errors: number;
  p95Ms: number | null;
  costUsd: number | null;
}

export interface DataIssue {
  date: string | null;
  service: string | null;
  field: keyof RawUsageRow | 'row';
  kind:
    | 'invalid_row'
    | 'unknown_service'
    | 'duplicate'
    | 'conflict'
    | 'name_variant'
    | 'missing_value'
    | 'invalid_value'
    | 'missing_day';
  action: string;
  reason: string;
}

export interface DateRange {
  from: string;
  to: string;
}

export interface WindowMetrics {
  dates: DateRange;
  requests: number;
  errors: number;
  errorRate: number | null;
  p95Ms: number | null;
  costUsd: number | null;
  observations: number;
  expectedObservations: number;
  p95Observations: number;
  costObservations: number;
}

export interface Change {
  ratio: number | null;
  delta: number | null;
}

export interface Comparison {
  current: WindowMetrics;
  baseline: WindowMetrics;
  changes: Record<'errorRate' | 'p95Ms' | 'costUsd', Change>;
}

export interface ServiceSummary extends Comparison {
  service: Service;
  status: 'normal' | 'flagged' | 'insufficient_data';
}

export interface Flag {
  service: Service;
  severity: 'critical' | 'warning';
  failedRequests: number;
  details: string[];
  sentence: string;
}

export interface WindowAssessment {
  status: ServiceSummary['status'];
  errors: boolean;
  latency: boolean;
}

export interface UsageQuery extends DateRange {
  service: Service | null;
}

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export interface UsageReport {
  query: UsageQuery;
  available: DateRange & { services: Service[] };
  headline: Comparison;
  services: ServiceSummary[];
  flags: Flag[];
  daily: Array<Omit<UsageRow, 'region'> & { errorRate: number }>;
  issues: DataIssue[];
}
