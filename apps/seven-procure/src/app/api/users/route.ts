import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/requireRole';
import { jsonError, ApiError } from '@/lib/api/errors';
import { logAction } from '@/lib/api/audit';
import { sendInviteEmail } from '@/lib/mail/sendMail';
import { initialsOf } from '@/lib/format';

const AVATAR_COLORS = ['#F0522B', '#3F4A58', '#E91E7B', '#F7941E', '#8A94A2', '#FBC02D', '#5A6472', '#D8B877', '#1E7F4C'];
const ROLE_MAP: Record<string, 'manager' | 'team_member' | 'admin'> = { Manager: 'manager', 'Team Member': 'team_member', Admin: 'admin' };

const inviteSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['Manager', 'Team Member', 'Admin']),
});

export async function GET() {
  try {
    await requireRole(['manager', 'admin']);
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
    return NextResponse.json(
      users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        initials: u.initials,
        color: u.color,
        active: !!u.passwordHash,
      }))
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(['manager', 'admin']);
    const body = inviteSchema.parse(await req.json());

    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) throw new ApiError(409, 'A user with this email already exists');

    const inviteToken = crypto.randomBytes(24).toString('hex');
    const inviteTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        role: ROLE_MAP[body.role],
        initials: initialsOf(body.name),
        color,
        inviteToken,
        inviteTokenExpiresAt,
      },
    });

    await sendInviteEmail(body.email, body.name, inviteToken);
    await logAction(session, 'Invited user', user.name);

    return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role, initials: user.initials, color: user.color, active: false }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(new ApiError(400, error.issues[0]?.message ?? 'Invalid input'));
    return jsonError(error);
  }
}
