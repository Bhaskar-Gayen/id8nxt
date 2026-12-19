import { CANONICAL_SERVICES } from './usage.constants';
import { assessWindow } from './flags';
import { compareWindows } from './metrics';
import type {
  UsageRow,
  DateRange,
  Service,
  ServiceSummary,
} from './usage.types';

export function summarizeServices(
  rows: readonly UsageRow[],
  range: DateRange,
  services: readonly Service[] = CANONICAL_SERVICES,
): ServiceSummary[] {
  return services.map((service) => {
    const comparison = compareWindows(
      rows.filter((r) => r.service === service),
      range,
    );
    return { service, ...comparison, status: assessWindow(comparison).status };
  });
}
