import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

export async function POST(_req: NextRequest, { params }: { params: { key: string } }) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const count = await prisma.settingsList.count({ where: { key: params.key } });
    const value = `New Item ${count + 1}`;
    await prisma.settingsList.create({ data: { key: params.key, value, sortOrder: count } });
    await logAction(session, 'Added list item', `${params.key}: ${value}`);
    return NextResponse.json({ ok: true, value }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

const renameSchema = z.object({ oldValue: z.string().min(1), newValue: z.string().min(1) });

export async function PATCH(req: NextRequest, { params }: { params: { key: string } }) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const body = renameSchema.parse(await req.json());

    const row = await prisma.settingsList.findUnique({ where: { key_value: { key: params.key, value: body.oldValue } } });
    if (!row) throw new ApiError(404, 'List item not found');

    await prisma.settingsList.update({ where: { id: row.id }, data: { value: body.newValue } });
    await logAction(session, 'Renamed list item', `${params.key}: ${body.oldValue} → ${body.newValue}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}

const removeSchema = z.object({ value: z.string().min(1) });

export async function DELETE(req: NextRequest, { params }: { params: { key: string } }) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const body = removeSchema.parse(await req.json());

    await prisma.settingsList.deleteMany({ where: { key: params.key, value: body.value } });
    await logAction(session, 'Removed list item', `${params.key}: ${body.value}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
