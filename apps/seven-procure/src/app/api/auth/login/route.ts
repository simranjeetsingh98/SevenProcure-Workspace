import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';
import { jsonError, ApiError } from '@/lib/api/errors';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) throw new ApiError(400, 'Email and password are required');

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) throw new ApiError(401, 'Invalid email or password');

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) throw new ApiError(401, 'Invalid email or password');

    await setSessionCookie({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      initials: user.initials,
      color: user.color,
    });

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      initials: user.initials,
      color: user.color,
    });
  } catch (error) {
    return jsonError(error);
  }
}
