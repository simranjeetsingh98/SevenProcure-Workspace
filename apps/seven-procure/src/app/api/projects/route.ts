import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { parsePagination, paginatedResult } from '@/lib/api/pagination';
import { serializeProject } from '@/lib/api/serialize';
import { toPrismaStatus } from '@/lib/prisma-enums';
import { logAction } from '@/lib/api/audit';

const PROJECT_INCLUDE = { client: true, assignee: true } as const;

const createProjectSchema = z.object({
  name: z.string().min(1),
  clientId: z.string().min(1),
  category: z.string().min(1),
  businessUnit: z.string().min(1),
  auctionType: z.enum(['Reverse', 'Forward']),
  strategy: z.string().min(1),
  status: z.enum(['Live', 'Assigned', 'Pending Review', 'Completed', 'Overdue']).optional(),
  priority: z.enum(['High', 'Medium', 'Low']),
  assigneeId: z.string().min(1),
  ownerId: z.string().optional().nullable(),
  start: z.string().min(1),
  auctionDate: z.string().min(1),
  expenditureType: z.enum(['Capex', 'Opex', 'Indirect']),
  addressableSpend: z.number().optional().nullable(),
  benchmarkPrice: z.number().optional().nullable(),
  savings: z.number().optional().nullable(),
  savingsPct: z.number().optional().nullable(),
  revenue: z.number().optional().nullable(),
  participants: z.number().int().nonnegative(),
});

async function nextPid(): Promise<string> {
  const projects = await prisma.project.findMany({ select: { pid: true } });
  const nums = projects.map((p) => parseInt(p.pid.replace('RFQ-2026-', ''), 10)).filter((n) => !isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 100) + 1;
  return `RFQ-2026-${next}`;
}

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const searchParams = req.nextUrl.searchParams;
    const { page, pageSize, skip, take } = parsePagination(searchParams);

    const status = searchParams.get('status');
    const client = searchParams.get('client');
    const category = searchParams.get('category');
    const auctionType = searchParams.get('auctionType');
    const assigneeId = searchParams.get('assigneeId');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};
    if (status && status !== 'all') where.status = toPrismaStatus(status);
    if (client && client !== 'all') where.clientId = client;
    if (category && category !== 'all') where.category = category;
    if (auctionType && auctionType !== 'all') where.auctionType = auctionType;
    if (assigneeId) where.assigneeId = assigneeId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { pid: { contains: search, mode: 'insensitive' } },
        { client: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [rows, total] = await Promise.all([
      prisma.project.findMany({ where, include: PROJECT_INCLUDE, orderBy: { createdAt: 'desc' }, skip, take }),
      prisma.project.count({ where }),
    ]);

    return NextResponse.json(paginatedResult(rows.map(serializeProject), total, page, pageSize));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = createProjectSchema.parse(await req.json());

    const pid = await nextPid();
    const project = await prisma.project.create({
      data: {
        pid,
        name: body.name,
        clientId: body.clientId,
        category: body.category,
        businessUnit: body.businessUnit,
        auctionType: body.auctionType,
        strategy: body.strategy,
        status: toPrismaStatus(body.status ?? 'Assigned'),
        priority: body.priority,
        assigneeId: body.assigneeId,
        ownerId: body.ownerId ?? null,
        start: new Date(body.start),
        auctionDate: new Date(body.auctionDate),
        progress: 0,
        expenditureType: body.expenditureType,
        addressableSpend: body.addressableSpend ?? null,
        benchmarkPrice: body.benchmarkPrice ?? null,
        savings: body.savings ?? null,
        savingsPct: body.savingsPct ?? null,
        revenue: body.revenue ?? null,
        participants: body.participants,
      },
      include: PROJECT_INCLUDE,
    });

    await logAction(session, 'Created project', project.pid);
    return NextResponse.json(serializeProject(project), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
