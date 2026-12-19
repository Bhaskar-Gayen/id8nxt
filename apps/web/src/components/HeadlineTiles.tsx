import type { Comparison } from '../api/usage.types';
import {
  formatPercent,
  formatMs,
  formatUsd,
  formatChange,
} from '../lib/format';
export const metrics = [
  {
    key: 'errorRate',
    title: 'Error rate',
    format: formatPercent,
    coverage: 'observations',
  },
  {
    key: 'p95Ms',
    title: 'p95 latency',
    format: formatMs,
    coverage: 'p95Observations',
  },
  {
    key: 'costUsd',
    title: 'Spend',
    format: formatUsd,
    coverage: 'costObservations',
  },
] as const;
export function ChangeText({ ratio }: { ratio: number | null }) {
  const change = formatChange(ratio);
  return <span className={'change ' + change.direction}>{change.text}</span>;
}
export function HeadlineTiles({ headline }: { headline: Comparison }) {
  const { current, baseline, changes } = headline;
  return (
    <section aria-label="Headline metrics">
      <div className="tiles">
        {metrics.map(({ key, title, format, coverage }) => (
          <article key={key}>
            <h3>{title}</h3>
            <p className="figure">{format(current[key])}</p>
            <p>
              <ChangeText ratio={changes[key].ratio} /> vs prior 7 days
            </p>
            <p>Prior {format(baseline[key])}</p>
            {(
              [
                ['Current', current],
                ['Prior', baseline],
              ] as const
            ).map(
              ([label, w]) =>
                w[coverage] < w.expectedObservations && (
                  <p key={label} className="partial">
                    {label} covers {w[coverage]} of {w.expectedObservations}{' '}
                    service-days
                  </p>
                ),
            )}
          </article>
        ))}
      </div>
      <p className="caption">
        Comparing {current.dates.from} – {current.dates.to} vs{' '}
        {baseline.dates.from} – {baseline.dates.to}
      </p>
    </section>
  );
}
