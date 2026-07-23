import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { serializeClient } from '@/lib/api/serialize';
import { logAction } from '@/lib/api/audit';

const createClientSchema = z.object({ name: z.string().min(1) });

export async function GET() {
  try {
    await requireAuth();
    const clients = await prisma.client.findMany({ orderBy: { name: 'asc' } });
    return NextResponse.json(clients.map(serializeClient));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = createClientSchema.parse(await req.json());
    const client = await prisma.client.create({ data: { name: body.name } });
    await logAction(session, 'Added client', client.name);
    return NextResponse.json(serializeClient(client), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
