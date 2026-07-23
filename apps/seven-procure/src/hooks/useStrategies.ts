'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AuctionStrategy } from '@/types';

type StrategyWithId = AuctionStrategy & { id: string };

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useStrategies() {
  const query = useQuery({ queryKey: ['strategies'], queryFn: () => fetchJson<StrategyWithId[]>('/api/strategies') });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

function useInvalidateStrategies() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['strategies'] });
}

export function useCreateStrategy() {
  const invalidate = useInvalidateStrategies();
  return useMutation({
    mutationFn: (input: { name: string; format: string; direction: 'Reverse' | 'Forward'; extension: string }) =>
      fetchJson<StrategyWithId>('/api/strategies', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: invalidate,
  });
}

export function useUpdateStrategy() {
  const invalidate = useInvalidateStrategies();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<AuctionStrategy> }) =>
      fetchJson<StrategyWithId>(`/api/strategies/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: invalidate,
  });
}

export function useDeleteStrategy() {
  const invalidate = useInvalidateStrategies();
  return useMutation({
    mutationFn: (id: string) => fetchJson(`/api/strategies/${id}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}
