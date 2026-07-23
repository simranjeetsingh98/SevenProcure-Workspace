'use client';

import { useQuery } from '@tanstack/react-query';
import type { AuditRow } from '@/types';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useAuditLog() {
  const query = useQuery({
    queryKey: ['audit'],
    queryFn: () => fetchJson<{ items: AuditRow[] }>('/api/audit?pageSize=100'),
  });
  return { data: query.data?.items ?? [], isLoading: query.isLoading };
}
