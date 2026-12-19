import type { UsageReport } from '../api/usage.types';
import { Sparkline } from './Sparkline';
import { formatMs, formatPercent } from '../lib/format';
export function TrendChart({ report }: { report: UsageReport }) {
  return (
    <section>
      <h2>Daily trends</h2>
      <div className="trends">
        {report.services.map((s) => {
          const rows = report.daily.filter((r) => r.service === s.service);
          return (
            <article key={s.service}>
              <h3>{s.service}</h3>
              {(['errorRate', 'p95Ms'] as const).map((key) => {
                const values = rows
                  .map((r) => r[key])
                  .filter((v) => v !== null);
                const max = values.length ? Math.max(...values) : null;
                return (
                  <figure key={key}>
                    <figcaption>
                      {key === 'errorRate' ? 'Error rate' : 'p95 latency'}{' '}
                      <span>
                        Peak{' '}
                        {key === 'errorRate'
                          ? formatPercent(max)
                          : formatMs(max)}
                      </span>
                    </figcaption>
                    <Sparkline
                      large
                      rows={rows}
                      range={report.query}
                      metric={key}
                    />
                  </figure>
                );
              })}
              <div className="flex justify-between text-xs">
                <span>{report.query.from}</span>
                <span>{report.query.to}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
