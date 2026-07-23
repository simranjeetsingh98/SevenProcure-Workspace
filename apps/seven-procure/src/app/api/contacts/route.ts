import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { parsePagination, paginatedResult } from '@/lib/api/pagination';
import { getRankedCommercialRows } from '@/lib/api/commercial';
import { fmtINR } from '@/lib/format';
import { logAction } from '@/lib/api/audit';
import type { ContactKind } from '@prisma/client';

const createContactSchema = z.object({
  kind: z.enum(['vendor', 'buyer']),
  name: z.string().min(1),
  category: z.string().min(1),
  contact: z.string().optional().default(''),
  phone: z.string().optional(),
  email: z.string().optional().default(''),
  city: z.string().optional().default(''),
});

async function computeStats(kind: ContactKind): Promise<Record<string, { bids: number; wins: number; value: number }>> {
  const projects = await prisma.project.findMany({ where: { auctionType: kind === 'vendor' ? 'Reverse' : 'Forward' } });
  const stats: Record<string, { bids: number; wins: number; value: number }> = {};

  for (const project of projects) {
    const dbRows = await prisma.commercialRow.findMany({ where: { projectId: project.id } });
    const contactIdById = new Map(dbRows.map((r) => [r.id, r.contactId]));
    const ranked = await getRankedCommercialRows(project);
    for (const r of ranked) {
      const contactId = contactIdById.get(r.id);
      if (!contactId) continue;
      if (!stats[contactId]) stats[contactId] = { bids: 0, wins: 0, value: 0 };
      stats[contactId].bids += 1;
      const isWinner = kind === 'vendor' ? r.isL1 : r.isH1;
      if (isWinner && project.status === 'Completed') {
        stats[contactId].wins += 1;
        stats[contactId].value += kind === 'vendor' ? (r.reduction ?? 0) : (r.price ?? 0);
      }
    }
  }
  return stats;
}

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const searchParams = req.nextUrl.searchParams;
    const { page, pageSize, skip, take } = parsePagination(searchParams);
    const kind = searchParams.get('kind');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};
    if (kind && kind !== 'all') where.kind = kind;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { contact: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [rows, total] = await Promise.all([
      prisma.contact.findMany({ where, orderBy: { name: 'asc' }, skip, take }),
      prisma.contact.count({ where }),
    ]);

    const vendorStats = kind === 'buyer' ? {} : await computeStats('vendor');
    const buyerStats = kind === 'vendor' ? {} : await computeStats('buyer');

    const items = rows.map((c) => {
      const s = (c.kind === 'vendor' ? vendorStats[c.id] : buyerStats[c.id]) ?? { bids: 0, wins: 0, value: 0 };
      return {
        id: c.id,
        kind: c.kind,
        name: c.name,
        category: c.category,
        contact: c.contact,
        phone: c.phone,
        email: c.email,
        city: c.city,
        bids: s.bids,
        wins: s.wins,
        valueLabel: fmtINR(s.value),
      };
    });

    return NextResponse.json(paginatedResult(items, total, page, pageSize));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = createContactSchema.parse(await req.json());

    const contact = await prisma.contact.create({ data: body });
    await logAction(session, `Added ${body.kind}`, contact.name);
    return NextResponse.json(contact, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
