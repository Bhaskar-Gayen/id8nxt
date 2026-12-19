import { useQuery } from '@tanstack/react-query';

interface Health {
  ok: boolean;
  rows: number;
}

async function fetchHealth({
  signal,
}: {
  signal: AbortSignal;
}): Promise<Health> {
  const response = await fetch('/api/health', { signal });
  if (!response.ok) throw new Error(`API returned HTTP ${response.status}.`);
  return response.json();
}

export function useHealth() {
  return useQuery({ queryKey: ['health'], queryFn: fetchHealth });
}
