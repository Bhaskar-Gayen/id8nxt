import { expect, it } from 'vitest';
import {
  formatPercent,
  formatCount,
  formatMs,
  formatUsd,
  formatChange,
} from './format';
it('formats metric units and missing values', () => {
  expect([
    formatCount(1234),
    formatMs(1105),
    formatPercent(0.02695),
    formatUsd(2),
  ]).toEqual(['1,234', '1,105 ms', '2.70%', '$2.00']);
  for (const format of [formatPercent, formatCount, formatMs, formatUsd])
    expect(format(null)).toBe('—');
});
it('includes readable direction and preserves unknown changes', () => {
  expect(formatChange(3.2)).toEqual({ text: '▲ 3.2×', direction: 'up' });
  expect(formatChange(1.05)).toEqual({ text: '≈ 1.05×', direction: 'neutral' });
  expect(formatChange(0.9).direction).toBe('neutral');
  expect(formatChange(1.2).direction).toBe('up');
  expect(formatChange(0.85).direction).toBe('down');
  expect(formatChange(null).text).toBe('—');
});
