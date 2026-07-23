import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError } from '@/lib/api/errors';
import { parsePagination, paginatedResult } from '@/lib/api/pagination';

function timeLabel(d: Date): string {
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export async function GET(req: NextRequest) {
  try {
    await requireRole(['manager', 'admin']);
    const { page, pageSize, skip, take } = parsePagination(req.nextUrl.searchParams);

    const [rows, total] = await Promise.all([
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, skip, take }),
      prisma.auditLog.count(),
    ]);

    const items = rows.map((r) => ({ time: timeLabel(r.createdAt), user: r.userLabel, action: r.action, entity: r.entity }));
    return NextResponse.json(paginatedResult(items, total, page, pageSize));
  } catch (error) {
    return jsonError(error);
  }
}
