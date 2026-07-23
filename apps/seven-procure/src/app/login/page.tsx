'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Icon } from '@/components/ui/Icon';
import { useLogin } from '@/hooks/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const [email, setEmail] = useState('simranjeet@sevenprocure.com');
  const [password, setPassword] = useState('sevenprocure');
  const [error, setError] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes('@') || password.length < 4) {
      setError('Enter a valid work email and password.');
      return;
    }
    login.mutate(
      { email, password },
      {
        onSuccess: () => router.push('/dashboard'),
        onError: (err) => setError(err instanceof Error ? err.message : 'Sign in failed.'),
      }
    );
  }

  return (
    <div className="min-h-screen flex font-sans bg-white">
      <div className="hidden md:flex flex-[1.15] relative bg-ink text-white flex-col justify-between p-14 overflow-hidden">
        <div
          className="absolute -right-32 -bottom-36 w-[440px] h-[520px] opacity-[.07]"
          style={{
            clipPath: 'polygon(38% 0,100% 0,62% 100%,0 100%)',
            background: 'linear-gradient(135deg,#F7941E,#F0522B,#E91E7B,#FBC02D)',
          }}
        />
        <div className="flex items-center gap-2.5 relative z-10">
          <div
            className="w-[22px] h-[26px] flex-shrink-0"
            style={{ clipPath: 'polygon(38% 0,100% 0,62% 100%,0 100%)', background: 'linear-gradient(135deg,#F7941E,#F0522B,#E91E7B,#FBC02D)' }}
          />
          <span className="font-semibold text-sm tracking-[.14em]">SEVEN PROCURE</span>
        </div>
        <div className="relative z-10 max-w-[460px]">
          <div className="font-semibold text-[12.5px] tracking-[.14em] text-gold mb-5">PROCUREMENT OPERATIONS PLATFORM</div>
          <h1 className="font-display font-semibold text-[44px] leading-[1.15] mb-5">Procurement, orchestrated end to end.</h1>
          <p className="font-prose text-base leading-relaxed text-white/75">
            From the moment an RFQ lands in the inbox to final commercial approval — one system for auctions, savings, and audit.
          </p>
        </div>
        <div className="relative z-10 flex gap-10">
          <div>
            <div className="font-display font-bold text-[26px]">₹40.4L</div>
            <div className="text-xs text-white/60 mt-0.5">Reverse auction savings</div>
          </div>
          <div>
            <div className="font-display font-bold text-[26px]">18</div>
            <div className="text-xs text-white/60 mt-0.5">Active engagements</div>
          </div>
          <div>
            <div className="font-display font-bold text-[26px]">8</div>
            <div className="text-xs text-white/60 mt-0.5">Enterprise clients</div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-14">
        <form onSubmit={submit} className="w-full max-w-[360px] flex flex-col gap-5">
          <Image src="/assets/seven-procure-logo.png" alt="Seven Procure" width={150} height={38} className="h-[38px] w-auto self-start object-contain" priority />
          <div>
            <h2 className="text-2xl font-semibold text-ink mb-1.5">Welcome back</h2>
            <p className="text-sm text-muted">Sign in to your procurement workspace.</p>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-medium text-slate">Work email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="you@sevenprocure.com"
              className="h-[42px] rounded-lg border border-ink/[.16] px-3.5 text-sm text-ink bg-[#FCFCFB]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-medium text-slate">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="••••••••"
              className="h-[42px] rounded-lg border border-ink/[.16] px-3.5 text-sm text-ink bg-[#FCFCFB]"
            />
          </label>
          {error && <div className="text-[12.5px] font-medium text-danger bg-dangerBg rounded-md px-2.5 py-2">{error}</div>}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-[12.5px] text-slate">
              <input type="checkbox" className="accent-brand" />
              Remember me
            </label>
            <a href="#" className="text-[12.5px] font-medium">
              Forgot password?
            </a>
          </div>
          <button type="submit" disabled={login.isPending} className="h-11 rounded-lg bg-brand hover:bg-brand-dark text-white font-semibold text-sm transition-colors disabled:opacity-60">
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="flex items-center gap-3 text-faint text-[11px]">
            <div className="flex-1 h-px bg-ink/[.12]" />OR<div className="flex-1 h-px bg-ink/[.12]" />
          </div>
          <button
            type="button"
            className="h-11 rounded-lg border border-ink/[.16] bg-white text-ink font-medium text-[13.5px] flex items-center justify-center gap-2 hover:bg-canvas transition-colors"
          >
            <Icon name="vpn_key" size={18} color="#5A6472" />
            Continue with Single Sign-On
          </button>
          <p className="text-center text-xs text-faint mt-2">Internal access only · Seven Procure © 2026</p>
        </form>
      </div>
    </div>
  );
}
