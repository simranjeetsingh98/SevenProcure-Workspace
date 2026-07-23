'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AttachmentFile } from '@/types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useAttachments(projectId: string) {
  const query = useQuery({
    queryKey: ['project', projectId, 'attachments'],
    queryFn: () => fetchJson<AttachmentFile[]>(`/api/projects/${projectId}/attachments`),
  });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

export function attachmentDownloadUrl(projectId: string, attachmentId: string): string {
  return `/api/projects/${projectId}/attachments/${attachmentId}`;
}

export function useUploadAttachments(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (files: File[]) => {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      return fetchJson<AttachmentFile[]>(`/api/projects/${projectId}/attachments`, { method: 'POST', body: formData });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId, 'attachments'] }),
  });
}

export function useRemoveAttachment(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) => fetchJson<{ ok: true }>(`/api/projects/${projectId}/attachments/${attachmentId}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', projectId, 'attachments'] }),
  });
}
