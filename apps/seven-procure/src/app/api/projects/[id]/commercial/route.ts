import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { getRankedCommercialRows } from '@/lib/api/commercial';
import { toNum } from '@/lib/api/serialize';
import { logAction } from '@/lib/api/audit';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth();
    const project = await prisma.project.findUnique({ where: { id: params.id } });
    if (!project) throw new ApiError(404, 'Project not found');
    return NextResponse.json(await getRankedCommercialRows(project));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const project = await prisma.project.findUnique({ where: { id: params.id } });
    if (!project) throw new ApiError(404, 'Project not found');

    const isReverse = project.auctionType === 'Reverse';
    const spend = toNum(project.addressableSpend) ?? 1000000;
    const benchmark = toNum(project.benchmarkPrice) ?? 1000000;

    await prisma.commercialRow.create({
      data: {
        projectId: project.id,
        participantName: isReverse ? 'New Vendor' : 'New Buyer',
        pre: isReverse ? spend : null,
        post: isReverse ? spend : null,
        price: isReverse ? null : benchmark,
      },
    });

    await logAction(session, isReverse ? 'Added vendor bid' : 'Added buyer bid', project.id);
    return NextResponse.json(await getRankedCommercialRows(project), { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
