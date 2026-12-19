import type { UsageReport, Service } from '../api/usage.types';
import { formatCount } from '../lib/format';
import { Sparkline } from './Sparkline';
import { metrics } from '../lib/metrics';
import { ChangeText } from './ChangeText';

export function ServiceTable({
  report,
  onSelect,
}: {
  report: UsageReport;
  onSelect: (name: Service) => void;
}) {
  return (
    <section>
      <h2>Service breakdown</h2>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {[
                'Service',
                'Status',
                'Requests',
                'Failed',
                ...metrics.map((m) => m.title),
                'Daily errors¹',
              ].map((c) => (
                <th scope="col" key={c}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {report.services.map((s) => (
              <tr key={s.service} onClick={() => onSelect(s.service)}>
                <th scope="row">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(s.service);
                    }}
                  >
                    {s.service}
                  </button>
                </th>
                <td>
                  <span
                    className={
                      'badge ' + (s.status === 'flagged' ? 'severe' : '')
                    }
                  >
                    {report.flags.find((f) => f.service === s.service)
                      ?.severity ?? s.status.replace('_', ' ')}
                  </span>
                </td>
                <td>{formatCount(s.current.requests)}</td>
                <td>{formatCount(s.current.errors)}</td>
                {metrics.map((m) => (
                  <td key={m.key}>
                    {m.format(s.current[m.key])}
                    <small>
                      <ChangeText ratio={s.changes[m.key].ratio} />
                    </small>
                  </td>
                ))}
                <td>
                  <Sparkline
                    range={report.query}
                    rows={report.daily.filter((r) => r.service === s.service)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="caption">
        ¹ Daily error rate over the selected dates. Select a service to inspect
        its trend.
      </p>
    </section>
  );
}
