import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError } from '@/lib/api/errors';

export async function GET() {
  try {
    await requireRole(['manager', 'admin']);
    const rules = await prisma.notificationRule.findMany({ orderBy: { id: 'asc' } });
    return NextResponse.json(rules.map((r) => ({ event: r.event, email: r.email, inapp: r.inapp })));
  } catch (error) {
    return jsonError(error);
  }
}
