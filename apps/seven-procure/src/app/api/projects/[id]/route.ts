import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { serializeProject } from '@/lib/api/serialize';
import { toPrismaStatus } from '@/lib/prisma-enums';
import { logAction } from '@/lib/api/audit';

const PROJECT_INCLUDE = { client: true, assignee: true } as const;

const updateProjectSchema = z.object({
  name: z.string().min(1).optional(),
  clientId: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  businessUnit: z.string().min(1).optional(),
  auctionType: z.enum(['Reverse', 'Forward']).optional(),
  strategy: z.string().min(1).optional(),
  status: z.enum(['Live', 'Assigned', 'Pending Review', 'Completed', 'Overdue']).optional(),
  priority: z.enum(['High', 'Medium', 'Low']).optional(),
  assigneeId: z.string().min(1).optional(),
  ownerId: z.string().optional().nullable(),
  start: z.string().min(1).optional(),
  auctionDate: z.string().min(1).optional(),
  completion: z.string().optional().nullable(),
  progress: z.number().int().min(0).max(100).optional(),
  expenditureType: z.enum(['Capex', 'Opex', 'Indirect']).optional(),
  addressableSpend: z.number().optional().nullable(),
  benchmarkPrice: z.number().optional().nullable(),
  savings: z.number().optional().nullable(),
  savingsPct: z.number().optional().nullable(),
  revenue: z.number().optional().nullable(),
  participants: z.number().int().nonnegative().optional(),
});

async function findProjectOr404(id: string) {
  const project = await prisma.project.findUnique({ where: { id }, include: PROJECT_INCLUDE });
  if (!project) throw new ApiError(404, 'Project not found');
  return project;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth();
    const project = await findProjectOr404(params.id);
    return NextResponse.json(serializeProject(project));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    await findProjectOr404(params.id);
    const body = updateProjectSchema.parse(await req.json());

    const project = await prisma.project.update({
      where: { id: params.id },
      data: {
        ...body,
        status: body.status ? toPrismaStatus(body.status) : undefined,
        start: body.start ? new Date(body.start) : undefined,
        auctionDate: body.auctionDate ? new Date(body.auctionDate) : undefined,
        completion: body.completion === undefined ? undefined : body.completion ? new Date(body.completion) : null,
      },
      include: PROJECT_INCLUDE,
    });

    await logAction(session, 'Edited project', project.id);
    return NextResponse.json(serializeProject(project));
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const project = await findProjectOr404(params.id);
    await prisma.project.delete({ where: { id: params.id } });
    await logAction(session, 'Deleted project', project.pid);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
