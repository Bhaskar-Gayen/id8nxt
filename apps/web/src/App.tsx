import { useHealth } from './useHealth';

export function App() {
  const health = useHealth();
  return (
    <main className="mx-auto max-w-4xl px-6 py-12 text-slate-900">
      <h1 className="text-3xl font-semibold">Service usage</h1>
      <p className="mt-4" role="status">
        {health.isPending
          ? 'Connecting to the API…'
          : health.isError
            ? health.error.message
            : `API ${health.data.ok ? 'healthy' : 'unhealthy'} · ${health.data.rows} source rows`}
      </p>
    </main>
  );
}
