import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError } from '@/lib/api/errors';

export async function POST() {
  try {
    const session = await requireAuth();
    await prisma.notification.updateMany({ where: { userId: session.sub, read: false }, data: { read: true } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
