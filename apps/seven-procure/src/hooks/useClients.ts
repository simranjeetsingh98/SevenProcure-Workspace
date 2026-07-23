'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Client } from '@/types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useClients() {
  const query = useQuery({ queryKey: ['clients'], queryFn: () => fetchJson<Client[]>('/api/clients') });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

function useInvalidateClients() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['clients'] });
    queryClient.invalidateQueries({ queryKey: ['projects'] });
  };
}

export function useCreateClient() {
  const invalidate = useInvalidateClients();
  return useMutation({
    mutationFn: (name: string) => fetchJson<Client>('/api/clients', { method: 'POST', body: JSON.stringify({ name }) }),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateClient() {
  const invalidate = useInvalidateClients();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => fetchJson<Client>(`/api/clients/${id}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteClient() {
  const invalidate = useInvalidateClients();
  return useMutation({
    mutationFn: (id: string) => fetchJson<{ ok: true }>(`/api/clients/${id}`, { method: 'DELETE' }),
    onSuccess: () => invalidate(),
  });
}
