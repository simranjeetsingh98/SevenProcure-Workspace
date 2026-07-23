'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CommercialRow } from '@/types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useCommercial(projectId: string) {
  const query = useQuery({
    queryKey: ['project', projectId, 'commercial'],
    queryFn: () => fetchJson<CommercialRow[]>(`/api/projects/${projectId}/commercial`),
  });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

function useSetCommercial(projectId: string) {
  const queryClient = useQueryClient();
  return (rows: CommercialRow[]) => queryClient.setQueryData(['project', projectId, 'commercial'], rows);
}

export function useAddCommercialRow(projectId: string) {
  const setRows = useSetCommercial(projectId);
  return useMutation({
    mutationFn: () => fetchJson<CommercialRow[]>(`/api/projects/${projectId}/commercial`, { method: 'POST' }),
    onSuccess: setRows,
  });
}

export function useUpdateCommercialRow(projectId: string) {
  const setRows = useSetCommercial(projectId);
  return useMutation({
    mutationFn: ({ rowId, patch }: { rowId: string; patch: Partial<CommercialRow> }) =>
      fetchJson<CommercialRow[]>(`/api/projects/${projectId}/commercial/${rowId}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: setRows,
  });
}

export function useRemoveCommercialRow(projectId: string) {
  const setRows = useSetCommercial(projectId);
  return useMutation({
    mutationFn: (rowId: string) => fetchJson<CommercialRow[]>(`/api/projects/${projectId}/commercial/${rowId}`, { method: 'DELETE' }),
    onSuccess: setRows,
  });
}
