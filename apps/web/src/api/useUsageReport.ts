import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { UsageReport } from './usage.types';

export type FiltersState = Partial<Record<'service' | 'from' | 'to', string>>;

export function useUsageReport(filters: FiltersState) {
  return useQuery({
    queryKey: ['usage', filters],
    placeholderData: keepPreviousData,
    retry: false,
    queryFn: async ({ signal }): Promise<UsageReport> => {
      const response = await fetch(
        '/api/usage?' + new URLSearchParams(filters),
        { signal },
      );
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message ?? 'Could not load the usage report.');
      }
      return response.json();
    },
  });
}
