import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { toPrismaStatus } from '@/lib/prisma-enums';
import { logAction } from '@/lib/api/audit';

const bulkSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  action: z.enum(['archive', 'delete', 'setStatus', 'assign']),
  status: z.enum(['Live', 'Assigned', 'Pending Review', 'Completed', 'Overdue']).optional(),
  assigneeId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = bulkSchema.parse(await req.json());

    switch (body.action) {
      case 'archive':
        // No archived/deleted-flag concept exists in the schema yet — matches today's
        // UI behavior where "Archive" only logs the action without changing records.
        await logAction(session, `Archived ${body.ids.length} project(s)`, body.ids.join(', '));
        break;
      case 'delete':
        await prisma.project.deleteMany({ where: { id: { in: body.ids } } });
        await logAction(session, `Deleted ${body.ids.length} project(s)`, body.ids.join(', '));
        break;
      case 'setStatus':
        if (!body.status) throw new ApiError(400, 'status is required for setStatus');
        await prisma.project.updateMany({ where: { id: { in: body.ids } }, data: { status: toPrismaStatus(body.status) } });
        await logAction(session, `Bulk status change → ${body.status}`, `${body.ids.length} project(s)`);
        break;
      case 'assign':
        if (!body.assigneeId) throw new ApiError(400, 'assigneeId is required for assign');
        await prisma.project.updateMany({ where: { id: { in: body.ids } }, data: { assigneeId: body.assigneeId } });
        await logAction(session, 'Bulk reassigned', `${body.ids.length} project(s)`);
        break;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
