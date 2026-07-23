'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { DirectoryEntryKind } from '@/types';

export interface Contact {
  id: string;
  kind: DirectoryEntryKind;
  name: string;
  category: string;
  contact: string;
  phone?: string | null;
  email: string;
  city: string;
  bids: number;
  wins: number;
  valueLabel: string;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useContacts(kind: 'all' | DirectoryEntryKind = 'all', page = 1, pageSize = 200) {
  const query = useQuery({
    queryKey: ['contacts', kind, page, pageSize],
    queryFn: () => fetchJson<{ items: Contact[]; page: number; pageSize: number; total: number; totalPages: number }>(`/api/contacts?kind=${kind}&page=${page}&pageSize=${pageSize}`),
    placeholderData: keepPreviousData,
  });
  return {
    data: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    totalPages: query.data?.totalPages ?? 1,
    page: query.data?.page ?? 1,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
  };
}

function useInvalidateContacts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['contacts'] });
}

export interface NewContactInput {
  kind: DirectoryEntryKind;
  name: string;
  category: string;
  contact: string;
  phone: string;
  email: string;
  city: string;
}

export function useCreateContact() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: (input: NewContactInput) => fetchJson('/api/contacts', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: invalidate,
  });
}

export function useUpdateContact() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<NewContactInput> }) =>
      fetchJson(`/api/contacts/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: invalidate,
  });
}

export function useDeleteContact() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: (id: string) => fetchJson(`/api/contacts/${id}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}

export function useImportContacts() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: (input: { kind: DirectoryEntryKind; rows: Array<{ name: string; category: string; contact: string; phone?: string; email: string; city: string }> }) =>
      fetchJson<{ imported: number; total: number }>('/api/contacts/import', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: invalidate,
  });
}
