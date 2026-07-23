import type { Prisma, Client as PrismaClient, Project as PrismaProject, User as PrismaUser } from '@prisma/client';
import { fromPrismaStatus } from '@/lib/prisma-enums';
import { fmtDate } from '@/lib/format';
import type { ProjectWithMeta } from '@/lib/procurement';

export function toDateOnly(d: Date | null | undefined): string | null {
  if (!d) return null;
  return d.toISOString().slice(0, 10);
}

export function toNum(d: Prisma.Decimal | number | null | undefined): number | undefined {
  if (d == null) return undefined;
  return typeof d === 'number' ? d : Number(d);
}

type ProjectWithRelations = PrismaProject & { client: PrismaClient; assignee: PrismaUser };

export function serializeProject(p: ProjectWithRelations): ProjectWithMeta {
  const start = toDateOnly(p.start)!;
  const auctionDate = toDateOnly(p.auctionDate)!;
  return {
    id: p.id,
    pid: p.pid,
    name: p.name,
    clientId: p.clientId,
    category: p.category,
    businessUnit: p.businessUnit,
    auctionType: p.auctionType,
    strategy: p.strategy,
    status: fromPrismaStatus(p.status) as ProjectWithMeta['status'],
    priority: p.priority,
    assigneeId: p.assigneeId,
    ownerId: p.ownerId ?? undefined,
    start,
    auctionDate,
    completion: toDateOnly(p.completion),
    progress: p.progress,
    expenditureType: p.expenditureType,
    addressableSpend: toNum(p.addressableSpend),
    benchmarkPrice: toNum(p.benchmarkPrice),
    savings: toNum(p.savings),
    savingsPct: toNum(p.savingsPct),
    revenue: toNum(p.revenue),
    participants: p.participants,
    clientName: p.client.name,
    assignee: {
      id: p.assignee.id,
      name: p.assignee.name,
      role: p.assignee.role,
      initials: p.assignee.initials,
      color: p.assignee.color,
    },
    startLabel: fmtDate(start),
    auctionLabel: fmtDate(auctionDate),
  };
}

export function serializeClient(c: PrismaClient): { id: string; name: string } {
  return { id: c.id, name: c.name };
}
