import type { UsageReport } from '../api/usage.types';
import type { FiltersState } from '../api/useUsageReport';

interface Props {
  filters: FiltersState;
  available?: UsageReport['available'];
  onChange: (next: FiltersState) => void;
}
export function Filters({ filters, available, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label>
        Service
        <select
          value={filters.service ?? ''}
          onChange={(e) => onChange({ ...filters, service: e.target.value })}
        >
          <option value="">All services</option>
          {available?.services.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      {(['from', 'to'] as const).map((key) => (
        <label key={key}>
          {key === 'from' ? 'From' : 'To'}
          <input
            type="date"
            value={filters[key] ?? available?.[key] ?? ''}
            min={available?.from}
            max={available?.to}
            onChange={(e) => onChange({ ...filters, [key]: e.target.value })}
          />
        </label>
      ))}
      <button className="reset" onClick={() => onChange({})}>
        Reset filters
      </button>
    </div>
  );
}
