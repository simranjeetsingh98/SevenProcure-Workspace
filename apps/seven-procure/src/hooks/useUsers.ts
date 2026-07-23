'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  role: 'manager' | 'team_member' | 'admin';
  initials: string;
  color: string;
  active: boolean;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function useUsers() {
  const query = useQuery({ queryKey: ['users'], queryFn: () => fetchJson<DirectoryUser[]>('/api/users') });
  return { data: query.data ?? [], isLoading: query.isLoading };
}

function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['users'] });
}

export function useInviteUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (input: { name: string; email: string; role: 'Manager' | 'Team Member' | 'Admin' }) =>
      fetchJson<DirectoryUser>('/api/users', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: invalidate,
  });
}

export function useUpdateUserRole() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: 'Manager' | 'Team Member' | 'Admin' }) =>
      fetchJson<DirectoryUser>(`/api/users/${id}`, { method: 'PATCH', body: JSON.stringify({ role }) }),
    onSuccess: invalidate,
  });
}

export function useRemoveUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: string) => fetchJson(`/api/users/${id}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}
