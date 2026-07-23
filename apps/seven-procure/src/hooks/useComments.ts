'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Comment } from '@/types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useComments(projectId: string) {
  const query = useQuery({
    queryKey: ['project', projectId, 'comments'],
    queryFn: () => fetchJson<Comment[]>(`/api/projects/${projectId}/comments`),
  });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

export function usePostComment(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => fetchJson<Comment>(`/api/projects/${projectId}/comments`, { method: 'POST', body: JSON.stringify({ text }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId, 'comments'] }),
  });
}

export function useDeleteComment(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => fetchJson<{ ok: true }>(`/api/projects/${projectId}/comments/${commentId}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId, 'comments'] }),
  });
}
