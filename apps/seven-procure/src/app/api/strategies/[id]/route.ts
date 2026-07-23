import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  format: z.string().min(1).optional(),
  direction: z.enum(['Reverse', 'Forward']).optional(),
  extension: z.string().min(1).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const body = updateSchema.parse(await req.json());

    const strategy = await prisma.auctionStrategy.update({ where: { id: params.id }, data: body });
    await logAction(session, 'Edited auction strategy', strategy.name);
    return NextResponse.json({ id: strategy.id, name: strategy.name, format: strategy.format, direction: strategy.direction, extension: strategy.extension, usage: strategy.usageLabel });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return jsonError(new ApiError(404, 'Strategy not found'));
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const strategy = await prisma.auctionStrategy.findUnique({ where: { id: params.id } });
    if (!strategy) throw new ApiError(404, 'Strategy not found');

    await prisma.auctionStrategy.delete({ where: { id: params.id } });
    await logAction(session, 'Removed auction strategy', strategy.name);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
