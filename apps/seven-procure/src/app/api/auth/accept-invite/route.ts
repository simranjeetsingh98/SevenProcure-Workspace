import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';
import { jsonError, ApiError } from '@/lib/api/errors';

export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json();
    if (!token || !password) throw new ApiError(400, 'Token and password are required');
    if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters');

    const user = await prisma.user.findUnique({ where: { inviteToken: token } });
    if (!user || !user.inviteTokenExpiresAt || user.inviteTokenExpiresAt < new Date()) {
      throw new ApiError(400, 'This invite link is invalid or has expired');
    }

    const passwordHash = await hashPassword(password);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, inviteToken: null, inviteTokenExpiresAt: null },
    });

    await setSessionCookie({
      sub: updated.id,
      email: updated.email,
      role: updated.role,
      name: updated.name,
      initials: updated.initials,
      color: updated.color,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
