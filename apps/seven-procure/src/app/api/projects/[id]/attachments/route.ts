import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { iconForFile, formatFileSize } from '@/lib/fileIcons';
import { logAction } from '@/lib/api/audit';
import type { Attachment as AttachmentDb } from '@prisma/client';
import type { AttachmentFile } from '@/types';

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? './uploads';

function serializeAttachment(a: AttachmentDb, uploaderName?: string | null): AttachmentFile {
  const { icon, color } = iconForFile(a.name);
  return {
    id: a.id,
    name: a.name,
    meta: `${formatFileSize(a.sizeBytes)} · ${uploaderName ?? 'Unknown'}`,
    icon,
    color,
    mimeType: a.mimeType ?? undefined,
  };
}

function sanitizeFilename(name: string): string {
  return name.replace(/[\\/]/g, '_').replace(/\.\./g, '_');
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth();
    const rows = await prisma.attachment.findMany({
      where: { projectId: params.id },
      include: { uploader: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(rows.map((r) => serializeAttachment(r, r.uploader?.name)));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const project = await prisma.project.findUnique({ where: { id: params.id } });
    if (!project) throw new ApiError(404, 'Project not found');

    const formData = await req.formData();
    const files = formData.getAll('files').filter((f): f is File => f instanceof File);
    if (files.length === 0) throw new ApiError(400, 'No files provided');

    const dir = path.join(UPLOAD_DIR, params.id);
    await fs.mkdir(dir, { recursive: true });

    const created: AttachmentFile[] = [];
    for (const file of files) {
      const safeName = sanitizeFilename(file.name);
      const storageKey = `${params.id}/${crypto.randomBytes(8).toString('hex')}-${safeName}`;
      const bytes = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(UPLOAD_DIR, storageKey), bytes);

      const { icon, color } = iconForFile(safeName);
      const attachment = await prisma.attachment.create({
        data: {
          projectId: params.id,
          uploaderId: session.sub,
          name: file.name,
          sizeBytes: bytes.length,
          mimeType: file.type || null,
          storageKey,
          icon,
          color,
        },
      });
      created.push(serializeAttachment(attachment, session.name));
    }

    await logAction(session, `Uploaded ${created.length} file(s)`, params.id);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
