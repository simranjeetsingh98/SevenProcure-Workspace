import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

const ROLE_MAP: Record<string, 'manager' | 'team_member' | 'admin'> = { Manager: 'manager', 'Team Member': 'team_member', Admin: 'admin' };
const updateSchema = z.object({ role: z.enum(['Manager', 'Team Member', 'Admin']) });

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const body = updateSchema.parse(await req.json());

    const user = await prisma.user.update({ where: { id: params.id }, data: { role: ROLE_MAP[body.role] } });
    await logAction(session, `Changed role to ${body.role}`, user.name);
    return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role, initials: user.initials, color: user.color });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireRole(['manager', 'admin']);
    if (params.id === session.sub) throw new ApiError(400, "You can't remove your own account");

    const user = await prisma.user.findUnique({ where: { id: params.id } });
    if (!user) throw new ApiError(404, 'User not found');

    await prisma.user.delete({ where: { id: params.id } });
    await logAction(session, 'Removed user', user.name);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
