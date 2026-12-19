import { expect, it } from 'vitest';
import { UsageService } from './usage.service';

it('loads the supplied usage snapshot', () => {
  expect(new UsageService().rowCount).toBe(241);
});
