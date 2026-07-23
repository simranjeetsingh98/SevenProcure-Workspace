import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';

const importSchema = z.object({
  kind: z.enum(['vendor', 'buyer']),
  rows: z.array(
    z.object({
      name: z.string(),
      category: z.string().optional().default(''),
      contact: z.string().optional().default(''),
      phone: z.string().optional(),
      email: z.string().optional().default(''),
      city: z.string().optional().default(''),
    })
  ),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = importSchema.parse(await req.json());

    const existing = await prisma.contact.findMany({ where: { kind: body.kind }, select: { name: true } });
    const existingNames = new Set(existing.map((e) => e.name.toLowerCase()));
    const fresh = body.rows.filter((r) => r.name && !existingNames.has(r.name.toLowerCase()));

    if (fresh.length > 0) {
      await prisma.contact.createMany({ data: fresh.map((r) => ({ ...r, kind: body.kind })) });
      await logAction(session, `Imported ${fresh.length} ${body.kind}(s) from template`, fresh.map((r) => r.name).join(', '));
    }

    return NextResponse.json({ imported: fresh.length, total: body.rows.length });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
