import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

const createSchema = z.object({
  name: z.string().min(1),
  format: z.string().min(1),
  direction: z.enum(['Reverse', 'Forward']),
  extension: z.string().min(1),
});

export async function GET() {
  try {
    await requireRole(['manager', 'admin']);
    const strategies = await prisma.auctionStrategy.findMany({ orderBy: { createdAt: 'asc' } });
    return NextResponse.json(strategies.map((s) => ({ id: s.id, name: s.name, format: s.format, direction: s.direction, extension: s.extension, usage: s.usageLabel })));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const body = createSchema.parse(await req.json());

    const strategy = await prisma.auctionStrategy.create({ data: { ...body, usageLabel: '0% of events' } });
    await logAction(session, 'Added auction strategy', strategy.name);
    return NextResponse.json({ id: strategy.id, name: strategy.name, format: strategy.format, direction: strategy.direction, extension: strategy.extension, usage: strategy.usageLabel }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
