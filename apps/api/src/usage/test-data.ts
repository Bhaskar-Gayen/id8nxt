import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function loadSnapshot(): unknown[] {
  return JSON.parse(
    readFileSync(resolve(__dirname, '../../../../service-usage.json'), 'utf8'),
  );
}
