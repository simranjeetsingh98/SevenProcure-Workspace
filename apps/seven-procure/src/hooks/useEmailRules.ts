'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface EmailRule {
  key: string;
  label: string;
  checked: boolean;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useEmailRules() {
  const query = useQuery({ queryKey: ['settings', 'email-rules'], queryFn: () => fetchJson<EmailRule[]>('/api/settings/email-rules') });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

export function useToggleEmailRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => fetchJson(`/api/settings/email-rules/${key}`, { method: 'PATCH' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings', 'email-rules'] }),
  });
}
