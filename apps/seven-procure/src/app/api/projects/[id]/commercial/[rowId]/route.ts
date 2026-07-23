import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { getRankedCommercialRows } from '@/lib/api/commercial';

const patchSchema = z.object({
  vendor: z.string().optional(),
  buyer: z.string().optional(),
  pre: z.number().optional(),
  post: z.number().optional(),
  price: z.number().optional(),
  remarks: z.string().optional(),
});

async function findRowAndProject(rowId: string, projectId: string) {
  const row = await prisma.commercialRow.findUnique({ where: { id: rowId } });
  if (!row || row.projectId !== projectId) throw new ApiError(404, 'Commercial row not found');
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new ApiError(404, 'Project not found');
  return { row, project };
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string; rowId: string } }) {
  try {
    await requireAuth();
    const { project } = await findRowAndProject(params.rowId, params.id);
    const body = patchSchema.parse(await req.json());

    await prisma.commercialRow.update({
      where: { id: params.rowId },
      data: {
        participantName: body.vendor ?? body.buyer,
        pre: body.pre,
        post: body.post,
        price: body.price,
        remarks: body.remarks,
      },
    });

    return NextResponse.json(await getRankedCommercialRows(project));
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string; rowId: string } }) {
  try {
    await requireAuth();
    const { project } = await findRowAndProject(params.rowId, params.id);
    await prisma.commercialRow.delete({ where: { id: params.rowId } });
    return NextResponse.json(await getRankedCommercialRows(project));
  } catch (error) {
    return jsonError(error);
  }
}
