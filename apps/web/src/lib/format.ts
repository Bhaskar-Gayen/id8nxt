const NEUTRAL_BAND = 0.1;
type Value = number | null;
const count = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
export function formatPercent(v: Value) {
  return v === null ? '—' : percent.format(v);
}
export function formatCount(v: Value) {
  return v === null ? '—' : count.format(v);
}
export function formatMs(v: Value) {
  return v === null ? '—' : count.format(v) + ' ms';
}
export function formatUsd(v: Value) {
  return v === null ? '—' : usd.format(v);
}
export function formatChange(ratio: Value) {
  if (ratio === null) return { text: '—', direction: 'neutral' } as const;
  const rounded = Number(ratio.toFixed(2));
  const direction =
    ratio > 1 + NEUTRAL_BAND
      ? 'up'
      : ratio < 1 - NEUTRAL_BAND
        ? 'down'
        : 'neutral';
  return {
    text:
      (direction === 'up' ? '▲ ' : direction === 'down' ? '▼ ' : '≈ ') +
      rounded +
      '×',
    direction,
  };
}
