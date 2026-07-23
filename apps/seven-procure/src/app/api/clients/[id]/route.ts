import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { serializeClient } from '@/lib/api/serialize';
import { logAction } from '@/lib/api/audit';

const updateClientSchema = z.object({ name: z.string().min(1) });

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const body = updateClientSchema.parse(await req.json());
    const client = await prisma.client.update({ where: { id: params.id }, data: { name: body.name } });
    await logAction(session, 'Renamed client', client.name);
    return NextResponse.json(serializeClient(client));
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return jsonError(new ApiError(404, 'Client not found'));
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const client = await prisma.client.findUnique({ where: { id: params.id } });
    if (!client) throw new ApiError(404, 'Client not found');

    await prisma.client.delete({ where: { id: params.id } });
    await logAction(session, 'Deleted client', client.name);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      return jsonError(new ApiError(409, 'This client still has projects — delete or reassign those first.'));
    }
    return jsonError(error);
  }
}
