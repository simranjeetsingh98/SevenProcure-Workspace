import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError } from '@/lib/api/errors';
import { relativeTime } from '@/lib/format';

function groupFor(createdAt: Date): string {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return createdAt >= startOfToday ? 'Today' : 'Earlier';
}

export async function GET() {
  try {
    const session = await requireAuth();
    const items = await prisma.notification.findMany({ where: { userId: session.sub }, orderBy: { createdAt: 'desc' } });
    return NextResponse.json(
      items.map((n) => ({
        id: n.id,
        icon: n.icon,
        tint: n.tint,
        text: n.text,
        time: relativeTime(n.createdAt),
        group: groupFor(n.createdAt),
        read: n.read,
      }))
    );
  } catch (error) {
    return jsonError(error);
  }
}
