import { prisma } from '@/lib/prisma';
import type { SessionPayload } from '@/lib/auth/jwt';

export async function logAction(session: SessionPayload, action: string, entity: string): Promise<void> {
  await prisma.auditLog.create({
    data: { userId: session.sub, userLabel: session.name, action, entity },
  });
}
