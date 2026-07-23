import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError } from '@/lib/api/errors';

export async function GET() {
  try {
    await requireRole(['manager', 'admin']);
    const rows = await prisma.settingsList.findMany({ orderBy: [{ key: 'asc' }, { sortOrder: 'asc' }] });
    const grouped: Record<string, string[]> = {};
    for (const row of rows) {
      if (!grouped[row.key]) grouped[row.key] = [];
      grouped[row.key].push(row.value);
    }
    return NextResponse.json(grouped);
  } catch (error) {
    return jsonError(error);
  }
}
