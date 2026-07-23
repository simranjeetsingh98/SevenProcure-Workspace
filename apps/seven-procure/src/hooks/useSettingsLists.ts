'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useSettingsLists() {
  const query = useQuery({ queryKey: ['settings', 'lists'], queryFn: () => fetchJson<Record<string, string[]>>('/api/settings/lists') });
  return { data: query.data ?? {}, isLoading: query.isLoading };
}

function useInvalidateLists() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['settings', 'lists'] });
}

export function useAddListItem() {
  const invalidate = useInvalidateLists();
  return useMutation({
    mutationFn: (key: string) => fetchJson(`/api/settings/lists/${key}`, { method: 'POST' }),
    onSuccess: invalidate,
  });
}

export function useRenameListItem() {
  const invalidate = useInvalidateLists();
  return useMutation({
    mutationFn: ({ key, oldValue, newValue }: { key: string; oldValue: string; newValue: string }) =>
      fetchJson(`/api/settings/lists/${key}`, { method: 'PATCH', body: JSON.stringify({ oldValue, newValue }) }),
    onSuccess: invalidate,
  });
}

export function useRemoveListItem() {
  const invalidate = useInvalidateLists();
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) =>
      fetchJson(`/api/settings/lists/${key}`, { method: 'DELETE', body: JSON.stringify({ value }) }),
    onSuccess: invalidate,
  });
}
