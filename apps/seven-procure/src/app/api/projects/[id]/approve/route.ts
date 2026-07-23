import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { serializeProject } from '@/lib/api/serialize';
import { logAction } from '@/lib/api/audit';

const PROJECT_INCLUDE = { client: true, assignee: true } as const;

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const existing = await prisma.project.findUnique({ where: { id: params.id } });
    if (!existing) throw new ApiError(404, 'Project not found');

    const project = await prisma.project.update({
      where: { id: params.id },
      data: { status: 'Completed', progress: 100, completion: new Date() },
      include: PROJECT_INCLUDE,
    });

    await logAction(session, 'Approved completion', project.id);
    return NextResponse.json(serializeProject(project));
  } catch (error) {
    return jsonError(error);
  }
}
