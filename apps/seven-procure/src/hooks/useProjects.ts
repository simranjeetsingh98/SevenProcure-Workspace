'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ProjectWithMeta } from '@/lib/procurement';
import type { Project, ProjectStatus } from '@/types';

export type NewProjectInput = Omit<Project, 'id' | 'pid' | 'status' | 'progress' | 'completion'> & { status?: ProjectStatus };

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

interface ProjectFilterParams {
  status?: string;
  client?: string;
  category?: string;
  auctionType?: string;
  search?: string;
  assigneeId?: string;
  page?: number;
  pageSize?: number;
}

function buildProjectsQuery(filters?: ProjectFilterParams): string {
  const params = new URLSearchParams();
  params.set('pageSize', String(filters?.pageSize ?? 200));
  params.set('page', String(filters?.page ?? 1));
  if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters?.client && filters.client !== 'all') params.set('client', filters.client);
  if (filters?.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters?.auctionType && filters.auctionType !== 'all') params.set('auctionType', filters.auctionType);
  if (filters?.search) params.set('search', filters.search);
  if (filters?.assigneeId) params.set('assigneeId', filters.assigneeId);
  return params.toString();
}

export function useProjects(filters?: ProjectFilterParams) {
  const query = useQuery({
    queryKey: ['projects', filters ?? {}],
    queryFn: () => fetchJson<{ items: ProjectWithMeta[]; page: number; pageSize: number; total: number; totalPages: number }>(`/api/projects?${buildProjectsQuery(filters)}`),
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

export function useProjectDetail(id: string | undefined) {
  const query = useQuery({
    queryKey: ['project', id],
    queryFn: () => fetchJson<ProjectWithMeta>(`/api/projects/${id}`),
    enabled: !!id,
  });
  return { data: query.data, isLoading: query.isLoading };
}

function useInvalidateProjects() {
  const queryClient = useQueryClient();
  return (id?: string) => {
    queryClient.invalidateQueries({ queryKey: ['projects'] });
    if (id) queryClient.invalidateQueries({ queryKey: ['project', id] });
  };
}

export function useCreateProject() {
  const invalidate = useInvalidateProjects();
  return useMutation({
    mutationFn: (input: NewProjectInput) => fetchJson<ProjectWithMeta>('/api/projects', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateProject() {
  const invalidate = useInvalidateProjects();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ProjectWithMeta> }) =>
      fetchJson<ProjectWithMeta>(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: (_data, { id }) => invalidate(id),
  });
}

export function useDeleteProject() {
  const invalidate = useInvalidateProjects();
  return useMutation({
    mutationFn: (id: string) => fetchJson<{ ok: true }>(`/api/projects/${id}`, { method: 'DELETE' }),
    onSuccess: () => invalidate(),
  });
}

export function useBulkProjectAction() {
  const invalidate = useInvalidateProjects();
  return useMutation({
    mutationFn: (body: { ids: string[]; action: 'archive' | 'delete' | 'setStatus' | 'assign'; status?: ProjectStatus; assigneeId?: string }) =>
      fetchJson<{ ok: true }>('/api/projects/bulk', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => invalidate(),
  });
}

function useWorkflowAction(action: 'approve' | 'reject' | 'send-for-review' | 'escalate') {
  const invalidate = useInvalidateProjects();
  return useMutation({
    mutationFn: (id: string) => fetchJson<ProjectWithMeta>(`/api/projects/${id}/${action}`, { method: 'POST' }),
    onSuccess: (_data, id) => invalidate(id),
  });
}

export const useApproveProject = () => useWorkflowAction('approve');
export const useRejectProject = () => useWorkflowAction('reject');
export const useSendForReview = () => useWorkflowAction('send-for-review');
export const useEscalateProject = () => useWorkflowAction('escalate');
