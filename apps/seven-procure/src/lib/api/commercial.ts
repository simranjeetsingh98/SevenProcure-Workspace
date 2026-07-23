import { prisma } from '@/lib/prisma';
import { rankForwardRows, rankReverseRows } from '@/lib/procurement';
import { toNum } from '@/lib/api/serialize';
import type { Project } from '@prisma/client';
import type { CommercialRow } from '@/types';

export async function getRankedCommercialRows(project: Project): Promise<CommercialRow[]> {
  const dbRows = await prisma.commercialRow.findMany({ where: { projectId: project.id }, orderBy: { createdAt: 'asc' } });
  const isReverse = project.auctionType === 'Reverse';

  const rows: CommercialRow[] = dbRows.map((r) => ({
    id: r.id,
    vendor: isReverse ? r.participantName : undefined,
    buyer: isReverse ? undefined : r.participantName,
    pre: isReverse ? (toNum(r.pre) ?? 0) : undefined,
    post: isReverse ? (toNum(r.post) ?? 0) : undefined,
    price: isReverse ? undefined : (toNum(r.price) ?? 0),
    rank: 0,
    remarks: r.remarks,
    rowBg: 'transparent',
    rankColor: '#5A6472',
    rankBg: '#F7F5F1',
  }));

  return isReverse ? rankReverseRows(rows) : rankForwardRows(rows, toNum(project.benchmarkPrice) ?? 0);
}
