'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface NotificationItem {
  id: string;
  icon: string;
  tint: string;
  text: string;
  time: string;
  group: string;
  read: boolean;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useNotifications() {
  const query = useQuery({ queryKey: ['notifications'], queryFn: () => fetchJson<NotificationItem[]>('/api/notifications'), refetchInterval: 60_000 });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fetchJson(`/api/notifications/${id}/read`, { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => fetchJson('/api/notifications/read-all', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
