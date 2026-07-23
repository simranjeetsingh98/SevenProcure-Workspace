import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { relativeTime } from '@/lib/format';
import { logAction } from '@/lib/api/audit';
import type { Comment } from '@/types';

function serializeComment(c: { id: string; text: string; createdAt: Date; author: { name: string; color: string; initials: string } }): Comment {
  return { id: c.id, author: c.author.name, color: c.author.color, initials: c.author.initials, time: relativeTime(c.createdAt), text: c.text };
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth();
    const comments = await prisma.comment.findMany({
      where: { projectId: params.id },
      include: { author: { select: { name: true, color: true, initials: true } } },
      orderBy: { createdAt: 'asc' },
    });
    return NextResponse.json(comments.map(serializeComment));
  } catch (error) {
    return jsonError(error);
  }
}

const postSchema = z.object({ text: z.string().min(1) });

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const body = postSchema.parse(await req.json());

    const project = await prisma.project.findUnique({ where: { id: params.id } });
    if (!project) throw new ApiError(404, 'Project not found');

    const comment = await prisma.comment.create({
      data: { projectId: params.id, authorId: session.sub, text: body.text.trim() },
      include: { author: { select: { name: true, color: true, initials: true } } },
    });

    await logAction(session, 'Commented', params.id);
    return NextResponse.json(serializeComment(comment), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
