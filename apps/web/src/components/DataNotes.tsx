import type { DataIssue } from '../api/usage.types';
export function DataNotes({ issues }: { issues: DataIssue[] }) {
  return (
    <details>
      <summary>Data notes ({issues.length})</summary>
      {issues.length ? (
        <ul>
          {issues.map((i, index) => (
            <li key={index}>
              <strong>
                {i.date} · {i.service}
              </strong>
              <p>
                {i.field} · {i.kind.replaceAll('_', ' ')} · {i.action}
              </p>
              <p>{i.reason}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>No issues in this selection.</p>
      )}
    </details>
  );
}
