import type { DateRange, UsageReport } from '../api/usage.types';
type Day = UsageReport['daily'][number];
export function Sparkline({
  rows,
  range,
  metric = 'errorRate',
  large = false,
}: {
  rows: Day[];
  range: DateRange;
  metric?: 'errorRate' | 'p95Ms';
  large?: boolean;
}) {
  const values = rows.map((r) => r[metric]).filter((v) => v !== null);
  const peak = Math.max(0, ...values) || 1;
  const start = Date.parse(range.from);
  const span = Math.max(1, Date.parse(range.to) - start);
  const width = large ? 460 : 100;
  const height = large ? 74 : 30;
  let previous: number | undefined;
  const points = rows.flatMap((row) => {
    const value = row[metric];
    if (value === null) {
      previous = undefined;
      return [];
    }
    const time = Date.parse(row.date);
    const move = previous === undefined || time - previous > 86_400_000;
    previous = time;
    return [
      {
        x: 2 + ((width - 4) * (time - start)) / span,
        y: height - 3 - ((height - 6) * value) / peak,
        move,
      },
    ];
  });
  return (
    <svg
      role="img"
      aria-label={
        metric === 'errorRate' ? 'Daily error rate' : 'Daily p95 latency'
      }
      viewBox={`0 0 ${width} ${height}`}
      className={large ? 'largeplot' : 'spark'}
    >
      <path
        d={points.map((p) => (p.move ? 'M' : 'L') + p.x + ' ' + p.y).join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {points.map((p) => (
        <circle
          key={p.x}
          cx={p.x}
          cy={p.y}
          r={large ? 1.8 : 1}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
