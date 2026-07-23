import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { toDateOnly, toNum } from '@/lib/api/serialize';
import type { MaterialRow as MaterialRowDb } from '@prisma/client';
import type { MaterialRow } from '@/types';

function serializeMaterial(m: MaterialRowDb): MaterialRow {
  return {
    id: m.id,
    code: m.code,
    desc: m.desc,
    uom: m.uom,
    qty: toNum(m.qty) ?? 0,
    plant: m.plant,
    group: m.group,
    drawing: m.drawing,
    reqDate: toDateOnly(m.reqDate) ?? '',
  };
}

const patchSchema = z.object({
  code: z.string().optional(),
  desc: z.string().optional(),
  uom: z.string().optional(),
  qty: z.number().optional(),
  plant: z.string().optional(),
  group: z.string().optional(),
  drawing: z.string().optional(),
  reqDate: z.string().optional(),
});

async function findRowOr404(id: string, projectId: string) {
  const row = await prisma.materialRow.findUnique({ where: { id } });
  if (!row || row.projectId !== projectId) throw new ApiError(404, 'Material row not found');
  return row;
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string; rowId: string } }) {
  try {
    await requireAuth();
    await findRowOr404(params.rowId, params.id);
    const body = patchSchema.parse(await req.json());

    const row = await prisma.materialRow.update({
      where: { id: params.rowId },
      data: { ...body, reqDate: body.reqDate ? new Date(body.reqDate) : undefined },
    });
    return NextResponse.json(serializeMaterial(row));
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string; rowId: string } }) {
  try {
    await requireAuth();
    await findRowOr404(params.rowId, params.id);
    await prisma.materialRow.delete({ where: { id: params.rowId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
