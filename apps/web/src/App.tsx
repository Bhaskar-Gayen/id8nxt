import { useState, useEffect } from 'react';
import { useUsageReport, type FiltersState } from './api/useUsageReport';
import { Filters } from './components/Filters';
import { AttentionPanel } from './components/AttentionPanel';
import { HeadlineTiles } from './components/HeadlineTiles';
import { ServiceTable } from './components/ServiceTable';
import { TrendChart } from './components/TrendChart';
import { DataNotes } from './components/DataNotes';

function readFilters(): FiltersState {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(
    ['service', 'from', 'to'].flatMap((key) =>
      params.get(key) ? [[key, params.get(key)]] : [],
    ),
  );
}

export function App() {
  const [filters, setFilters] = useState<FiltersState>(readFilters);
  useEffect(() => {
    const sync = () => setFilters(readFilters());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  function applyFilters(next: FiltersState) {
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v));
    const query = new URLSearchParams(clean).toString();
    window.history.pushState(
      null,
      '',
      location.pathname + (query ? '?' + query : ''),
    );
    setFilters(clean);
  }
  const { data, error, isFetching, isPending } = useUsageReport(filters);
  return (
    <main>
      <header>
        <div className="heading">
          <h1>Operations overview</h1>
          {data && (
            <span>
              Data: {data.available.from} – {data.available.to}
            </span>
          )}
        </div>
        <Filters
          filters={filters}
          available={data?.available}
          onChange={applyFilters}
        />
        {error && (
          <p className="inline-error" role="alert">
            {error.message}
          </p>
        )}
      </header>
      {isPending && (
        <div role="status" className="skeleton">
          Loading service usage…
        </div>
      )}
      {data && (
        <div className="report" aria-busy={isFetching}>
          <AttentionPanel report={data} />
          <HeadlineTiles headline={data.headline} />
          <ServiceTable
            report={data}
            onSelect={(service) => applyFilters({ ...filters, service })}
          />
          <TrendChart report={data} />
          <DataNotes issues={data.issues} />
        </div>
      )}
    </main>
  );
}
