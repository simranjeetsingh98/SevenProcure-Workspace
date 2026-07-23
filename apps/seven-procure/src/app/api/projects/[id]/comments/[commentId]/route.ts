import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

export async function DELETE(_req: NextRequest, { params }: { params: { id: string; commentId: string } }) {
  try {
    const session = await requireAuth();
    const comment = await prisma.comment.findUnique({ where: { id: params.commentId } });
    if (!comment || comment.projectId !== params.id) throw new ApiError(404, 'Comment not found');

    await prisma.comment.delete({ where: { id: params.commentId } });
    await logAction(session, 'Deleted comment', params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
