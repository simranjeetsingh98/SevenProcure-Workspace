import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';

const patchSchema = z.object({ channel: z.enum(['email', 'inapp']) });

export async function PATCH(req: NextRequest, { params }: { params: { event: string } }) {
  try {
    await requireRole(['manager', 'admin']);
    const body = patchSchema.parse(await req.json());
    const event = decodeURIComponent(params.event);

    const rule = await prisma.notificationRule.findUnique({ where: { event } });
    if (!rule) throw new ApiError(404, 'Notification rule not found');

    const updated = await prisma.notificationRule.update({ where: { event }, data: { [body.channel]: !rule[body.channel] } });
    return NextResponse.json({ event: updated.event, email: updated.email, inapp: updated.inapp });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
