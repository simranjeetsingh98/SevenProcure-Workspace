import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

const updateContactSchema = z.object({
  name: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  contact: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  city: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const body = updateContactSchema.parse(await req.json());
    const contact = await prisma.contact.update({ where: { id: params.id }, data: body });
    await logAction(session, `Edited ${contact.kind}`, contact.name);
    return NextResponse.json(contact);
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return jsonError(new ApiError(404, 'Contact not found'));
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const contact = await prisma.contact.findUnique({ where: { id: params.id } });
    if (!contact) throw new ApiError(404, 'Contact not found');

    await prisma.contact.delete({ where: { id: params.id } });
    await logAction(session, `Removed ${contact.kind}`, contact.name);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
