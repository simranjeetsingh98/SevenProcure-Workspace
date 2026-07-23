'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NotificationRule } from '@/types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useNotificationRules() {
  const query = useQuery({ queryKey: ['settings', 'notification-rules'], queryFn: () => fetchJson<NotificationRule[]>('/api/settings/notification-rules') });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

export function useToggleNotificationRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ event, channel }: { event: string; channel: 'email' | 'inapp' }) =>
      fetchJson(`/api/settings/notification-rules/${encodeURIComponent(event)}`, { method: 'PATCH', body: JSON.stringify({ channel }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings', 'notification-rules'] }),
  });
}
