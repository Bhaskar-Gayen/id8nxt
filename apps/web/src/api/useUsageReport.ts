import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { HttpError, retryDelay, shouldRetry } from './retry';
import type { UsageReport } from './usage.types';

export type FiltersState = Partial<Record<'service' | 'from' | 'to', string>>;

export function useUsageReport(filters: FiltersState) {
  return useQuery({
    queryKey: ['usage', filters],
    placeholderData: keepPreviousData,
    retry: shouldRetry,
    retryDelay,
    queryFn: async ({ signal }): Promise<UsageReport> => {
      const response = await fetch(
        '/api/usage?' + new URLSearchParams(filters),
        { signal },
      );
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new HttpError(
          body?.message ?? 'Could not load the usage report.',
          response.status,
        );
      }
      return response.json();
    },
  });
}
