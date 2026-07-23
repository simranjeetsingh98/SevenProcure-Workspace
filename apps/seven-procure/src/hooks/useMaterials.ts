'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MaterialRow } from '@/types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useMaterials(projectId: string) {
  const query = useQuery({
    queryKey: ['project', projectId, 'materials'],
    queryFn: () => fetchJson<MaterialRow[]>(`/api/projects/${projectId}/materials`),
  });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

function useInvalidateMaterials(projectId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['project', projectId, 'materials'] });
}

export function useAddMaterialRow(projectId: string) {
  const invalidate = useInvalidateMaterials(projectId);
  return useMutation({
    mutationFn: () => fetchJson<MaterialRow>(`/api/projects/${projectId}/materials`, { method: 'POST' }),
    onSuccess: invalidate,
  });
}

export function useUpdateMaterialRow(projectId: string) {
  const invalidate = useInvalidateMaterials(projectId);
  return useMutation({
    mutationFn: ({ rowId, patch }: { rowId: string; patch: Partial<MaterialRow> }) =>
      fetchJson<MaterialRow>(`/api/projects/${projectId}/materials/${rowId}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: invalidate,
  });
}

export function useRemoveMaterialRow(projectId: string) {
  const invalidate = useInvalidateMaterials(projectId);
  return useMutation({
    mutationFn: (rowId: string) => fetchJson<{ ok: true }>(`/api/projects/${projectId}/materials/${rowId}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}
