import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';

export async function PATCH(_req: NextRequest, { params }: { params: { key: string } }) {
  try {
    await requireRole(['manager', 'admin']);
    const rule = await prisma.emailRule.findUnique({ where: { key: params.key } });
    if (!rule) throw new ApiError(404, 'Email rule not found');

    const updated = await prisma.emailRule.update({ where: { key: params.key }, data: { checked: !rule.checked } });
    return NextResponse.json({ key: updated.key, label: updated.label, checked: updated.checked });
  } catch (error) {
    return jsonError(error);
  }
}
