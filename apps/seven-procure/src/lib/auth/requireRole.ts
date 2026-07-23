import { getSession } from '@/lib/auth/session';
import { ApiError } from '@/lib/api/errors';
import type { Role } from '@/types';
import type { SessionPayload } from '@/lib/auth/jwt';

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new ApiError(401, 'Not authenticated');
  return session;
}

export async function requireRole(roles: Role[]): Promise<SessionPayload> {
  const session = await requireAuth();
  if (!roles.includes(session.role)) throw new ApiError(403, 'Insufficient permissions');
  return session;
}
