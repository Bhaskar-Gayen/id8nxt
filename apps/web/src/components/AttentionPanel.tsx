import type { UsageReport } from '../api/usage.types';
import { formatCount } from '../lib/format';
export function AttentionPanel({ report }: { report: UsageReport }) {
  const insufficient = report.services.some(
    (s) => s.status === 'insufficient_data',
  );
  return (
    <section aria-labelledby="attention">
      <h2 id="attention">Needs attention</h2>
      {report.flags.length ? (
        report.flags.map((f) => (
          <article key={f.service} className="alert">
            <div className="flex items-center gap-3">
              <strong className="text-xl">{f.service}</strong>
              <span className="badge severe">{f.severity}</span>
            </div>
            <p>{f.sentence.slice(f.service.length + 2)}</p>
            <p className="text-sm">
              {formatCount(f.failedRequests)} failed requests in the current
              window
            </p>
          </article>
        ))
      ) : (
        <p className="notice">
          {insufficient
            ? 'Insufficient observations for a full comparison.'
            : 'All services within normal range for ' +
              report.query.from +
              ' – ' +
              report.query.to +
              '.'}
        </p>
      )}
    </section>
  );
}
