import { cookies } from 'next/headers';
import { signSession, verifySession, SESSION_COOKIE, type SessionPayload } from '@/lib/auth/jwt';

const EIGHT_HOURS = 60 * 60 * 8;

export async function getSession(): Promise<SessionPayload | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSession(payload);
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: EIGHT_HOURS,
  });
}

export function clearSessionCookie(): void {
  cookies().delete(SESSION_COOKIE);
}
