import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';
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

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth();
    const rows = await prisma.materialRow.findMany({ where: { projectId: params.id }, orderBy: { createdAt: 'asc' } });
    return NextResponse.json(rows.map(serializeMaterial));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const project = await prisma.project.findUnique({ where: { id: params.id } });
    if (!project) throw new ApiError(404, 'Project not found');

    const count = await prisma.materialRow.count({ where: { projectId: params.id } });
    const row = await prisma.materialRow.create({
      data: { projectId: params.id, code: `MAT-${count + 1}`, desc: '', uom: 'Nos', qty: 0, plant: '', group: '', drawing: '' },
    });

    await logAction(session, 'Added material row', params.id);
    return NextResponse.json(serializeMaterial(row), { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
