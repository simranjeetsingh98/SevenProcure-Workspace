import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const notification = await prisma.notification.findUnique({ where: { id: params.id } });
    if (!notification || notification.userId !== session.sub) throw new ApiError(404, 'Notification not found');

    await prisma.notification.update({ where: { id: params.id }, data: { read: true } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
