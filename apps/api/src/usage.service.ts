import { Injectable } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

@Injectable()
export class UsageService {
  private readonly rows: readonly unknown[];

  constructor() {
    const path =
      process.env.DATA_PATH ??
      resolve(__dirname, '../../../service-usage.json');
    const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(parsed))
      throw new Error('Expected the usage file to contain an array.');
    this.rows = parsed;
  }

  get rowCount(): number {
    return this.rows.length;
  }
}
