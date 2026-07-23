'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';

function AcceptInviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/accept-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Could not accept invite.');
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not accept invite.');
      setSubmitting(false);
    }
  }

  if (!token) {
    return <p className="text-sm text-danger">This invite link is missing a token. Ask your admin to resend the invite.</p>;
  }

  return (
    <form onSubmit={submit} className="w-full max-w-[360px] flex flex-col gap-5">
      <Image src="/assets/seven-procure-logo.png" alt="Seven Procure" width={150} height={38} className="h-[38px] w-auto self-start object-contain" priority />
      <div>
        <h2 className="text-2xl font-semibold text-ink mb-1.5">Welcome to Seven Procure</h2>
        <p className="text-sm text-muted">Set a password to activate your account.</p>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[12.5px] font-medium text-slate">New password</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          className="h-[42px] rounded-lg border border-ink/[.16] px-3.5 text-sm text-ink bg-[#FCFCFB]"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-[12.5px] font-medium text-slate">Confirm password</span>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="h-[42px] rounded-lg border border-ink/[.16] px-3.5 text-sm text-ink bg-[#FCFCFB]"
        />
      </label>
      {error && <div className="text-[12.5px] font-medium text-danger bg-dangerBg rounded-md px-2.5 py-2">{error}</div>}
      <button type="submit" disabled={submitting} className="h-11 rounded-lg bg-brand hover:bg-brand-dark text-white font-semibold text-sm transition-colors disabled:opacity-60">
        {submitting ? 'Setting password…' : 'Activate account'}
      </button>
    </form>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-14 font-sans bg-white">
      <Suspense fallback={null}>
        <AcceptInviteForm />
      </Suspense>
    </div>
  );
}
