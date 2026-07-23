import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? './uploads';

async function findAttachmentOr404(attachmentId: string, projectId: string) {
  const attachment = await prisma.attachment.findUnique({ where: { id: attachmentId } });
  if (!attachment || attachment.projectId !== projectId) throw new ApiError(404, 'Attachment not found');
  return attachment;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string; attachmentId: string } }) {
  try {
    await requireAuth();
    const attachment = await findAttachmentOr404(params.attachmentId, params.id);

    const bytes = await fs.readFile(path.join(UPLOAD_DIR, attachment.storageKey));
    return new NextResponse(bytes, {
      headers: {
        'Content-Type': attachment.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(attachment.name)}"`,
        'Content-Length': String(attachment.sizeBytes),
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string; attachmentId: string } }) {
  try {
    const session = await requireAuth();
    const attachment = await findAttachmentOr404(params.attachmentId, params.id);

    await prisma.attachment.delete({ where: { id: params.attachmentId } });
    await fs.unlink(path.join(UPLOAD_DIR, attachment.storageKey)).catch(() => {});

    await logAction(session, 'Removed attachment', params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
