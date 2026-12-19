import { Injectable } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { normalizeRows } from './usage/normalize';
import { availableRange, buildUsageReport } from './usage/report';
import type {
  UsageQuery,
  UsageReport,
  UsageRow,
  DataIssue,
  DateRange,
} from './usage/usage.types';

@Injectable()
export class UsageService {
  private readonly observations: UsageRow[];
  readonly issues: DataIssue[];
  readonly available: DateRange | null;

  constructor() {
    const path =
      process.env.DATA_PATH ??
      resolve(__dirname, '../../../service-usage.json');
    const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(parsed))
      throw new Error('Expected the usage file to contain an array.');
    const { rows, issues } = normalizeRows(parsed);
    this.observations = rows;
    this.issues = issues;
    this.available = availableRange(rows);
  }

  get rowCount(): number {
    return this.observations.length;
  }
  getReport(query: UsageQuery): UsageReport {
    return buildUsageReport(this.observations, this.issues, query);
  }
}
